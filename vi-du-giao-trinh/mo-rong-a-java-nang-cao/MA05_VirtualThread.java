import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Bài A.5 – Virtual thread (Java 21) so với platform thread
 *
 * Chạy:  ~/.jdks/corretto-21.0.5/bin/java MA05_VirtualThread.java      (BẮT BUỘC Java 21+)
 *
 * Quan sát:
 *  1. Virtual thread in ra dạng "VirtualThread[#..]/runnable@ForkJoinPool-1-worker-N": nó chạy "cưỡi" trên
 *     một carrier thread (platform thread của ForkJoinPool). isVirtual() = true.
 *  2. 1.000 task, mỗi task chờ I/O 100 ms:
 *       - pool 50 platform thread: 1000/50 = 20 lượt × 100 ms ≈ 2.000 ms
 *       - mỗi task một virtual thread: ≈ 100–300 ms
 *     (số ms có thể khác giữa các lần chạy, nhưng chênh lệch luôn rõ rệt)
 *  3. 10.000 virtual thread cùng lúc vẫn nhẹ: không cần pool, close() của executor chờ tất cả xong.
 *  4. Pinning (Java 21–23): chờ I/O BÊN TRONG synchronized giữ chặt carrier. Bài này đặt chỉ 2 carrier
 *     (jdk.virtualThreadScheduler.parallelism=2): 8 task synchronized ≈ 4 lượt × 100 ms ≈ 400 ms,
 *     còn ReentrantLock thì virtual thread nhả carrier → ≈ 100 ms. (Java 24+ đã sửa pinning với synchronized.)
 *  5. Virtual thread không giới hạn số lượng → phải tự giới hạn tài nguyên phía sau (Semaphore = số connection DB).
 */
public class MA05_VirtualThread {

    static void sleep(long ms) {
        try { Thread.sleep(Duration.ofMillis(ms)); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static long timeMs(Runnable r) {
        long start = System.nanoTime();
        r.run();
        return (System.nanoTime() - start) / 1_000_000;
    }

    static void runTasks(ExecutorService exec, int n, long sleepMs) {
        try (exec) {                                   // Java 21: ExecutorService là AutoCloseable, close() chờ task xong
            for (int i = 0; i < n; i++) exec.submit(() -> sleep(sleepMs));
        }
    }

    public static void main(String[] args) throws Exception {
        // Phải đặt TRƯỚC khi tạo virtual thread đầu tiên: chỉ dùng 2 carrier thread để thấy rõ pinning ở phần 4
        System.setProperty("jdk.virtualThreadScheduler.parallelism", "2");

        System.out.println("=== 1. Tạo virtual thread và nhìn carrier thread ===");
        Thread vt = Thread.ofVirtual().name("vt-demo").start(() ->
                System.out.println("  Đang chạy trên: " + Thread.currentThread()));
        vt.join();
        System.out.println("  vt.isVirtual() = " + vt.isVirtual() + ", main isVirtual() = " + Thread.currentThread().isVirtual());

        System.out.println("\n=== 2. 1.000 task chờ I/O 100 ms: platform pool vs virtual thread ===");
        long platformMs = timeMs(() -> runTasks(Executors.newFixedThreadPool(50), 1_000, 100));
        long virtualMs = timeMs(() -> runTasks(Executors.newVirtualThreadPerTaskExecutor(), 1_000, 100));
        System.out.println("  Pool 50 platform thread : " + platformMs + " ms (≈ 2000, có thể khác giữa các lần chạy)");
        System.out.println("  Virtual thread per task : " + virtualMs + " ms (≈ 100–300, có thể khác giữa các lần chạy)");
        System.out.println("  Virtual nhanh hơn: " + (virtualMs < platformMs)
                + " → lợi ích đến từ việc CHỜ I/O, không phải tính toán CPU nhanh hơn");

        System.out.println("\n=== 3. 10.000 virtual thread cùng lúc ===");
        AtomicInteger finished = new AtomicInteger();
        long tenK = timeMs(() -> {
            try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 0; i < 10_000; i++) exec.submit(() -> { sleep(100); finished.incrementAndGet(); });
            }
        });
        System.out.println("  Hoàn thành " + finished.get() + " task trong " + tenK + " ms (có thể khác giữa các lần chạy)");
        System.out.println("  10.000 platform thread sẽ tốn ~10.000 stack (mặc định 1 MB/stack, cấp phát dần) – virtual thread chỉ vài KB");

        System.out.println("\n=== 4. Pinning: synchronized vs ReentrantLock (2 carrier thread) ===");
        long pinnedMs = timeMs(() -> {
            try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 0; i < 8; i++) {
                    Object monitor = new Object();             // mỗi task 1 monitor riêng → không tranh chấp khóa
                    exec.submit(() -> { synchronized (monitor) { sleep(100); } });   // LỖI: ghim carrier
                }
            }
        });
        long lockMs = timeMs(() -> {
            try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 0; i < 8; i++) {
                    ReentrantLock lock = new ReentrantLock();
                    exec.submit(() -> {
                        lock.lock();
                        try { sleep(100); } finally { lock.unlock(); }                // SỬA: nhả carrier khi chờ
                    });
                }
            }
        });
        System.out.println("  8 task synchronized + sleep : " + pinnedMs + " ms (≈ 400: chỉ 2 task chạy mỗi lượt)");
        System.out.println("  8 task ReentrantLock + sleep: " + lockMs + " ms (≈ 100)");
        System.out.println("  (Số ms có thể khác giữa các lần chạy. Tìm pinning: -Djdk.tracePinnedThreads=full hoặc JFR event jdk.VirtualThreadPinned)");

        System.out.println("\n=== 5. Giới hạn tài nguyên phía sau bằng Semaphore ===");
        Semaphore dbSlots = new Semaphore(20);                 // DB pool chỉ có 20 connection
        AtomicInteger inUse = new AtomicInteger(), maxInUse = new AtomicInteger();
        List<Future<String>> results = new ArrayList<>();
        try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 200; i++) {
                long id = i;
                results.add(exec.submit(() -> {
                    dbSlots.acquire();
                    try {
                        maxInUse.accumulateAndGet(inUse.incrementAndGet(), Math::max);
                        sleep(20);                             // giả lập câu SQL
                        return "report-" + id;
                    } finally {
                        inUse.decrementAndGet();
                        dbSlots.release();
                    }
                }));
            }
        }
        System.out.println("  200 virtual thread truy vấn, số connection dùng cùng lúc tối đa = " + maxInUse.get() + " (≤ 20)");
        System.out.println("  Kết quả cuối: " + results.get(199).get());
        System.out.println("  Lưu ý: KHÔNG dùng pool cho virtual thread; KHÔNG dùng ThreadLocal để cache object nặng (mỗi task 1 thread mới).");
    }
}
