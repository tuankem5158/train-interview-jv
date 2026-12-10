import java.lang.management.GarbageCollectorMXBean;
import java.lang.management.ManagementFactory;
import java.lang.management.MemoryPoolMXBean;
import java.lang.ref.SoftReference;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;

/**
 * Bài A.7 – Thu gom rác (Garbage Collection): quan sát GC bằng GarbageCollectorMXBean
 *
 * Chạy:  java MA07_GarbageCollection.java      (cần Java 21: ~/.jdks/corretto-21.0.5/bin/java MA07_GarbageCollection.java)
 *        Xem log GC:  ~/.jdks/corretto-21.0.5/bin/java -Xlog:gc MA07_GarbageCollection.java
 *        Đổi GC:      ~/.jdks/corretto-21.0.5/bin/java -XX:+UseZGC -XX:+ZGenerational MA07_GarbageCollection.java
 *
 * Quan sát:
 *  1. Danh sách GC đang dùng (mặc định Java 21 trên máy server là G1: "G1 Young Generation", "G1 Old Generation"...).
 *  2. Tạo ~2 GB object sống ngắn (short-lived) – phần lớn object "chết trẻ" (weak generational hypothesis):
 *     số lần Young GC tăng nhiều, tổng thời gian GC chỉ vài chục ms. Con số có thể khác giữa các lần chạy.
 *  3. Object sống lâu (giữ trong List) sống sót qua nhiều lần GC và được chuyển lên Old Gen (promotion).
 *  4. WeakReference bị thu hồi ngay ở lần GC kế tiếp; WeakHashMap tự xoá entry khi key không còn tham chiếu mạnh.
 *     SoftReference chỉ bị thu hồi khi JVM sắp thiếu bộ nhớ → ở đây vẫn còn.
 */
public class MA07_GarbageCollection {

    static final long MB = 1024 * 1024;

    record GcSnapshot(long count, long timeMs) {}

    static Map<String, GcSnapshot> snapshot() {
        Map<String, GcSnapshot> m = new LinkedHashMap<>();
        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans()) {
            m.put(gc.getName(), new GcSnapshot(gc.getCollectionCount(), gc.getCollectionTime()));
        }
        return m;
    }

    static void printDiff(Map<String, GcSnapshot> before, Map<String, GcSnapshot> after) {
        after.forEach((name, a) -> {
            GcSnapshot b = before.get(name);
            System.out.printf("   - %-28s +%d lần, +%d ms%n", name, a.count() - b.count(), a.timeMs() - b.timeMs());
        });
    }

    static long oldGenUsedMb() {
        for (MemoryPoolMXBean p : ManagementFactory.getMemoryPoolMXBeans()) {
            String n = p.getName();
            if (n.contains("Old Gen") || n.contains("Tenured")) return p.getUsage().getUsed() / MB;
        }
        return -1;
    }

    static volatile Object sink;   // tránh JIT bỏ qua việc cấp phát (dead-code elimination)

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. GC đang dùng ===");
        for (GarbageCollectorMXBean gc : ManagementFactory.getGarbageCollectorMXBeans()) {
            System.out.println("  " + gc.getName() + " – quản lý: " + String.join(", ", gc.getMemoryPoolNames()));
        }
        System.out.println("  Java version: " + Runtime.version().feature()
                + ", max heap: " + Runtime.getRuntime().maxMemory() / MB + " MB (có thể khác giữa các máy)");

        System.out.println("\n=== 2. ~2 GB object sống ngắn → nhiều Young GC, mỗi lần rất nhanh ===");
        Map<String, GcSnapshot> before = snapshot();
        long start = System.nanoTime();
        for (int i = 0; i < 32_768; i++) {
            sink = new byte[64 * 1024];            // 64 KB, dùng xong bỏ ngay → rác ở Eden
        }
        long ms = (System.nanoTime() - start) / 1_000_000;
        Map<String, GcSnapshot> after = snapshot();
        System.out.println("  Cấp phát 2048 MB trong " + ms + " ms. Thay đổi bộ đếm GC (có thể khác giữa các lần chạy):");
        printDiff(before, after);
        System.out.println("  → Young GC chỉ chép object CÒN SỐNG, nên rác nhiều mà vẫn nhanh.");

        System.out.println("\n=== 3. Object sống lâu được đẩy lên Old Gen (promotion) ===");
        long oldBefore = oldGenUsedMb();
        List<byte[]> cache = new ArrayList<>();
        for (int i = 0; i < 30; i++) cache.add(new byte[(int) MB]);      // giữ 30 MB
        for (int round = 0; round < 3; round++) {                         // vài lần GC để object "già" đi
            System.gc();
            Thread.sleep(50);
        }
        long oldAfter = oldGenUsedMb();
        System.out.println("  Old Gen used: " + oldBefore + " MB → " + oldAfter + " MB khi giữ " + cache.size()
                + " MB qua nhiều lần GC (có thể khác giữa các lần chạy; -1 = GC không có pool Old Gen, ví dụ ZGC)");
        System.out.println("  Cache sống lâu không giới hạn = Old Gen tăng mãi = Full GC dài / OOM.");
        cache = null;

        System.out.println("\n=== 4. WeakReference, SoftReference, WeakHashMap ===");
        Object strong = new byte[(int) MB];
        WeakReference<Object> weak = new WeakReference<>(new byte[(int) MB]);   // không có tham chiếu mạnh
        SoftReference<Object> soft = new SoftReference<>(new byte[(int) MB]);
        WeakHashMap<Object, String> meta = new WeakHashMap<>();
        Object sessionKey = new Object();
        meta.put(sessionKey, "metadata của session");
        System.out.println("  Trước GC: weak còn = " + (weak.get() != null) + ", soft còn = " + (soft.get() != null)
                + ", WeakHashMap size = " + meta.size());
        sessionKey = null;                                // key hết tham chiếu mạnh
        System.gc();
        Thread.sleep(100);
        System.out.println("  Sau GC : weak còn = " + (weak.get() != null) + ", soft còn = " + (soft.get() != null)
                + ", WeakHashMap size = " + meta.size() + ", strong vẫn còn = " + (strong != null));
        System.out.println("  (System.gc() chỉ là gợi ý – nếu weak vẫn còn, chạy lại; thường in 'weak còn = false')");
        System.out.println("\n  Chọn GC: G1 (mặc định, cân bằng), ZGC (pause < 1 ms, heap lớn), Parallel (batch, ưu tiên throughput).");
    }
}
