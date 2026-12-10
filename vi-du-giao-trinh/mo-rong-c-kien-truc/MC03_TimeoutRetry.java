import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.concurrent.*;
import java.util.function.Predicate;
import java.util.function.Supplier;

/**
 * Bài C.3 – Timeout và Retry với exponential backoff + jitter (tự viết, không dùng Resilience4j)
 *
 * Chạy:  java MC03_TimeoutRetry.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. Không timeout: bên gọi chờ theo service chậm (2 giây). Có orTimeout(300 ms): lỗi TimeoutException sau ~300 ms
 *     và trả giá trị dự phòng (fallback). Thời gian đo có thể khác giữa các lần chạy.
 *  2. Lỗi tạm thời (503) 2 lần đầu → retry, lần 3 thành công. Độ trễ giữa các lần: 100, 200 ms (lũy thừa 2) có jitter.
 *  3. Lỗi không tạm thời (400 Bad Request) → KHÔNG retry, ném lỗi ngay sau 1 lần gọi.
 *  4. Hết số lần thử (maxAttempts=4) → ném lỗi cuối cùng, không retry mãi.
 *  5. Không jitter: 5 client cùng retry ĐÚNG cùng thời điểm (100, 200, 400) → dồn tải. Có full jitter: rải đều.
 *     Random có seed cố định nên bảng jitter in ra giống nhau mỗi lần chạy.
 *  6. Retry chồng tầng: 3 tầng × 3 lần = 27 request tới service đang quá tải.
 */
public class MC03_TimeoutRetry {

    static class HttpException extends RuntimeException {
        final int status;
        HttpException(int status, String msg) { super(status + " " + msg); this.status = status; }
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    // ---------- Retry tự viết ----------
    static class RetryPolicy {
        final int maxAttempts;
        final long baseDelayMs;
        final double multiplier;
        final boolean jitter;
        final Random random;
        final Predicate<Throwable> retryable;

        RetryPolicy(int maxAttempts, long baseDelayMs, double multiplier, boolean jitter, long seed, Predicate<Throwable> retryable) {
            this.maxAttempts = maxAttempts;
            this.baseDelayMs = baseDelayMs;
            this.multiplier = multiplier;
            this.jitter = jitter;
            this.random = new Random(seed);
            this.retryable = retryable;
        }

        // lần retry thứ n (1, 2, 3...): base × multiplier^(n-1); full jitter = random trong [0, giá trị đó]
        long delayFor(int retryNumber) {
            long exp = (long) (baseDelayMs * Math.pow(multiplier, retryNumber - 1));
            return jitter ? (long) (random.nextDouble() * exp) : exp;
        }

        <T> T execute(String name, Supplier<T> call) {
            RuntimeException last = null;
            for (int attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    T result = call.get();
                    System.out.println("    [" + name + "] lần " + attempt + ": thành công");
                    return result;
                } catch (RuntimeException e) {
                    last = e;
                    if (!retryable.test(e)) {
                        System.out.println("    [" + name + "] lần " + attempt + ": " + e.getMessage() + " → KHÔNG retry (lỗi không tạm thời)");
                        throw e;
                    }
                    if (attempt == maxAttempts) break;
                    long delay = delayFor(attempt);
                    System.out.println("    [" + name + "] lần " + attempt + ": " + e.getMessage() + " → chờ " + delay + " ms rồi thử lại");
                    sleep(delay);
                }
            }
            System.out.println("    [" + name + "] hết " + maxAttempts + " lần thử → ném lỗi cuối");
            throw last;
        }
    }

    // Chỉ retry lỗi tạm thời: timeout, 502/503/504, 429. KHÔNG retry 400/404/409...
    static boolean isTransient(Throwable t) {
        if (t instanceof HttpException h) return h.status == 429 || h.status >= 502;
        return t instanceof TimeoutException;
    }

    // Service giả lập: lỗi 'failTimes' lần đầu rồi mới thành công
    static Supplier<String> flaky(int failTimes, int status) {
        int[] calls = {0};
        return () -> {
            calls[0]++;
            if (calls[0] <= failTimes) throw new HttpException(status, "từ service giá");
            return "giá = 590000";
        };
    }

