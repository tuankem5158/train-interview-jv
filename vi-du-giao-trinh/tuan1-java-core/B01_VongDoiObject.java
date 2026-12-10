import java.lang.ref.WeakReference;

/**
 * Bài 1.1 – Vòng đời object (Object Lifecycle) và thứ tự khởi tạo (initialization order)
 *
 * Chạy:  java B01_VongDoiObject.java
 *
 * Quan sát:
 *  1. Static block của class cha rồi class con chạy ĐÚNG 1 LẦN, khi class được nạp (class loading).
 *  2. Mỗi lần new: instance initializer + constructor của CHA chạy trước, rồi mới tới CON.
 *  3. Khi không còn tham chiếu (reference) nào, object đủ điều kiện bị thu gom rác (Garbage Collection).
 *     System.gc() chỉ là "gợi ý", JVM có thể không thu hồi ngay – vì vậy kết quả có thể khác giữa các lần chạy.
 */
public class B01_VongDoiObject {

    static class Parent {
        static { System.out.println("  [1] static block của Parent (chỉ 1 lần)"); }
        { System.out.println("  [3] instance initializer của Parent"); }
        Parent() { System.out.println("  [4] constructor Parent"); }
    }

    static class Child extends Parent {
        static { System.out.println("  [2] static block của Child (chỉ 1 lần)"); }
        private String name = initName();          // field được gán trước constructor body
        { System.out.println("  [6] instance initializer của Child"); }

        Child() {
            // super() được gọi ngầm ở dòng đầu tiên → Parent chạy trước
            System.out.println("  [7] constructor Child, name = " + name);
        }

        private String initName() {
            System.out.println("  [5] khởi tạo field name của Child");
            return "con";
        }
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("=== 1. Thứ tự khởi tạo khi new Child() lần đầu ===");
        new Child();

        System.out.println("\n=== 2. new Child() lần hai: static block KHÔNG chạy lại ===");
        new Child();

        System.out.println("\n=== 3. Stack và Heap ===");
        // 'box' là biến cục bộ (local variable) nằm trên Stack, giữ tham chiếu tới object trên Heap
        StringBuilder box = new StringBuilder("dữ liệu");
        StringBuilder sameBox = box;                 // 2 tham chiếu, 1 object
        sameBox.append(" đã sửa");
        System.out.println("  box = " + box + "  (sửa qua sameBox nhưng box cũng thấy → cùng 1 object)");

        System.out.println("\n=== 4. Object trở thành rác (garbage) và bị GC thu hồi ===");
        Object data = new byte[10_000_000];          // ~10 MB trên Heap
        // WeakReference không giữ object sống; dùng để "nhìn" xem GC đã thu hồi chưa
        WeakReference<Object> watcher = new WeakReference<>(data);
        System.out.println("  Còn tham chiếu mạnh → watcher.get() != null: " + (watcher.get() != null));

        data = null;                                  // cắt tham chiếu mạnh cuối cùng
        System.gc();                                  // gợi ý JVM chạy GC
        Thread.sleep(200);
        System.out.println("  Sau data = null và System.gc() → đã bị thu hồi: " + (watcher.get() == null));
        System.out.println("  (Nếu in false: JVM chưa chạy GC, thử lại – GC do JVM tự quyết định thời điểm)");
    }
}
