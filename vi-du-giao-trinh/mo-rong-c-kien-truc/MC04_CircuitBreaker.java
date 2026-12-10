import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.function.Supplier;

/**
 * Bài C.4 – Circuit breaker tự viết: máy trạng thái CLOSED → OPEN → HALF_OPEN → CLOSED/OPEN
 *
 * Chạy:  java MC04_CircuitBreaker.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. CLOSED: mọi lời gọi đi qua, breaker đếm kết quả trong cửa sổ trượt (sliding window) 4 lời gọi gần nhất.
 *  2. Khi đủ 4 lời gọi và tỉ lệ lỗi ≥ 50% → chuyển OPEN. Trong OPEN, lời gọi bị từ chối NGAY (fail fast,
 *     không gọi service thật) và trả fallback → service hỏng được "nghỉ", thread của ta không bị giữ.
 *  3. Sau 5 giây (đồng hồ giả lập, không phải chờ thật) → HALF_OPEN, cho đúng 2 lời gọi thử.
 *     Lần 1: service vẫn lỗi → quay lại OPEN. Lần 2: service đã hồi phục, 2 lời gọi thử OK → CLOSED.
 *  4. Bảng tổng kết: số lần service thật bị gọi ít hơn hẳn số request nhờ fail fast.
 *  Dùng đồng hồ giả lập (fake clock) nên kết quả GIỐNG NHAU mọi lần chạy.
 *  Cách đọc: [TRẠNG_THÁI] là trạng thái lúc request đến; dòng ">>>" ngay dưới là chuyển trạng thái do request đó gây ra.
 */
public class MC04_CircuitBreaker {

    enum State { CLOSED, OPEN, HALF_OPEN }

    static class FakeClock {
        long nowMs = 0;
        void advance(long ms) { nowMs += ms; }
    }

    static class CallNotPermittedException extends RuntimeException {
        CallNotPermittedException(String name) { super("Circuit '" + name + "' đang OPEN"); }
    }

    static class CircuitBreaker {
        final String name;
        final int windowSize;                 // cửa sổ trượt theo số lời gọi
        final double failureRateThreshold;    // ví dụ 0.5 = 50%
        final long openDurationMs;            // thời gian ở OPEN trước khi thử lại
        final int permittedHalfOpenCalls;
        final FakeClock clock;

        State state = State.CLOSED;
        final Deque<Boolean> window = new ArrayDeque<>();   // true = lỗi
        long openedAt;
        int halfOpenCalls, halfOpenFailures;
        final List<String> transitions = new ArrayList<>();   // để in SAU dòng kết quả của request

        CircuitBreaker(String name, int windowSize, double threshold, long openDurationMs, int permittedHalfOpenCalls, FakeClock clock) {
            this.name = name;
            this.windowSize = windowSize;
            this.failureRateThreshold = threshold;
            this.openDurationMs = openDurationMs;
            this.permittedHalfOpenCalls = permittedHalfOpenCalls;
            this.clock = clock;
        }

        synchronized <T> T call(Supplier<T> supplier) {
            if (state == State.OPEN) {
                if (clock.nowMs - openedAt >= openDurationMs) {
                    transition(State.HALF_OPEN, "hết " + openDurationMs + " ms chờ → cho " + permittedHalfOpenCalls + " lời gọi thử");
                } else {
                    throw new CallNotPermittedException(name);           // fail fast
                }
            }
            if (state == State.HALF_OPEN && halfOpenCalls >= permittedHalfOpenCalls) {
                throw new CallNotPermittedException(name);
            }
            try {
                T result = supplier.get();
                onResult(false);
                return result;
            } catch (RuntimeException e) {
                onResult(true);
                throw e;
            }
        }

