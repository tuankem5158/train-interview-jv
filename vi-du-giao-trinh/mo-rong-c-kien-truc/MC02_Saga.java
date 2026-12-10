import java.math.BigDecimal;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Bài C.2 – Saga orchestration: mỗi bước một transaction cục bộ, lỗi thì chạy bước bù (compensation) theo thứ tự ngược
 *
 * Chạy:  java MC02_Saga.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. Kịch bản thành công: CREATE_ORDER → RESERVE_STOCK → CHARGE_PAYMENT → CONFIRM, saga kết thúc COMPLETED.
 *  2. Kịch bản Payment lỗi: các bước đã làm được bù NGƯỢC thứ tự (release stock → cancel order), saga COMPENSATED,
 *     tồn kho trở về như cũ và khách KHÔNG bị trừ tiền.
 *  3. Bước bù cũng có thể lỗi tạm thời → orchestrator thử lại; bước bù phải idempotent (gọi 2 lần vẫn đúng).
 *  4. Payment dùng idempotency key = "order-<id>": orchestrator gửi lại lệnh charge (vì timeout) không trừ tiền 2 lần.
 *  5. Nhật ký trạng thái saga (saga log) – thực tế phải LƯU vào DB để khởi động lại vẫn chạy tiếp được.
 */
public class MC02_Saga {

    // ---------- Các "service" giả lập, mỗi service một DB riêng ----------
    static class OrderService {
        final Map<Long, String> status = new HashMap<>();
        void create(long id) { status.put(id, "PENDING"); }
        void confirm(long id) { status.put(id, "CONFIRMED"); }
        void cancel(long id) { status.put(id, "CANCELLED"); }          // idempotent: gọi lại vẫn CANCELLED
    }

    static class InventoryService {
        int available = 10;
        final Map<Long, Integer> reservations = new HashMap<>();
        int releaseFailuresToSimulate = 0;

        void reserve(long orderId, int qty) {
            if (reservations.containsKey(orderId)) return;               // idempotent
            if (available < qty) throw new IllegalStateException("hết hàng");
            available -= qty;
            reservations.put(orderId, qty);
        }

        void release(long orderId) {
            if (releaseFailuresToSimulate > 0) {
                releaseFailuresToSimulate--;
                throw new IllegalStateException("inventory 503 (tạm thời)");
            }
            Integer qty = reservations.remove(orderId);                  // idempotent: lần 2 không cộng lại
            if (qty != null) available += qty;
        }
    }

    static class PaymentService {
        BigDecimal charged = BigDecimal.ZERO;
        final Set<String> processedKeys = new HashSet<>();
        boolean declineNext = false;

        void charge(long orderId, BigDecimal amount, String idempotencyKey) {
            if (processedKeys.contains(idempotencyKey)) {
                System.out.println("      payment: key " + idempotencyKey + " đã xử lý → trả kết quả cũ, KHÔNG trừ lại");
                return;
            }
            if (declineNext) throw new IllegalStateException("thẻ bị từ chối");
            charged = charged.add(amount);
            processedKeys.add(idempotencyKey);
        }

        void refund(String idempotencyKey, BigDecimal amount) {
            if (processedKeys.remove(idempotencyKey)) charged = charged.subtract(amount);
        }
    }

    // ---------- Orchestrator ----------
    interface Step {
        String name();
        void action();
        void compensate();
    }

    static Step step(String name, Runnable action, Runnable compensate) {
        return new Step() {
            public String name() { return name; }
            public void action() { action.run(); }
            public void compensate() { compensate.run(); }
        };
    }

    static class SagaOrchestrator {
        final List<String> sagaLog = new ArrayList<>();               // thực tế: bảng saga_instance trong DB

        String run(long sagaId, List<Step> steps) {
            Deque<Step> done = new ArrayDeque<>();
            for (Step s : steps) {
                try {
                    s.action();
                    done.push(s);
                    log(sagaId, s.name() + " OK");
                } catch (RuntimeException e) {
                    log(sagaId, s.name() + " FAILED: " + e.getMessage() + " → bắt đầu bù");
                    while (!done.isEmpty()) compensateWithRetry(sagaId, done.pop());
                    log(sagaId, "SAGA COMPENSATED");
                    return "COMPENSATED";
                }
            }
            log(sagaId, "SAGA COMPLETED");
            return "COMPLETED";
        }

