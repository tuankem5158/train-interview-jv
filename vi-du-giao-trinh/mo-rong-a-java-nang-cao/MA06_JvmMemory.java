import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryPoolMXBean;
import java.lang.management.MemoryUsage;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.*;

/**
 * Bài A.6 – Các vùng nhớ JVM (JVM Memory Areas), rò rỉ bộ nhớ (memory leak) và ThreadLocal
 *
 * Chạy:  java MA06_JvmMemory.java      (cần Java 21: ~/.jdks/corretto-21.0.5/bin/java MA06_JvmMemory.java)
 *        Thử giới hạn heap:  ~/.jdks/corretto-21.0.5/bin/java -Xmx128m MA06_JvmMemory.java
 *
 * Quan sát:
 *  1. MemoryMXBean chia bộ nhớ thành Heap (object) và Non-heap (Metaspace chứa class, Code Cache chứa code JIT).
 *     Danh sách memory pool cho thấy Eden / Survivor / Old Gen (tên phụ thuộc GC đang dùng). Số MB có thể khác giữa các lần chạy.
 *  2. Giữ tham chiếu tới 40 MB → heap used tăng khoảng 40 MB; bỏ tham chiếu + GC → giảm lại.
 *  3. Mỗi thread có Stack riêng: đệ quy không điểm dừng → StackOverflowError (bắt được, chương trình chạy tiếp).
 *  4. ThreadLocal trong thread pool KHÔNG remove(): request sau trên cùng thread thấy user của request TRƯỚC
 *     (lỗi bảo mật) và mảng 1 MB bị giữ mãi trên mỗi thread (rò rỉ). Có remove() trong finally → thấy null.
 *  5. Cache static không giới hạn, key luôn mới → chỉ tăng (nguồn OOM kinh điển). Cache LRU có giới hạn đứng ở 1000.
 *  Chương trình KHÔNG cố tình gây OutOfMemoryError – mọi phần đều có giới hạn.
 */
public class MA06_JvmMemory {

    static final long MB = 1024 * 1024;

    record UserContext(long userId, byte[] permissionsCache) {}

    static class RequestContext {
        private static final ThreadLocal<UserContext> CURRENT = new ThreadLocal<>();
        static void set(UserContext ctx) { CURRENT.set(ctx); }
        static UserContext get()         { return CURRENT.get(); }
        static void clear()              { CURRENT.remove(); }
    }

    static long heapUsedMb() {
        return ManagementFactory.getMemoryMXBean().getHeapMemoryUsage().getUsed() / MB;
    }

    static void gcAndWait() throws InterruptedException {
        System.gc();                                 // chỉ là gợi ý
        Thread.sleep(100);
    }

    static int depth = 0;
    static void recurse() { depth++; recurse(); }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. Heap, Non-heap và các memory pool ===");
        MemoryMXBean mem = ManagementFactory.getMemoryMXBean();
        MemoryUsage heap = mem.getHeapMemoryUsage();
        MemoryUsage nonHeap = mem.getNonHeapMemoryUsage();
        System.out.printf("  Heap    : used=%d MB, committed=%d MB, max=%d MB (max ≈ 1/4 RAM nếu không đặt -Xmx)%n",
                heap.getUsed() / MB, heap.getCommitted() / MB, heap.getMax() / MB);
        System.out.printf("  Non-heap: used=%d MB (Metaspace + Code Cache...)%n", nonHeap.getUsed() / MB);
        for (MemoryPoolMXBean pool : ManagementFactory.getMemoryPoolMXBeans()) {
            System.out.printf("   - %-32s %-8s used=%d MB%n", pool.getName(), pool.getType(), pool.getUsage().getUsed() / MB);
        }
        System.out.println("  (Số MB có thể khác giữa các lần chạy)");

        System.out.println("\n=== 2. Giữ rồi thả 40 MB trên Heap ===");
        gcAndWait();
        long before = heapUsedMb();
        List<byte[]> retained = new ArrayList<>();
        for (int i = 0; i < 40; i++) retained.add(new byte[(int) MB]);   // 40 × 1 MB, còn tham chiếu mạnh
        gcAndWait();
        long holding = heapUsedMb();
        retained = null;                                               // cắt tham chiếu
        gcAndWait();
        long after = heapUsedMb();
        System.out.println("  Trước: " + before + " MB → đang giữ: " + holding + " MB → sau khi thả + GC: " + after + " MB");
        System.out.println("  Tăng khi giữ ≈ 40 MB: " + (holding - before >= 35) + " (con số cụ thể có thể khác giữa các lần chạy)");

        System.out.println("\n=== 3. Stack: mỗi thread một stack, đệ quy vô hạn → StackOverflowError ===");
        try {
            recurse();
        } catch (StackOverflowError e) {
            System.out.println("  Bắt được StackOverflowError sau khoảng " + depth + " tầng gọi (phụ thuộc -Xss, có thể khác giữa các lần chạy)");
        }

        System.out.println("\n=== 4. ThreadLocal trong thread pool: quên remove() ===");
        ExecutorService pool = Executors.newFixedThreadPool(1, r -> new Thread(r, "http-nio-1")); // 1 thread để thấy rõ tái sử dụng
        // Request 1 (user 42) đặt context nhưng KHÔNG dọn
        pool.submit(() -> RequestContext.set(new UserContext(42, new byte[(int) MB]))).get();
        // Request 2 (khách chưa đăng nhập) chạy trên CÙNG thread, đọc context
        UserContext leaked = pool.submit(RequestContext::get).get();
        System.out.println("  Request 2 (chưa đăng nhập) thấy userId = " + (leaked == null ? null : leaked.userId())
                + " ← của request TRƯỚC! Kèm mảng " + (leaked == null ? 0 : leaked.permissionsCache().length / MB) + " MB bị giữ mãi");
        pool.submit(RequestContext::clear).get();

        // SỬA: luôn remove() trong finally
        pool.submit(() -> {
            RequestContext.set(new UserContext(42, new byte[(int) MB]));
            try {
                /* xử lý request */
            } finally {
                RequestContext.clear();
            }
        }).get();
        UserContext clean = pool.submit(RequestContext::get).get();
        System.out.println("  Có remove() trong finally → request sau thấy: " + clean);
        pool.shutdown();

        System.out.println("\n=== 5. Cache không giới hạn vs cache LRU có giới hạn ===");
        Map<String, Double> unbounded = new ConcurrentHashMap<>();
        Map<String, Double> lru = new LinkedHashMap<>(256, 0.75f, true) {     // accessOrder = true
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, Double> eldest) {
                return size() > 1_000;                                       // vượt 1000 → bỏ phần tử ít dùng nhất
            }
        };
        for (int i = 0; i < 20_000; i++) {
            unbounded.computeIfAbsent("USD:" + i, k -> 25_400.0);           // LỖI: key gồm "thời gian" → luôn mới
            lru.computeIfAbsent("C" + (i % 2_000), k -> 25_400.0);
        }
        System.out.println("  Cache không giới hạn: " + unbounded.size() + " phần tử (chạy lâu → Old Gen đầy dần → OOM)");
        System.out.println("  Cache LRU           : " + lru.size() + " phần tử (không tăng mãi; thực tế dùng Caffeine maximumSize + expireAfterWrite)");
        System.out.println("\n  Khi gặp OOM thật: -XX:+HeapDumpOnOutOfMemoryError rồi mở file .hprof bằng Eclipse MAT.");
    }
}
