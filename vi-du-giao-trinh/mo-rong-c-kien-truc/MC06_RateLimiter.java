import java.util.HashMap;
import java.util.Map;

/**
 * Bài C.6 – Rate limiter: token bucket tự viết, so sánh với fixed window
 *
 * Chạy:  java MC06_RateLimiter.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. Token bucket capacity=5, nạp 2 token/giây: 8 request dồn cùng lúc → 5 qua (burst), 3 bị từ chối 429
 *     kèm Retry-After (số ms cần chờ tới khi có token).
 *  2. Sau 1 giây có thêm đúng 2 token → 2 request qua, request thứ 3 bị 429. Token không vượt quá capacity dù chờ lâu.
 *  3. Mỗi key (API key / user) một bucket riêng: user A dùng hết không ảnh hưởng user B.
 *  4. Fixed window "5 request/giây": dồn 5 request cuối giây 0 và 5 request đầu giây 1 → 10 request trong 2 ms,
 *     gấp đôi giới hạn. Token bucket cùng tình huống chỉ cho 5.
 *  Dùng đồng hồ giả lập (fake clock) nên kết quả GIỐNG NHAU mọi lần chạy.
 */
public class MC06_RateLimiter {

    static class FakeClock {
        long nowMs = 0;
        void set(long ms) { nowMs = ms; }
        void advance(long ms) { nowMs += ms; }
    }

    record Decision(boolean allowed, double tokensLeft, long retryAfterMs) {}

    static class TokenBucket {
        final double capacity;
        final double refillPerMs;
        final FakeClock clock;
        double tokens;
        long lastRefill;

        TokenBucket(int capacity, double refillPerSecond, FakeClock clock) {
            this.capacity = capacity;
            this.refillPerMs = refillPerSecond / 1000.0;
            this.clock = clock;
            this.tokens = capacity;                       // bắt đầu đầy → cho phép burst
            this.lastRefill = clock.nowMs;
        }

        synchronized Decision tryAcquire() {
            long now = clock.nowMs;
            tokens = Math.min(capacity, tokens + (now - lastRefill) * refillPerMs);   // nạp "lười" theo thời gian trôi qua
            lastRefill = now;
            if (tokens >= 1) {
                tokens -= 1;
                return new Decision(true, tokens, 0);
            }
            long retryAfter = (long) Math.ceil((1 - tokens) / refillPerMs);
            return new Decision(false, tokens, retryAfter);
        }
    }

    static class FixedWindow {
        final int limit;
        final FakeClock clock;
        long windowStart = -1;
        int count;
        FixedWindow(int limit, FakeClock clock) { this.limit = limit; this.clock = clock; }

        synchronized boolean tryAcquire() {
            long window = clock.nowMs / 1000;                 // cửa sổ theo giây
            if (window != windowStart) { windowStart = window; count = 0; }
            if (count < limit) { count++; return true; }
            return false;
        }
    }

    static class PerKeyLimiter {
        final Map<String, TokenBucket> buckets = new HashMap<>();
        final FakeClock clock;
        PerKeyLimiter(FakeClock clock) { this.clock = clock; }
        synchronized Decision tryAcquire(String apiKey) {
            return buckets.computeIfAbsent(apiKey, k -> new TokenBucket(3, 1, clock)).tryAcquire();
        }
    }

    static void print(int i, Decision d) {
        System.out.printf("  req %d: %s (còn %.1f token)%s%n", i,
                d.allowed() ? "200 OK " : "429 Too Many Requests",
                d.tokensLeft(),
                d.allowed() ? "" : ", Retry-After: " + d.retryAfterMs() + " ms");
    }

    public static void main(String[] args) {
        FakeClock clock = new FakeClock();

        System.out.println("=== 1. Token bucket (capacity 5, nạp 2 token/giây): 8 request dồn ở t=0 ===");
        TokenBucket bucket = new TokenBucket(5, 2, clock);
        for (int i = 1; i <= 8; i++) print(i, bucket.tryAcquire());

        System.out.println("\n=== 2. Sau 1 giây: nạp thêm 2 token ===");
        clock.advance(1_000);
        for (int i = 9; i <= 11; i++) print(i, bucket.tryAcquire());
        clock.advance(60_000);
        Decision afterLongWait = bucket.tryAcquire();
        System.out.printf("  Chờ 60 giây rồi gọi: bucket có %.1f token trước khi lấy (tối đa capacity 5, không tích lũy vô hạn)%n", afterLongWait.tokensLeft() + 1);

        System.out.println("\n=== 3. Mỗi API key một bucket (capacity 3, 1 token/giây) ===");
        clock.set(0);
        PerKeyLimiter perKey = new PerKeyLimiter(clock);
        StringBuilder a = new StringBuilder(), b = new StringBuilder();
        for (int i = 0; i < 5; i++) a.append(perKey.tryAcquire("user-A").allowed() ? "✓" : "✗");
        for (int i = 0; i < 2; i++) b.append(perKey.tryAcquire("user-B").allowed() ? "✓" : "✗");
        System.out.println("  user-A gửi 5: " + a + "   user-B gửi 2: " + b + "  → A bị chặn không ảnh hưởng B");

        System.out.println("\n=== 4. Fixed window bị \"lách\" ở ranh giới cửa sổ ===");
        FakeClock c2 = new FakeClock();
        FixedWindow fixed = new FixedWindow(5, c2);
        TokenBucket tb = new TokenBucket(5, 5, c2);          // cùng "5 request/giây"
        int fixedOk = 0, bucketOk = 0;
        long[] times = {999, 999, 999, 999, 999, 1000, 1000, 1000, 1000, 1001};
        for (long t : times) {
            c2.set(t);
            if (fixed.tryAcquire()) fixedOk++;
            if (tb.tryAcquire().allowed()) bucketOk++;
        }
        System.out.println("  10 request trong khoảng t=999..1001 ms (giới hạn 5/giây):");
        System.out.println("   - Fixed window cho qua: " + fixedOk + " (gấp đôi giới hạn: 5 ở cửa sổ giây 0 + 5 ở cửa sổ giây 1)");
        System.out.println("   - Token bucket cho qua: " + bucketOk);
        System.out.println("\n  Nhiều instance: bucket phải nằm ở nơi chung (Redis + Lua script, ví dụ RequestRateLimiter của Spring Cloud Gateway).");
    }
}
