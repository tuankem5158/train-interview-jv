import java.math.BigDecimal;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Bài C.5 – Idempotency key: gọi lại cùng một yêu cầu không tạo tác dụng lần hai
 *
 * Chạy:  java MC05_IdempotencyKey.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. KHÔNG có idempotency key: response lần đầu bị mất (timeout), client retry → khách bị trừ tiền 2 lần.
 *  2. Có key: lần gọi lại cùng key + cùng nội dung → trả lại ĐÚNG response cũ (cùng transactionId), chỉ trừ tiền 1 lần.
 *  3. Cùng key nhưng nội dung khác (số tiền khác) → 422, không xử lý (client dùng sai key).
 *  4. 10 request trùng key đến CÙNG LÚC: chỉ 1 request "giành" được key (putIfAbsent ~ ràng buộc UNIQUE trong DB) và
 *     trừ tiền; các request còn lại nhận 409 IN_PROGRESS hoặc response đã lưu. Luôn đúng 1 lần trừ tiền.
 *     Số 409 / số replay có thể khác giữa các lần chạy, tổng luôn = 10.
 *  5. Xử lý lỗi: nếu nghiệp vụ lỗi thì XÓA key (cho phép thử lại), không lưu "đang xử lý" mãi.
 */
public class MC05_IdempotencyKey {

    record ChargeRequest(long customerId, BigDecimal amount) {}
    record Response(int status, String body) {}

    enum KeyState { IN_PROGRESS, COMPLETED }

    // Bản ghi trong bảng idempotency_key(key PK, request_hash, state, response, created_at)
    record IdempotencyRecord(String requestHash, KeyState state, Response response) {}

    static class PaymentGateway {
        final AtomicInteger charges = new AtomicInteger();
        final AtomicInteger txSeq = new AtomicInteger(1000);
        boolean failNext = false;
        String charge(ChargeRequest req) {
            try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            if (failNext) { failNext = false; throw new IllegalStateException("gateway 500"); }
            charges.incrementAndGet();
            return "tx-" + txSeq.incrementAndGet();
        }
    }

    static class PaymentApi {
        final PaymentGateway gateway;
        final ConcurrentHashMap<String, IdempotencyRecord> keys = new ConcurrentHashMap<>();  // thực tế: bảng DB / Redis có TTL
        PaymentApi(PaymentGateway gateway) { this.gateway = gateway; }

        // Phiên bản KHÔNG có idempotency
        Response chargeNaive(ChargeRequest req) {
            return new Response(201, gateway.charge(req));
        }

        Response charge(String idempotencyKey, ChargeRequest req) {
            String hash = Integer.toHexString(req.hashCode());
            IdempotencyRecord mine = new IdempotencyRecord(hash, KeyState.IN_PROGRESS, null);
            IdempotencyRecord existing = keys.putIfAbsent(idempotencyKey, mine);   // nguyên tử, giống INSERT ... UNIQUE
            if (existing != null) {
                if (!existing.requestHash().equals(hash)) {
                    return new Response(422, "Idempotency-Key đã dùng cho request KHÁC");
                }
                if (existing.state() == KeyState.IN_PROGRESS) {
                    return new Response(409, "Request cùng key đang được xử lý, thử lại sau");
                }
                return existing.response();                                       // replay: trả response cũ
            }
            try {
                String txId = gateway.charge(req);
                Response resp = new Response(201, txId);
                keys.put(idempotencyKey, new IdempotencyRecord(hash, KeyState.COMPLETED, resp));
                return resp;
            } catch (RuntimeException e) {
                keys.remove(idempotencyKey);                                      // lỗi → cho phép thử lại với cùng key
                return new Response(502, "Lỗi gateway: " + e.getMessage());
            }
        }
    }

    public static void main(String[] args) throws Exception {
        ChargeRequest req = new ChargeRequest(42, new BigDecimal("300000"));

        System.out.println("=== 1. Không có idempotency key: retry = trừ tiền 2 lần ===");
        PaymentGateway g1 = new PaymentGateway();
        PaymentApi api1 = new PaymentApi(g1);
        Response first = api1.chargeNaive(req);
        System.out.println("  Lần 1: " + first + " – nhưng response bị mất do timeout mạng, client tưởng lỗi");
        Response retry = api1.chargeNaive(req);
        System.out.println("  Client retry: " + retry);
        System.out.println("  Số lần trừ tiền thật: " + g1.charges.get() + "  ← khách bị trừ 2 lần!");

        System.out.println("\n=== 2. Có Idempotency-Key: retry trả lại response cũ ===");
        PaymentGateway g2 = new PaymentGateway();
        PaymentApi api2 = new PaymentApi(g2);
        String key = "3f1c9a52-checkout-42";                    // client tạo UUID cho MỖI thao tác người dùng
        Response r1 = api2.charge(key, req);
        Response r2 = api2.charge(key, req);
        System.out.println("  Lần 1: " + r1);
        System.out.println("  Lần 2: " + r2 + " (cùng transactionId: " + r1.body().equals(r2.body()) + ")");
        System.out.println("  Số lần trừ tiền thật: " + g2.charges.get());

        System.out.println("\n=== 3. Cùng key nhưng nội dung khác ===");
        Response r3 = api2.charge(key, new ChargeRequest(42, new BigDecimal("999000")));
        System.out.println("  " + r3);

        System.out.println("\n=== 4. 10 request trùng key đến cùng lúc ===");
        PaymentGateway g4 = new PaymentGateway();
        PaymentApi api4 = new PaymentApi(g4);
        ExecutorService pool = Executors.newFixedThreadPool(10);
        CountDownLatch startGate = new CountDownLatch(1);
        Map<Integer, AtomicInteger> byStatus = new ConcurrentHashMap<>();
        CountDownLatch done = new CountDownLatch(10);
        for (int i = 0; i < 10; i++) {
            pool.execute(() -> {
                try {
                    startGate.await();                             // cho cả 10 thread xuất phát cùng lúc
                    Response r = api4.charge("double-click-key", req);
                    byStatus.computeIfAbsent(r.status(), s -> new AtomicInteger()).incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }
        startGate.countDown();
        done.await(5, TimeUnit.SECONDS);
        pool.shutdown();
        System.out.println("  Phân bố status: " + new TreeMap<>(byStatus) + " (201 = xử lý/replay, 409 = đang xử lý; có thể khác giữa các lần chạy)");
        System.out.println("  Số lần trừ tiền thật: " + g4.charges.get() + " (luôn = 1)");

        System.out.println("\n=== 5. Nghiệp vụ lỗi → xóa key, retry cùng key được xử lý lại ===");
        PaymentGateway g5 = new PaymentGateway();
        PaymentApi api5 = new PaymentApi(g5);
        g5.failNext = true;
        System.out.println("  Lần 1: " + api5.charge("k-5", req));
        System.out.println("  Lần 2 (cùng key): " + api5.charge("k-5", req));
        System.out.println("  Số lần trừ tiền thật: " + g5.charges.get());
        System.out.println("\n  Trong DB: INSERT key với ràng buộc UNIQUE thay cho putIfAbsent; key có TTL (ví dụ 24h).");
    }
}
