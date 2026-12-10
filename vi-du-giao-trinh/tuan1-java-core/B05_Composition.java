import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Bài 1.5 – Kết hợp so với kế thừa (Composition vs Inheritance)
 *
 * Chạy:  java B05_Composition.java
 *
 * Quan sát:
 *  1. BadStack kế thừa ArrayList → lộ ra add(index, ...) cho phép chèn vào GIỮA stack, phá luật LIFO.
 *  2. CountingSet kế thừa HashSet đếm SAI vì addAll() của HashSet gọi lại add() bên trong
 *     (ví dụ kinh điển trong sách Effective Java): class con phụ thuộc chi tiết bên trong của class cha.
 *  3. Bản composition (has-a) của cả hai đều đúng và chỉ lộ ra đúng những gì cần.
 */
public class B05_Composition {

    // 1a. Kế thừa sai: Stack KHÔNG phải là một ArrayList
    static class BadStack<T> extends ArrayList<T> {
        void push(T t) { add(t); }
        T pop() { return remove(size() - 1); }
    }

    // 1b. Composition: Stack CÓ MỘT list bên trong, chỉ lộ push/pop/size
    static class GoodStack<T> {
        private final List<T> items = new ArrayList<>();
        void push(T t) { items.add(t); }
        T pop() { return items.remove(items.size() - 1); }
        int size() { return items.size(); }
    }

    // 2a. Kế thừa: đếm số phần tử đã từng được thêm vào
    static class CountingSetInherit<E> extends HashSet<E> {
        int addCount = 0;

        @Override
        public boolean add(E e) {
            addCount++;
            return super.add(e);
        }

        @Override
        public boolean addAll(Collection<? extends E> c) {
            addCount += c.size();
            return super.addAll(c);   // ← bên trong HashSet.addAll lại gọi add() → đếm 2 lần
        }
    }

    // 2b. Composition + chuyển tiếp (forwarding): không phụ thuộc chi tiết bên trong HashSet
    static class CountingSet<E> {
        private final Set<E> inner = new HashSet<>();
        int addCount = 0;

        boolean add(E e) {
            addCount++;
            return inner.add(e);
        }

        boolean addAll(Collection<? extends E> c) {
            addCount += c.size();
            return inner.addAll(c);   // inner là HashSet riêng, không gọi ngược về add() của class này
        }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Stack bằng kế thừa: phá luật LIFO ===");
        BadStack<String> bad = new BadStack<>();
        bad.push("A");
        bad.push("B");
        bad.add(0, "CHÈN-GIỮA");                   // được phép vì kế thừa ArrayList!
        System.out.println("  BadStack = " + bad + "   ← ai cũng chèn vào giữa được");

        GoodStack<String> good = new GoodStack<>();
        good.push("A");
        good.push("B");
        // good.add(0, "X");   ← không biên dịch được: GoodStack không có method add
        System.out.println("  GoodStack pop = " + good.pop() + ", size còn " + good.size());

        System.out.println("\n=== 2. Đếm số lần thêm: kế thừa đếm sai ===");
        CountingSetInherit<String> s1 = new CountingSetInherit<>();
        s1.addAll(List.of("a", "b", "c"));
        System.out.println("  Kế thừa:     addCount = " + s1.addCount + "   ← mong đợi 3");

        CountingSet<String> s2 = new CountingSet<>();
        s2.addAll(List.of("a", "b", "c"));
        System.out.println("  Composition: addCount = " + s2.addCount);

        System.out.println("\nBài học: dùng kế thừa khi thật sự là 'is-a' và class cha được thiết kế để kế thừa;");
        System.out.println("còn lại ưu tiên composition. Spring cũng vậy: Service CÓ Repository (inject qua constructor).");
    }
}