    public static void main(String[] args) throws Exception {
        ExecutorService io = Executors.newCachedThreadPool(r -> {
            Thread t = new Thread(r, "io");
            t.setDaemon(true);                                   // task chậm bị bỏ rơi không giữ JVM sống
            return t;
        });

        System.out.println("=== 1. Timeout: CompletableFuture.orTimeout ===");
        long start = System.nanoTime();
        String noTimeout = CompletableFuture.supplyAsync(() -> { sleep(2_000); return "giá thật"; }, io).join();
        System.out.println("  Không timeout: '" + noTimeout + "' sau " + (System.nanoTime() - start) / 1_000_000
                + " ms (≈ 2000, có thể khác giữa các lần chạy) → thread của ta bị giữ suốt thời gian đó");

        start = System.nanoTime();
        CompletableFuture<String> slow = CompletableFuture.supplyAsync(() -> { sleep(2_000); return "giá thật"; }, io);
        String withTimeout = slow
                .orTimeout(300, TimeUnit.MILLISECONDS)
                .exceptionally(ex -> "giá từ cache (fallback) vì " + ex.getClass().getSimpleName())
                .join();
        System.out.println("  orTimeout(300): '" + withTimeout + "' sau " + (System.nanoTime() - start) / 1_000_000
                + " ms (≈ 300, có thể khác giữa các lần chạy)");
        System.out.println("  Lưu ý: orTimeout KHÔNG dừng task bên dưới; HTTP client vẫn cần connect/read timeout riêng.");

        System.out.println("\n=== 2. Lỗi tạm thời 503 hai lần → retry với backoff ===");
        RetryPolicy policy = new RetryPolicy(4, 100, 2.0, false, 42, MC03_TimeoutRetry::isTransient);
        System.out.println("  Kết quả: " + policy.execute("price", flaky(2, 503)));

        System.out.println("\n=== 3. Lỗi 400 → không retry ===");
        try {
            policy.execute("price", flaky(5, 400));
        } catch (HttpException e) {
            System.out.println("  Bên gọi nhận: " + e.getMessage());
        }

        System.out.println("\n=== 4. Lỗi 503 mãi → hết số lần thử ===");
        try {
            new RetryPolicy(4, 20, 2.0, false, 42, MC03_TimeoutRetry::isTransient).execute("price", flaky(99, 503));
        } catch (HttpException e) {
            System.out.println("  Bên gọi nhận: " + e.getMessage() + " → chuyển sang fallback / circuit breaker (MC04)");
        }

        System.out.println("\n=== 5. Không jitter vs full jitter: thời điểm retry của 5 client (ms) ===");
        System.out.println("  client | không jitter      | có full jitter (seed cố định)");
        for (int c = 1; c <= 5; c++) {
            RetryPolicy plain = new RetryPolicy(4, 100, 2.0, false, c, e -> true);
            RetryPolicy jit = new RetryPolicy(4, 100, 2.0, true, c, e -> true);
            List<Long> a = new ArrayList<>(), b = new ArrayList<>();
            long ta = 0, tb = 0;
            for (int n = 1; n <= 3; n++) {
                ta += plain.delayFor(n); a.add(ta);
                tb += jit.delayFor(n);   b.add(tb);
            }
            System.out.printf("    %d    | %-17s | %s%n", c, a, b);
        }
        System.out.println("  → Không jitter: cả 5 client cùng bắn lại ở 100, 300, 700 ms (thundering herd).");

        System.out.println("\n=== 6. Retry chồng nhiều tầng ===");
        int layers = 3, perLayer = 3;
        System.out.println("  Gateway × Service A × Client B, mỗi tầng " + perLayer + " lần → "
                + (int) Math.pow(perLayer, layers) + " request tới B cho 1 request người dùng. Chỉ retry ở 1 tầng, gần chỗ gọi nhất.");
        io.shutdownNow();
    }
}
