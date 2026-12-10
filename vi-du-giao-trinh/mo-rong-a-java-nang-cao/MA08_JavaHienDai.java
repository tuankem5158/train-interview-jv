import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Bài A.8 – Java hiện đại từ 8 đến 21: record, sealed, pattern matching, switch expression, text block...
 *
 * Chạy:  ~/.jdks/corretto-21.0.5/bin/java MA08_JavaHienDai.java      (BẮT BUỘC Java 21+: record pattern trong switch)
 *
 * Quan sát:
 *  1. record tự sinh constructor, accessor, equals/hashCode/toString; compact constructor chặn dữ liệu sai.
 *  2. sealed interface + switch không cần default: thêm loại kết quả thứ 4 mà quên xử lý → LỖI BIÊN DỊCH.
 *     Record pattern tách field ngay trong case; "when" thêm điều kiện (guard).
 *  3. So sánh cách cũ (instanceof + ép kiểu) và pattern matching cho instanceof (Java 16).
 *  4. switch expression (Java 14) trả về giá trị, yield; text block (Java 15).
 *  5. Stream.toList() trả list KHÔNG sửa được; Collectors.teeing; takeWhile; Sequenced collections (Java 21):
 *     getFirst/getLast/reversed dùng chung cho List, LinkedHashMap...
 */
public class MA08_JavaHienDai {

    // record: class dữ liệu bất biến
    record Money(BigDecimal amount, String currency) {
        Money {                                                   // compact constructor: chỉ để kiểm tra
            if (amount.signum() < 0) throw new IllegalArgumentException("amount < 0");
            if (currency == null || currency.isBlank()) throw new IllegalArgumentException("currency rỗng");
        }
    }

    // sealed: chỉ 3 kết quả này được phép tồn tại → tập trạng thái ĐÓNG
    sealed interface PaymentResult permits Paid, Declined, Pending {}
    record Paid(String txId, Money money) implements PaymentResult {}
    record Declined(String reason) implements PaymentResult {}
    record Pending(String txId, int retryAfterSec) implements PaymentResult {}

    enum OrderStatus { NEW, PAID, SHIPPED, CANCELLED }
    record Order(long id, OrderStatus status, long total) {}

    // Java 21: pattern matching cho switch + record pattern. KHÔNG cần default.
    static String toMessage(PaymentResult r) {
        return switch (r) {
            case Paid(String tx, Money(BigDecimal amount, String cur)) -> "Đã thanh toán " + amount + " " + cur + " (" + tx + ")";
            case Declined(String reason) when reason.contains("limit") -> "Vượt hạn mức thẻ";
            case Declined d                                         -> "Bị từ chối: " + d.reason();
            case Pending p                                          -> "Đang xử lý, thử lại sau " + p.retryAfterSec() + " giây";
        };
    }

    // Cách cũ (Java 8): instanceof + ép kiểu thủ công, quên một nhánh compiler không báo
    static String toMessageJava8(Object r) {
        if (r instanceof Paid) {
            Paid p = (Paid) r;
            return "Đã thanh toán " + p.money().amount();
        }
        return "Không rõ";                                       // Declined, Pending rơi vào đây mà không ai biết
    }

    // Java 16: pattern matching cho instanceof – khai báo biến ngay trong điều kiện
    static String toMessageJava16(Object r) {
        if (r instanceof Declined d && !d.reason().isBlank()) return "Bị từ chối: " + d.reason();
        if (r instanceof Paid(String tx, Money m)) return "Đã thanh toán " + m.amount() + " (" + tx + ")"; // Java 21
        return "Không rõ";
    }

    public static void main(String[] args) {
        System.out.println("=== 1. record: equals/hashCode/toString tự sinh, compact constructor kiểm tra ===");
        Money a = new Money(new BigDecimal("150000"), "VND");
        Money b = new Money(new BigDecimal("150000"), "VND");
        System.out.println("  " + a + " | a.equals(b) = " + a.equals(b) + " | cùng hashCode = " + (a.hashCode() == b.hashCode()));
        try {
            new Money(new BigDecimal("-1"), "VND");
        } catch (IllegalArgumentException e) {
            System.out.println("  new Money(-1) → IllegalArgumentException: " + e.getMessage());
        }

        System.out.println("\n=== 2. sealed + switch pattern matching + record pattern + when ===");
        List<PaymentResult> results = List.of(
                new Paid("tx-1", a),
                new Declined("card limit exceeded"),
                new Declined("fraud suspected"),
                new Pending("tx-2", 30));
        results.forEach(r -> System.out.println("  " + toMessage(r)));

        System.out.println("\n=== 3. Cách cũ vs instanceof pattern ===");
        System.out.println("  Java 8  với Declined: " + toMessageJava8(results.get(2)) + "  ← lọt nhánh, không ai cảnh báo");
        System.out.println("  Java 16 với Declined: " + toMessageJava16(results.get(2)));
        System.out.println("  Java 21 với Paid    : " + toMessageJava16(results.get(0)));

        System.out.println("\n=== 4. var, switch expression, yield, text block ===");
        var orders = new ArrayList<Order>(List.of(                    // var (Java 10)
                new Order(1, OrderStatus.NEW, 200),
                new Order(2, OrderStatus.PAID, 500),
                new Order(3, OrderStatus.SHIPPED, 300),
                new Order(4, OrderStatus.CANCELLED, 100)));
        for (var o : orders) {
            String label = switch (o.status()) {                      // enum phải đủ case, không fall-through
                case NEW, PAID -> "Đang xử lý";
                case SHIPPED   -> "Đã giao";
                case CANCELLED -> {
                    String note = "Đã hủy";
                    yield note + " (hoàn tiền)";                       // yield khi nhánh có nhiều lệnh
                }
            };
            System.out.println("  Đơn " + o.id() + ": " + label);
        }
        String sql = """
                SELECT o.id, o.total
                FROM orders o
                WHERE o.status = 'PAID'
                  AND o.total > :minTotal
                """;
        System.out.print(sql.indent(2));

        System.out.println("\n=== 5. Stream.toList, teeing, takeWhile, Sequenced collections, String API ===");
        List<Long> ids = orders.stream().map(Order::id).toList();    // Java 16: list KHÔNG sửa được
        try {
            ids.add(5L);
        } catch (UnsupportedOperationException e) {
            System.out.println("  ids.add(5L) → UnsupportedOperationException (toList() trả list bất biến)");
        }
        var summary = orders.stream().collect(Collectors.teeing(     // Java 12: 2 kết quả, 1 lần duyệt
                Collectors.counting(),
                Collectors.summingLong(Order::total),
                (count, sum) -> "Có " + count + " đơn, tổng " + sum));
        System.out.println("  " + ids + " | " + summary);
        System.out.println("  takeWhile(x < 5) của [1, 2, 3, 10, 4] = " + Stream.of(1, 2, 3, 10, 4).takeWhile(x -> x < 5).toList());
        System.out.println("  getFirst/getLast: " + orders.getFirst().id() + " ... " + orders.getLast().id());   // Java 21
        System.out.println("  reversed(): " + orders.reversed().stream().map(Order::id).toList());
        var byStatus = new LinkedHashMap<OrderStatus, Long>();
        orders.forEach(o -> byStatus.put(o.status(), o.total()));
        System.out.println("  LinkedHashMap.firstEntry() = " + byStatus.firstEntry() + ", lastEntry() = " + byStatus.lastEntry());
        System.out.println("  \"  \".isBlank() = " + "  ".isBlank() + ", \" a \".strip() = [" + " a ".strip() + "], " + "=".repeat(10));
    }
}
