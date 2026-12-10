import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Bài C.7 – Mô phỏng system design: hệ thống tích điểm (Loyalty point) với consumer idempotent và sổ cái (ledger)
 *
 * Chạy:  java MC07_LoyaltyPoint.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. Broker giao "ít nhất một lần" (at-least-once): cùng event BookingPaid đến 2 lần, và một event bị giao lại
 *     sau khi consumer "chết" giữa lúc đã commit DB nhưng chưa ack offset.
 *  2. Consumer ngây thơ (naive) cộng điểm mỗi lần nhận → số dư SAI (cộng trùng).
 *  3. Consumer idempotent: ledger có ràng buộc UNIQUE(source_type, source_id) → bản trùng bị bỏ qua, số dư ĐÚNG.
 *     Ghi ledger + cập nhật balance trong CÙNG một transaction (ở đây: một khối synchronized có rollback).
 *  4. Hoàn tiền (BookingRefunded) trừ lại đúng số điểm đã cộng; redeem dùng Idempotency-Key, không đủ điểm → 409.
 *  5. Đối soát (reconciliation): tổng ledger của mỗi member phải bằng balance → in "KHỚP".
 *  Quy tắc: mỗi 10 USD chi tiêu được 10 điểm (làm tròn xuống theo bội số 10 USD).
 */
public class MC07_LoyaltyPoint {

    // Event từ Booking service (topic booking-events, key = memberId để cùng member vào cùng partition, giữ thứ tự)
    sealed interface BookingEvent permits BookingPaid, BookingRefunded {
        String eventId();
        long memberId();
    }
    record BookingPaid(String eventId, String bookingId, long memberId, BigDecimal amountUsd) implements BookingEvent {}
    record BookingRefunded(String eventId, String bookingId, long memberId) implements BookingEvent {}

    record LedgerEntry(long memberId, String sourceType, String sourceId, int points) {}

    static int pointsFor(BigDecimal usd) {
        return usd.divide(BigDecimal.TEN, 0, RoundingMode.FLOOR).intValue() * 10;
    }

    // ---------- Consumer ngây thơ: không chống trùng ----------
    static class NaivePointService {
        final Map<Long, Integer> balance = new HashMap<>();
        void on(BookingEvent e) {
            if (e instanceof BookingPaid p) balance.merge(p.memberId(), pointsFor(p.amountUsd()), Integer::sum);
        }
    }

    // ---------- Consumer idempotent với sổ cái ----------
    static class DuplicateKeyException extends RuntimeException {
        DuplicateKeyException(String k) { super("duplicate key uq_ledger_source " + k); }
    }

    static class PointDb {
        final List<LedgerEntry> ledger = new ArrayList<>();
        final Set<String> uniqueSource = new HashSet<>();           // CONSTRAINT uq_ledger_source UNIQUE (source_type, source_id)
        final Map<Long, Integer> balance = new HashMap<>();         // bảng point_balance (CHECK balance >= 0)

        synchronized void insertLedger(LedgerEntry e) {
            String k = e.sourceType() + ":" + e.sourceId();
            if (!uniqueSource.add(k)) throw new DuplicateKeyException(k);
            ledger.add(e);
        }

        // Mô phỏng 1 transaction: ghi ledger + cập nhật balance, lỗi ở đâu thì rollback cả hai
        synchronized void inTransaction(LedgerEntry e) {
            insertLedger(e);
            int newBalance = balance.getOrDefault(e.memberId(), 0) + e.points();
            if (newBalance < 0) {                                    // CHECK constraint lỗi → rollback
                ledger.remove(ledger.size() - 1);
                uniqueSource.remove(e.sourceType() + ":" + e.sourceId());
                throw new IllegalStateException("INSUFFICIENT_POINTS");
            }
            balance.put(e.memberId(), newBalance);
        }

        synchronized Integer pointsOf(String sourceType, String sourceId) {
            return ledger.stream().filter(l -> l.sourceType().equals(sourceType) && l.sourceId().equals(sourceId))
                    .map(LedgerEntry::points).findFirst().orElse(null);
        }
    }

    static class PointEarningService {
        final PointDb db;
        int applied = 0, duplicates = 0;
        PointEarningService(PointDb db) { this.db = db; }