        private void onResult(boolean failed) {
            if (state == State.HALF_OPEN) {
                halfOpenCalls++;
                if (failed) halfOpenFailures++;
                if (halfOpenFailures > 0) {
                    transition(State.OPEN, "lời gọi thử thất bại");
                } else if (halfOpenCalls == permittedHalfOpenCalls) {
                    transition(State.CLOSED, permittedHalfOpenCalls + " lời gọi thử đều OK");
                }
                return;
            }
            window.addLast(failed);
            if (window.size() > windowSize) window.removeFirst();
            if (window.size() == windowSize) {                           // minimumNumberOfCalls = windowSize
                long failures = window.stream().filter(f -> f).count();
                double rate = (double) failures / windowSize;
                if (rate >= failureRateThreshold) {
                    transition(State.OPEN, String.format("tỉ lệ lỗi %.0f%% ≥ %.0f%%", rate * 100, failureRateThreshold * 100));
                }
            }
        }

        private void transition(State to, String reason) {
            transitions.add(String.format("      >>> %s → %s (%s) tại t=%d ms", state, to, reason, clock.nowMs));
            state = to;
            window.clear();
            halfOpenCalls = 0;
            halfOpenFailures = 0;
            if (to == State.OPEN) openedAt = clock.nowMs;
        }
    }

    // Service thanh toán giả lập: bật/tắt trạng thái hỏng
    static class PaymentGateway {
        boolean healthy = true;
        int realCalls = 0;
        String charge(int requestId) {
            realCalls++;
            if (!healthy) throw new IllegalStateException("503 Service Unavailable");
            return "charged#" + requestId;
        }
    }

    static int requestId = 0;
    static int total = 0, ok = 0, failed = 0, rejected = 0;

    static void send(CircuitBreaker cb, PaymentGateway gw) {
        int id = ++requestId;
        total++;
        String stateBefore = cb.state.toString();
        try {
            String r = cb.call(() -> gw.charge(id));
            ok++;
            System.out.printf("  req %2d [%-9s] OK   %s%n", id, stateBefore, r);
        } catch (CallNotPermittedException e) {
            rejected++;
            System.out.printf("  req %2d [%-9s] FAST-FAIL → fallback 'PENDING' (không gọi gateway)%n", id, stateBefore);
        } catch (RuntimeException e) {
            failed++;
            System.out.printf("  req %2d [%-9s] LỖI  %s%n", id, stateBefore, e.getMessage());
        }
        cb.transitions.forEach(System.out::println);
        cb.transitions.clear();
    }

    public static void main(String[] args) {
        FakeClock clock = new FakeClock();
        CircuitBreaker cb = new CircuitBreaker("payment", 4, 0.5, 5_000, 2, clock);
        PaymentGateway gw = new PaymentGateway();

        System.out.println("=== 1. CLOSED: service khỏe ===");
        for (int i = 0; i < 3; i++) { send(cb, gw); clock.advance(100); }

        System.out.println("\n=== 2. Service hỏng → tỉ lệ lỗi vượt ngưỡng → OPEN ===");
        gw.healthy = false;
        for (int i = 0; i < 3; i++) { send(cb, gw); clock.advance(100); }

        System.out.println("\n=== 3. OPEN: từ chối ngay, không gọi service ===");
        int callsBefore = gw.realCalls;
        for (int i = 0; i < 4; i++) { send(cb, gw); clock.advance(500); }
        System.out.println("  Gateway bị gọi thêm: " + (gw.realCalls - callsBefore) + " lần trong lúc OPEN");

        System.out.println("\n=== 4. Hết thời gian chờ → HALF_OPEN, service VẪN hỏng → OPEN lại ===");
        clock.advance(5_000);
        send(cb, gw);
        send(cb, gw);

        System.out.println("\n=== 5. Service hồi phục → HALF_OPEN → 2 lời gọi thử OK → CLOSED ===");
        gw.healthy = true;
        clock.advance(5_000);
        for (int i = 0; i < 4; i++) { send(cb, gw); clock.advance(100); }

        System.out.println("\n=== 6. Tổng kết ===");
        System.out.println("  Request: " + total + " | OK: " + ok + " | lỗi thật: " + failed + " | fail fast: " + rejected);
        System.out.println("  Gateway thật bị gọi " + gw.realCalls + "/" + total + " lần; trạng thái cuối: " + cb.state);
        System.out.println("  Thực tế dùng Resilience4j: slidingWindowSize, failureRateThreshold, waitDurationInOpenState,");
        System.out.println("  permittedNumberOfCallsInHalfOpenState – đúng các tham số của class tự viết ở trên.");
    }
}
