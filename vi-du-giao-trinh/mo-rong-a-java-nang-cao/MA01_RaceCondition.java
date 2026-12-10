import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Bài A.1 – Race condition, synchronized, Atomic, volatile (Java Memory Model)
 *
 * Chạy:  java MA01_RaceCondition.java      (cần Java 21: ~/.jdks/corretto-21.0.5/bin/java MA01_RaceCondition.java)
 *
 * Quan sát:
 *  1. count++ không phải thao tác nguyên tử (atomic): gồm đọc → cộng → ghi. Hai thread ghi đè nhau
 *     nên bộ đếm "unsafe" thường NHỎ HƠN 400000, mỗi lần chạy một số khác (có thể khác giữa các lần chạy).
 *  2. synchronized và AtomicInteger (CAS – compare-and-swap) luôn cho đúng 400000.
 *  3. volatile đảm bảo khả năng nhìn thấy (visibility): worker thấy cờ running = false và dừng.
 *     volatile KHÔNG làm count++ thành nguyên tử – bộ đếm "volatile" vẫn sai.
 *  4. Vòng lặp CAS tự viết (compareAndSet) tìm giá trị lớn nhất mà không cần khóa (lock-free).
 *  5. Double-checked locking chỉ đúng khi field instance là volatile; nhiều thread cùng gọi vẫn ra 1 object.
 */
public class MA01_RaceCondition {

    static final int THREADS = 4;
    static final int LOOPS = 100_000;

    // LỖI: count++ gồm 3 bước, hai thread ghi đè kết quả của nhau
    static class UnsafeCounter {
        private int count;
        void increment() { count++; }
        int get() { return count; }
    }

    // LỖI KHÁC: volatile chỉ giải quyết visibility, KHÔNG giải quyết atomicity
    static class VolatileCounter {
        private volatile int count;
        void increment() { count++; }
        int get() { return count; }
    }

    // SỬA 1: synchronized – mỗi lúc chỉ 1 thread vào (mutual exclusion) + đảm bảo visibility
    static class SyncCounter {
        private int count;
        synchronized void increment() { count++; }
        synchronized int get() { return count; }
    }

    // SỬA 2: AtomicInteger – dùng CAS của CPU, không khóa
    static class AtomicCounter {
        private final AtomicInteger count = new AtomicInteger();
        void increment() { count.incrementAndGet(); }
        int get() { return count.get(); }
    }

    // volatile cho cờ dừng: ghi ở thread main, thread worker thấy ngay
    static class Worker implements Runnable {
        private volatile boolean running = true;   // bỏ volatile → worker có thể chạy mãi (JIT cache giá trị)
        volatile long loops;

        @Override
        public void run() {
            long n = 0;
            while (running) { n++; }
            loops = n;
        }
        void stop() { running = false; }
    }

    // Vòng lặp CAS: "nếu giá trị vẫn là X thì đổi thành Y", thua thì thử lại
    static class MaxTracker {
        private final AtomicLong max = new AtomicLong(Long.MIN_VALUE);
        final AtomicInteger retries = new AtomicInteger();

        void record(long value) {
            long current;
            do {
                current = max.get();
                if (value <= current) return;
                if (current != Long.MIN_VALUE) retries.incrementAndGet();
            } while (!max.compareAndSet(current, value));
            // Viết ngắn hơn: max.accumulateAndGet(value, Math::max);
        }
        long get() { return max.get(); }
    }

    // Double-checked locking (DCL): BẮT BUỘC volatile để tránh thấy object "nửa vời" do sắp xếp lại lệnh (reordering)
    static class ConfigHolder {
        private static volatile ConfigHolder instance;
        static final AtomicInteger created = new AtomicInteger();
        private final String url;

        private ConfigHolder() {
            created.incrementAndGet();
            this.url = "jdbc:postgresql://db/app";
        }

        static ConfigHolder get() {
            ConfigHolder local = instance;               // đọc volatile 1 lần
            if (local == null) {
                synchronized (ConfigHolder.class) {
                    local = instance;
                    if (local == null) {
                        instance = local = new ConfigHolder();
                    }
                }
            }
            return local;
        }
        String url() { return url; }
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("=== 1. Race condition: " + THREADS + " thread × " + LOOPS + " lần count++ ===");
        UnsafeCounter unsafe = new UnsafeCounter();
        VolatileCounter vol = new VolatileCounter();
        SyncCounter sync = new SyncCounter();
        AtomicCounter atomic = new AtomicCounter();
        Runnable task = () -> {
            for (int i = 0; i < LOOPS; i++) {
                unsafe.increment();
                vol.increment();
                sync.increment();
                atomic.increment();
            }
        };
        Thread[] ts = new Thread[THREADS];
        for (int i = 0; i < THREADS; i++) { ts[i] = new Thread(task, "t" + i); ts[i].start(); }
        for (Thread t : ts) t.join();   // join() tạo happens-before: main thấy mọi thay đổi của các thread
        int expected = THREADS * LOOPS;
        System.out.println("  Mong đợi          = " + expected);
        System.out.println("  unsafe (int)      = " + unsafe.get() + "  (thường < " + expected + ", có thể khác giữa các lần chạy)");
        System.out.println("  volatile int      = " + vol.get() + "  (vẫn sai: volatile KHÔNG làm count++ nguyên tử)");
        System.out.println("  synchronized      = " + sync.get() + "  → đúng: " + (sync.get() == expected));
        System.out.println("  AtomicInteger     = " + atomic.get() + "  → đúng: " + (atomic.get() == expected));

        System.out.println("\n=== 2. volatile cho visibility: cờ dừng thread ===");
        Worker w = new Worker();
        Thread wt = new Thread(w, "worker");
        wt.setDaemon(true);                 // nếu bỏ volatile mà worker chạy mãi, JVM vẫn thoát được
        wt.start();
        Thread.sleep(100);
        w.stop();
        wt.join(2_000);                     // chờ tối đa 2s, không bao giờ treo
        System.out.println("  Worker đã dừng: " + !wt.isAlive() + ", chạy " + w.loops + " vòng (có thể khác giữa các lần chạy)");

        System.out.println("\n=== 3. Vòng lặp CAS (lock-free) tìm max latency ===");
        MaxTracker m = new MaxTracker();
        Thread[] cas = new Thread[THREADS];
        for (int i = 0; i < THREADS; i++) {
            int offset = i;
            cas[i] = new Thread(() -> { for (long v = offset; v < 50_000; v += THREADS) m.record(v); });
            cas[i].start();
        }
        for (Thread t : cas) t.join();
        System.out.println("  max = " + m.get() + " (mong đợi 49999)");
        System.out.println("  Số lần CAS thua phải thử lại: " + m.retries.get() + " (có thể khác giữa các lần chạy)");

        System.out.println("\n=== 4. Double-checked locking với volatile ===");
        Thread[] getters = new Thread[8];
        for (int i = 0; i < getters.length; i++) { getters[i] = new Thread(ConfigHolder::get); getters[i].start(); }
        for (Thread t : getters) t.join();
        System.out.println("  8 thread cùng gọi get() → số object được tạo: " + ConfigHolder.created.get());
        System.out.println("  url = " + ConfigHolder.get().url());
        System.out.println("  (Cách gọn hơn trong thực tế: holder class idiom hoặc để Spring quản lý singleton bean)");
    }
}