        void on(BookingEvent e) {
            try {
                if (e instanceof BookingPaid p) {
                    db.inTransaction(new LedgerEntry(p.memberId(), "BOOKING_PAID", p.bookingId(), pointsFor(p.amountUsd())));
                } else if (e instanceof BookingRefunded r) {
                    Integer earned = db.pointsOf("BOOKING_PAID", r.bookingId());
                    if (earned == null) {
                        // refund đến trước paid (khác partition / lỗi thứ tự): thực tế đưa vào retry topic
                        System.out.println("    " + e.eventId() + ": chưa thấy BOOKING_PAID của " + r.bookingId() + " → retry sau");
                        return;
                    }
                    db.inTransaction(new LedgerEntry(r.memberId(), "BOOKING_REFUNDED", r.bookingId(), -earned));
                }
                applied++;
                System.out.println("    " + e.eventId() + ": áp dụng → balance member " + e.memberId() + " = " + db.balance.get(e.memberId()));
            } catch (DuplicateKeyException dup) {
                duplicates++;                                         // đã xử lý rồi → bỏ qua và ack bình thường
                System.out.println("    " + e.eventId() + ": TRÙNG (" + dup.getMessage() + ") → bỏ qua, vẫn ack");
            }
        }
    }

    static class RedemptionService {
        final PointDb db;
        RedemptionService(PointDb db) { this.db = db; }

        String redeem(long memberId, int points, String idempotencyKey) {
            try {
                db.inTransaction(new LedgerEntry(memberId, "REDEMPTION", idempotencyKey, -points));
                return "201 Created, balance = " + db.balance.get(memberId);
            } catch (DuplicateKeyException dup) {
                return "200 OK (replay cùng Idempotency-Key, không trừ lần 2), balance = " + db.balance.get(memberId);
            } catch (IllegalStateException e) {
                return "409 " + e.getMessage() + ", balance = " + db.balance.get(memberId);
            }
        }
    }

    public static void main(String[] args) {
        // Luồng event mà broker thực sự giao (at-least-once)
        List<BookingEvent> delivered = List.of(
                new BookingPaid("evt-1", "BK-100", 42, new BigDecimal("125.00")),   // 120 điểm
                new BookingPaid("evt-1", "BK-100", 42, new BigDecimal("125.00")),   // giao trùng (producer retry)
                new BookingPaid("evt-2", "BK-101", 42, new BigDecimal("59.90")),    // 50 điểm
                new BookingPaid("evt-3", "BK-200", 7, new BigDecimal("300.00")),    // 300 điểm
                new BookingPaid("evt-3", "BK-200", 7, new BigDecimal("300.00")),    // consumer chết sau commit, trước ack → giao lại
                new BookingRefunded("evt-4", "BK-101", 42),                         // hoàn tiền → trừ 50
                new BookingRefunded("evt-4", "BK-101", 42));                        // refund cũng có thể đến 2 lần

        System.out.println("=== 1. Broker giao " + delivered.size() + " message (có trùng) ===");
        delivered.forEach(e -> System.out.println("  " + e));

        System.out.println("\n=== 2. Consumer ngây thơ: cộng mỗi lần nhận ===");
        NaivePointService naive = new NaivePointService();
        delivered.forEach(naive::on);
        System.out.println("  Balance: " + naive.balance + "  ← SAI: member 42 đáng ra 120, member 7 đáng ra 300 (và không trừ khi refund)");

        System.out.println("\n=== 3. Consumer idempotent: ledger + UNIQUE(source_type, source_id) ===");
        PointDb db = new PointDb();
        PointEarningService earning = new PointEarningService(db);
        delivered.forEach(earning::on);
        System.out.println("  Áp dụng: " + earning.applied + ", bỏ qua do trùng: " + earning.duplicates);
        System.out.println("  Balance: " + db.balance + " (member 42: 120 + 50 − 50 = 120; member 7: 300)");

        System.out.println("\n=== 4. Redeem điểm với Idempotency-Key ===");
        RedemptionService redemption = new RedemptionService(db);
        System.out.println("  Redeem 100 điểm (key r-1)        : " + redemption.redeem(42, 100, "r-1"));
        System.out.println("  Client retry cùng key r-1        : " + redemption.redeem(42, 100, "r-1"));
        System.out.println("  Redeem 500 điểm (key r-2)        : " + redemption.redeem(42, 500, "r-2"));

        System.out.println("\n=== 5. Đối soát (reconciliation): tổng ledger == balance ===");
        Map<Long, Integer> fromLedger = new HashMap<>();
        db.ledger.forEach(l -> fromLedger.merge(l.memberId(), l.points(), Integer::sum));
        for (Long member : db.balance.keySet().stream().sorted().toList()) {
            int ledgerSum = fromLedger.getOrDefault(member, 0);
            int bal = db.balance.get(member);
            System.out.println("  member " + member + ": ledger = " + ledgerSum + ", balance = " + bal + " → " + (ledgerSum == bal ? "KHỚP" : "LỆCH!"));
        }
        System.out.println("  Sổ cái (" + db.ledger.size() + " dòng, không bao giờ UPDATE/DELETE):");
        db.ledger.forEach(l -> System.out.println("   " + l));
    }
}