        private void compensateWithRetry(long sagaId, Step s) {
            for (int attempt = 1; attempt <= 3; attempt++) {
                try {
                    s.compensate();
                    log(sagaId, "  bù " + s.name() + " OK (lần " + attempt + ")");
                    return;
                } catch (RuntimeException e) {
                    log(sagaId, "  bù " + s.name() + " lỗi lần " + attempt + ": " + e.getMessage() + " → thử lại");
                }
            }
            log(sagaId, "  bù " + s.name() + " thất bại hẳn → đánh dấu cần xử lý tay + cảnh báo");
        }

        private void log(long sagaId, String msg) {
            String line = "saga-" + sagaId + " | " + msg;
            sagaLog.add(line);
            System.out.println("    " + line);
        }
    }

    static List<Step> placeOrderSteps(long orderId, int qty, BigDecimal amount,
                                      OrderService orders, InventoryService inv, PaymentService pay) {
        String key = "order-" + orderId;                                 // idempotency key = id đơn
        return List.of(
                step("CREATE_ORDER", () -> orders.create(orderId), () -> orders.cancel(orderId)),
                step("RESERVE_STOCK", () -> inv.reserve(orderId, qty), () -> inv.release(orderId)),
                step("CHARGE_PAYMENT", () -> pay.charge(orderId, amount, key), () -> pay.refund(key, amount)),
                step("CONFIRM_ORDER", () -> orders.confirm(orderId), () -> { /* bước cuối không cần bù */ }));
    }

    static void printState(String label, OrderService o, InventoryService i, PaymentService p) {
        System.out.println("  " + label + ": đơn " + o.status + ", tồn kho " + i.available
                + ", đang giữ " + i.reservations + ", đã thu " + p.charged + "đ");
    }

    public static void main(String[] args) {
        OrderService orders = new OrderService();
        InventoryService inventory = new InventoryService();
        PaymentService payment = new PaymentService();
        SagaOrchestrator saga = new SagaOrchestrator();

        System.out.println("=== 1. Kịch bản thành công ===");
        String r1 = saga.run(1, placeOrderSteps(1, 2, new BigDecimal("300000"), orders, inventory, payment));
        System.out.println("  Kết quả: " + r1);
        printState("Trạng thái", orders, inventory, payment);

        System.out.println("\n=== 2. Payment từ chối → bù ngược thứ tự ===");
        payment.declineNext = true;
        String r2 = saga.run(2, placeOrderSteps(2, 3, new BigDecimal("450000"), orders, inventory, payment));
        payment.declineNext = false;
        System.out.println("  Kết quả: " + r2);
        printState("Trạng thái", orders, inventory, payment);
        System.out.println("  → tồn kho vẫn 8 (3 cái của đơn 2 đã trả lại), tiền thu vẫn chỉ 300000đ của đơn 1");

        System.out.println("\n=== 3. Bước bù lỗi tạm thời → thử lại (bước bù phải idempotent) ===");
        payment.declineNext = true;
        inventory.releaseFailuresToSimulate = 1;
        String r3 = saga.run(3, placeOrderSteps(3, 1, new BigDecimal("100000"), orders, inventory, payment));
        payment.declineNext = false;
        System.out.println("  Kết quả: " + r3);
        printState("Trạng thái", orders, inventory, payment);
        inventory.release(3);                                            // gọi bù lần nữa (ví dụ message trùng)
        System.out.println("  Gọi release(3) thêm lần nữa → tồn kho vẫn " + inventory.available + " (idempotent, không cộng dư)");

        System.out.println("\n=== 4. Gửi lại lệnh charge cùng idempotency key (orchestrator tưởng bị timeout) ===");
        payment.charge(1, new BigDecimal("300000"), "order-1");
        System.out.println("  Tổng đã thu vẫn " + payment.charged + "đ");

        System.out.println("\n=== 5. Saga log (thực tế lưu DB, dùng để khởi động lại và đối soát) ===");
        System.out.println("  Số dòng log: " + saga.sagaLog.size() + ", dòng cuối: " + saga.sagaLog.get(saga.sagaLog.size() - 1));
        System.out.println("  Đi kèm Saga: outbox (phát event không mất), consumer idempotent, job đối soát (reconciliation).");
    }
}
