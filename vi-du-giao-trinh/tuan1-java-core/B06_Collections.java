import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

/**
 * Bài 1.6 – Chọn List, Set hay Map (Choosing a Collection)
 *
 * Chạy:  java B06_Collections.java
 *
 * Quan sát:
 *  1. Thứ tự duyệt: HashSet không đảm bảo, LinkedHashSet giữ thứ tự thêm, TreeSet tự sắp xếp.
 *  2. Tương tự với HashMap / LinkedHashMap / TreeMap.
 *  3. ArrayList truy cập theo index nhanh hơn LinkedList rất nhiều.
 *  4. Xoá phần tử khi đang duyệt bằng for-each → ConcurrentModificationException; dùng removeIf.
 *  5. ArrayDeque làm stack/queue thay cho Stack và LinkedList.
 */
public class B06_Collections {

    public static void main(String[] args) {
        List<String> input = List.of("chuối", "táo", "cam", "táo", "dứa");

        System.out.println("=== 1. List vs các loại Set (input có 'táo' trùng) ===");
        System.out.println("  List          : " + new ArrayList<>(input) + "   ← giữ trùng, giữ thứ tự");
        Set<String> hash = new HashSet<>(input);
        System.out.println("  HashSet       : " + hash + "   ← bỏ trùng, thứ tự theo hash");
        System.out.println("  LinkedHashSet : " + new LinkedHashSet<>(input) + "   ← bỏ trùng, giữ thứ tự thêm");
        System.out.println("  TreeSet       : " + new TreeSet<>(input) + "   ← bỏ trùng, tự sắp xếp");

        System.out.println("\n=== 2. Các loại Map ===");
        Map<String, Integer> hm = new HashMap<>();
        Map<String, Integer> lhm = new LinkedHashMap<>();
        Map<String, Integer> tm = new TreeMap<>();
        for (String k : List.of("zeta", "alpha", "mike")) {
            hm.put(k, k.length());
            lhm.put(k, k.length());
            tm.put(k, k.length());
        }
        System.out.println("  HashMap       : " + hm);
        System.out.println("  LinkedHashMap : " + lhm);
        System.out.println("  TreeMap       : " + tm);
        TreeMap<Integer, String> grades = new TreeMap<>(Map.of(50, "D", 65, "C", 80, "B", 90, "A"));
        System.out.println("  TreeMap tra theo khoảng: điểm 72 → hạng " + grades.floorEntry(72).getValue());

        System.out.println("\n=== 3. ArrayList vs LinkedList khi get(index) ===");
        List<Integer> arrayList = new ArrayList<>();
        List<Integer> linkedList = new LinkedList<>();
        for (int i = 0; i < 50_000; i++) {
            arrayList.add(i);
            linkedList.add(i);
        }
        System.out.println("  ArrayList  get theo index: " + timeGets(arrayList) + " ms   (O(1) mỗi lần)");
        System.out.println("  LinkedList get theo index: " + timeGets(linkedList) + " ms   (O(n) mỗi lần)");

        System.out.println("\n=== 4. Xoá khi đang duyệt ===");
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        try {
            for (Integer n : nums) {
                if (n % 2 == 0) nums.remove(n);
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("  for-each + remove → ConcurrentModificationException");
        }
        List<Integer> nums2 = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
        nums2.removeIf(n -> n % 2 == 0);
        System.out.println("  removeIf(n -> n % 2 == 0) → " + nums2);

        System.out.println("\n=== 5. ArrayDeque làm stack và queue ===");
        Deque<String> stack = new ArrayDeque<>();
        stack.push("A");
        stack.push("B");
        System.out.println("  stack.pop() = " + stack.pop() + "   (LIFO)");
        Deque<String> queue = new ArrayDeque<>();
        queue.offer("A");
        queue.offer("B");
        System.out.println("  queue.poll() = " + queue.poll() + "  (FIFO)");

        System.out.println("\n=== 6. List.of là bất biến ===");
        try {
            input.add("xoài");
        } catch (UnsupportedOperationException e) {
            System.out.println("  List.of(...).add() → UnsupportedOperationException; muốn sửa thì new ArrayList<>(...)");
        }
    }

    private static long timeGets(List<Integer> list) {
        long start = System.nanoTime();
        long sum = 0;
        for (int i = 0; i < list.size(); i += 5) sum += list.get(i);
        if (sum < 0) System.out.println(sum);          // tránh JVM bỏ qua vòng lặp
        return (System.nanoTime() - start) / 1_000_000;
    }
}
