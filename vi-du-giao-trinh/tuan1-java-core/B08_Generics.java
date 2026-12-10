import java.util.ArrayList;
import java.util.List;

/**
 * Bài 1.8 – Kiểu tổng quát (Generics)
 *
 * Chạy:  java B08_Generics.java
 *
 * Quan sát:
 *  1. Không có generics: phải ép kiểu (cast), sai kiểu chỉ lộ ra lúc chạy (ClassCastException).
 *  2. Có generics: trình biên dịch kiểm tra kiểu giúp bạn.
 *  3. Generic method có giới hạn kiểu (bounded type) <T extends Comparable<T>>.
 *  4. Wildcard và quy tắc PECS (Producer Extends, Consumer Super).
 *  5. Xoá kiểu (type erasure): lúc chạy List<String> và List<Integer> là cùng một class.
 */
public class B08_Generics {

    // 2. Class generic
    static class Box<T> {
        private T value;
        void set(T value) { this.value = value; }
        T get() { return value; }
    }

    // 2b. Hai tham số kiểu
    record Pair<K, V>(K key, V value) {}

    // 3. Generic method với giới hạn kiểu: T phải so sánh được
    static <T extends Comparable<T>> T max(List<T> list) {
        T best = list.get(0);
        for (T t : list) {
            if (t.compareTo(best) > 0) best = t;
        }
        return best;
    }

    // 4a. Producer extends: chỉ ĐỌC ra từ list → nhận được List<Integer>, List<Double>...
    static double sum(List<? extends Number> numbers) {
        double total = 0;
        for (Number n : numbers) total += n.doubleValue();
        // numbers.add(1);   ← lỗi biên dịch: không biết list thật là List<Integer> hay List<Double>
        return total;
    }

    // 4b. Consumer super: chỉ GHI vào list → nhận được List<Integer>, List<Number>, List<Object>
    static void fillNumbers(List<? super Integer> target, int count) {
        for (int i = 1; i <= count; i++) target.add(i);
    }

    // 4c. Kết hợp cả hai, giống chữ ký Collections.copy
    static <T> void copy(List<? super T> dest, List<? extends T> src) {
        dest.addAll(src);
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    public static void main(String[] args) {
        System.out.println("=== 1. Không có generics (raw type) ===");
        List raw = new ArrayList();
        raw.add("chuỗi");
        raw.add(123);                                  // biên dịch vẫn cho
        try {
            for (Object o : raw) {
                String s = (String) o;                 // phải ép kiểu
                System.out.println("  đọc được: " + s);
            }
        } catch (ClassCastException e) {
            System.out.println("  ClassCastException lúc CHẠY: Integer không ép sang String được");
        }

        System.out.println("\n=== 2. Có generics ===");
        Box<String> box = new Box<>();
        box.set("Xin chào");
        // box.set(123);   ← lỗi BIÊN DỊCH, phát hiện sớm
        String value = box.get();                      // không cần ép kiểu
        System.out.println("  box.get() = " + value);
        Pair<String, Integer> p = new Pair<>("tuổi", 30);
        System.out.println("  Pair = " + p);

        System.out.println("\n=== 3. Generic method có giới hạn kiểu ===");
        System.out.println("  max([3, 9, 4])          = " + max(List.of(3, 9, 4)));
        System.out.println("  max([\"an\",\"bình\",\"chi\"]) = " + max(List.of("an", "bình", "chi")));

        System.out.println("\n=== 4. PECS ===");
        System.out.println("  sum(List<Integer>) = " + sum(List.of(1, 2, 3)));
        System.out.println("  sum(List<Double>)  = " + sum(List.of(1.5, 2.5)));
        List<Number> numbers = new ArrayList<>();
        fillNumbers(numbers, 3);
        List<Object> objects = new ArrayList<>();
        fillNumbers(objects, 2);
        System.out.println("  fillNumbers vào List<Number> = " + numbers + ", vào List<Object> = " + objects);
        List<Object> dest = new ArrayList<>(List.of("cũ"));
        copy(dest, List.of(10, 20));
        System.out.println("  copy(List<Object>, List<Integer>) = " + dest);

        System.out.println("\n=== 5. Xoá kiểu (type erasure) ===");
        List<String> strings = new ArrayList<>();
        List<Integer> ints = new ArrayList<>();
        System.out.println("  strings.getClass() == ints.getClass() → " + (strings.getClass() == ints.getClass()));
        System.out.println("  Vì vậy không viết được: new T(), T.class, obj instanceof List<String>");
        System.out.println("  Spring Data dùng generics: interface UserRepository extends JpaRepository<User, Long>");
    }
}
