import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Bài 1.7 – HashMap hoạt động bên trong thế nào (HashMap Internals)
 *
 * Chạy:  java B07_HashMap.java
 *
 * Quan sát:
 *  1. Cách HashMap tính vị trí bucket: hash = h ^ (h >>> 16), index = hash & (n - 1).
 *  2. Va chạm băm (hash collision): "Aa" và "BB" có CÙNG hashCode → rơi vào cùng bucket,
 *     HashMap phân biệt chúng bằng equals().
 *  3. Resize: khi số phần tử > capacity × 0.75 (load factor), mảng gấp đôi.
 *  4. hashCode tệ (mọi key trả cùng một số) → mọi key dồn vào 1 bucket → chậm hẳn.
 *  5. Các method tiện dụng: merge, computeIfAbsent, getOrDefault.
 */
public class B07_HashMap {

    // Mô phỏng đúng công thức trong java.util.HashMap
    static int spread(int h) { return h ^ (h >>> 16); }
    static int bucketIndex(Object key, int capacity) { return spread(key.hashCode()) & (capacity - 1); }

    // Key có hashCode tệ: mọi object trả về 42
    record BadKey(int id) {
        @Override
        public int hashCode() { return 42; }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Tính bucket cho từng key (capacity mặc định = 16) ===");
        for (String key : List.of("java", "spring", "boot", "Aa", "BB")) {
            System.out.printf("  %-7s hashCode=%-11d → bucket %d%n", key, key.hashCode(), bucketIndex(key, 16));
        }

        System.out.println("\n=== 2. Va chạm: \"Aa\" và \"BB\" cùng hashCode ===");
        System.out.println("  \"Aa\".hashCode() = " + "Aa".hashCode() + ", \"BB\".hashCode() = " + "BB".hashCode());
        Map<String, Integer> map = new HashMap<>();
        map.put("Aa", 1);
        map.put("BB", 2);
        System.out.println("  map.get(\"Aa\") = " + map.get("Aa") + ", map.get(\"BB\") = " + map.get("BB")
                + "   ← cùng bucket nhưng equals() phân biệt được");

        System.out.println("\n=== 3. Ngưỡng resize theo load factor 0.75 ===");
        int capacity = 16;
        for (int i = 0; i < 4; i++) {
            int threshold = (int) (capacity * 0.75);
            System.out.printf("  capacity %-4d → resize khi có hơn %d phần tử%n", capacity, threshold);
            capacity *= 2;
        }
        System.out.println("  Biết trước ~1000 phần tử → new HashMap<>(1000 * 4 / 3 + 1) để tránh resize nhiều lần");

        System.out.println("\n=== 4. hashCode tệ làm HashMap chậm ===");
        int n = 10_000;
        System.out.println("  Key tốt (Integer): " + timePutGet(n, false) + " ms");
        System.out.println("  Key tệ (hashCode luôn = 42): " + timePutGet(n, true) + " ms   ← dồn hết vào 1 bucket");

        System.out.println("\n=== 5. Method tiện dụng ===");
        Map<String, Integer> count = new HashMap<>();
        for (String w : "java spring java boot java".split(" ")) {
            count.merge(w, 1, Integer::sum);           // chưa có → 1, có rồi → cộng 1
        }
        System.out.println("  merge đếm từ         : " + count);

        Map<String, List<String>> byLetter = new HashMap<>();
        for (String w : List.of("an", "anh", "bình", "bảo")) {
            byLetter.computeIfAbsent(w.substring(0, 1), k -> new java.util.ArrayList<>()).add(w);
        }
        System.out.println("  computeIfAbsent nhóm : " + byLetter);
        System.out.println("  getOrDefault(\"go\", 0): " + count.getOrDefault("go", 0));
    }

    private static long timePutGet(int n, boolean bad) {
        long start = System.nanoTime();
        Map<Object, Integer> m = new HashMap<>();
        for (int i = 0; i < n; i++) m.put(bad ? new BadKey(i) : Integer.valueOf(i), i);
        for (int i = 0; i < n; i++) m.get(bad ? new BadKey(i) : Integer.valueOf(i));
        return (System.nanoTime() - start) / 1_000_000;
    }
}
