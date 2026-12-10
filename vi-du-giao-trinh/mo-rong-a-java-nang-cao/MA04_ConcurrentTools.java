import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.LongAdder;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * Bài A.4 – Công cụ của java.util.concurrent: ConcurrentHashMap, LongAdder, CountDownLatch, Semaphore, ReadWriteLock
 *
 * Chạy:  java MA04_ConcurrentTools.java      (cần Java 21: ~/.jdks/corretto-21.0.5/bin/java MA04_ConcurrentTools.java)
 *
 * Quan sát:
 *  1. ConcurrentHashMap: từng lệnh get/put an toàn, nhưng GHÉP get rồi put (check-then-act) vẫn mất lượt đếm.
 *     merge()/compute() là thao tác nguyên tử → luôn đúng 200000.
 *  2. LongAdder chia bộ đếm thành nhiều ô (cell) → khi nhiều thread cùng tăng, thường nhanh hơn AtomicLong.
 *     Thời gian đo có thể khác giữa các lần chạy; kết quả đếm thì luôn bằng nhau.
 *  3. CountDownLatch: main chờ đủ 5 worker báo xong (countDown) rồi mới đi tiếp; await có timeout.
 *  4. Semaphore(3): 10 request gọi đối tác nhưng KHÔNG BAO GIỜ quá 3 request đồng thời (bulkhead).
 *  5. ReadWriteLock: nhiều thread đọc cùng lúc (số reader đồng thời > 1), ghi thì độc quyền.
 */
public class MA04_ConcurrentTools {

    static final int THREADS = 8;
    static final int PER_THREAD = 25_000;

    static void runParallel(Runnable body) throws InterruptedException {
        Thread[] ts = new Thread[THREADS];
        for (int i = 0; i < THREADS; i++) { ts[i] = new Thread(body); ts[i].start(); }
        for (Thread t : ts) t.join(5_000);
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. ConcurrentHashMap: check-then-act vs merge() ===");
        Map<String, Integer> bad = new ConcurrentHashMap<>();
        Map<String, Integer> good = new ConcurrentHashMap<>();
        runParallel(() -> {
            for (int i = 0; i < PER_THREAD; i++) {
                Integer old = bad.get("/api/orders");                       // LỖI: 2 thread cùng đọc 5
                bad.put("/api/orders", old == null ? 1 : old + 1);         //      → cùng ghi 6, mất 1 lượt
                good.merge("/api/orders", 1, Integer::sum);                 // SỬA: nguyên tử
            }
        });
        int expected = THREADS * PER_THREAD;
        System.out.println("  Mong đợi       = " + expected);
        System.out.println("  get + put      = " + bad.get("/api/orders") + " (thường thiếu, có thể khác giữa các lần chạy)");
        System.out.println("  merge()        = " + good.get("/api/orders") + " → đúng: " + (good.get("/api/orders") == expected));
        System.out.println("  (HashMap thường còn tệ hơn: có thể mất dữ liệu cấu trúc – không dùng HashMap khi nhiều thread ghi)");

        System.out.println("\n=== 2. AtomicLong vs LongAdder dưới tranh chấp cao ===");
        AtomicLong atomic = new AtomicLong();
        LongAdder adder = new LongAdder();
        long t0 = System.nanoTime();
        runParallel(() -> { for (int i = 0; i < 1_000_000; i++) atomic.incrementAndGet(); });
        long atomicMs = (System.nanoTime() - t0) / 1_000_000;
        t0 = System.nanoTime();
        runParallel(() -> { for (int i = 0; i < 1_000_000; i++) adder.increment(); });
        long adderMs = (System.nanoTime() - t0) / 1_000_000;
        System.out.println("  AtomicLong = " + atomic.get() + " trong " + atomicMs + " ms");
        System.out.println("  LongAdder  = " + adder.sum() + " trong " + adderMs + " ms");
        System.out.println("  (thời gian có thể khác giữa các lần chạy; LongAdder hợp cho metrics, AtomicLong khi cần đọc chính xác liên tục)");

        System.out.println("\n=== 3. CountDownLatch: chờ 5 worker khởi động xong ===");
        CountDownLatch ready = new CountDownLatch(5);
        ExecutorService pool = Executors.newFixedThreadPool(5);
        for (int i = 1; i <= 5; i++) {
            int id = i;
            pool.execute(() -> {
                try {
                    sleep(50L * id);                    // nạp cache, mở kết nối...
                } finally {
                    ready.countDown();                  // LUÔN countDown trong finally
                }
            });
        }
        boolean allReady = ready.await(3, TimeUnit.SECONDS);   // không await() vô hạn
        System.out.println("  Cả 5 worker sẵn sàng: " + allReady + ", count còn lại = " + ready.getCount());
        pool.shutdown();

        System.out.println("\n=== 4. Semaphore(3): giới hạn 3 lời gọi đồng thời tới API đối tác ===");
        Semaphore partnerSlots = new Semaphore(3);
        AtomicInteger inFlight = new AtomicInteger();
        AtomicInteger maxInFlight = new AtomicInteger();
        AtomicInteger ok = new AtomicInteger();
        ExecutorService callers = Executors.newFixedThreadPool(10);
        CountDownLatch done = new CountDownLatch(10);
        for (int i = 0; i < 10; i++) {
            callers.execute(() -> {
                try {
                    if (!partnerSlots.tryAcquire(2, TimeUnit.SECONDS)) return;  // chờ có hạn
                    try {
                        int now = inFlight.incrementAndGet();
                        maxInFlight.accumulateAndGet(now, Math::max);
                        sleep(100);                                            // giả lập gọi HTTP
                        ok.incrementAndGet();
                    } finally {
                        inFlight.decrementAndGet();
                        partnerSlots.release();                               // luôn trả "vé"
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }
        done.await(5, TimeUnit.SECONDS);
        callers.shutdown();
        System.out.println("  Thành công: " + ok.get() + "/10, số lời gọi đồng thời tối đa = " + maxInFlight.get() + " (≤ 3)");

        System.out.println("\n=== 5. ReentrantReadWriteLock: đọc song song, ghi độc quyền ===");
        ReentrantReadWriteLock rw = new ReentrantReadWriteLock();
        Map<String, Boolean> flags = new HashMap<>();
        AtomicInteger readers = new AtomicInteger();
        AtomicInteger maxReaders = new AtomicInteger();
        rw.writeLock().lock();
        try { flags.put("new-checkout", true); } finally { rw.writeLock().unlock(); }
        Thread[] rs = new Thread[6];
        for (int i = 0; i < rs.length; i++) {
            rs[i] = new Thread(() -> {
                rw.readLock().lock();
                try {
                    maxReaders.accumulateAndGet(readers.incrementAndGet(), Math::max);
                    sleep(100);
                    flags.getOrDefault("new-checkout", false);
                } finally {
                    readers.decrementAndGet();
                    rw.readLock().unlock();
                }
            });
            rs[i].start();
        }
        for (Thread t : rs) t.join(3_000);
        System.out.println("  Số reader cùng giữ read lock tối đa = " + maxReaders.get() + " (> 1 → đọc song song; có thể khác giữa các lần chạy)");
        System.out.println("  Flag new-checkout = " + flags.get("new-checkout"));
    }
}
