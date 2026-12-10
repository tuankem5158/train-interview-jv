import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Bài 1.4 – Lớp bất biến (Immutable class) và copy phòng thủ (defensive copy)
 *
 * Chạy:  java B04_Immutable.java
 *
 * Công thức: class final + field private final + không setter + copy phòng thủ với field mutable.
 * Quan sát:
 *  1. Class "trông như" immutable nhưng giữ tham chiếu List bên ngoài → bị sửa từ ngoài.
 *  2. Có List.copyOf → không ai sửa được.
 *  3. Money: thao tác "thay đổi" trả về OBJECT MỚI, object cũ giữ nguyên (giống String).
 *  4. record: cách viết immutable ngắn nhất (Java 16+).
 */
public class B04_Immutable {

    // 1. SAI: field final nhưng List vẫn bị sửa từ bên ngoài
    static final class LeakyOrder {
        private final List<String> items;
        LeakyOrder(List<String> items) { this.items = items; }     // giữ nguyên tham chiếu
        List<String> getItems() { return items; }                    // trả ra chính list bên trong
    }

    // 2. ĐÚNG: copy phòng thủ khi nhận vào và list trả ra không sửa được
    static final class Order {
        private final String id;
        private final List<String> items;

        Order(String id, List<String> items) {
            this.id = id;
            this.items = List.copyOf(items);   // copy + bất biến (unmodifiable)
        }

        String getId() { return id; }
        List<String> getItems() { return items; }
    }

    // 3. Money immutable: không có setter, "thay đổi" = tạo object mới
    static final class Money {
        private final BigDecimal amount;
        private final String currency;

        Money(BigDecimal amount, String currency) {
            if (amount.signum() < 0) throw new IllegalArgumentException("Số tiền âm");
            this.amount = amount;
            this.currency = currency;
        }

        Money add(Money other) {
            if (!currency.equals(other.currency)) throw new IllegalArgumentException("Khác loại tiền");
            return new Money(amount.add(other.amount), currency);   // object MỚI
        }

        @Override
        public String toString() { return amount + " " + currency; }
    }

    // 4. record: tự sinh constructor, getter (x(), y()), equals, hashCode, toString; field là final
    record Point(int x, int y) {
        Point {                                   // compact constructor: chỗ để kiểm tra dữ liệu
            if (x < 0 || y < 0) throw new IllegalArgumentException("Toạ độ âm");
        }

        Point moveRight(int d) { return new Point(x + d, y); }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Class 'giả' immutable bị sửa từ bên ngoài ===");
        List<String> source = new ArrayList<>(List.of("Bàn phím"));
        LeakyOrder leaky = new LeakyOrder(source);
        source.add("Chuột");                       // sửa list gốc
        leaky.getItems().add("Màn hình");          // sửa qua getter
        System.out.println("  leaky.items = " + leaky.getItems() + "   ← bị thay đổi dù field là final");

        System.out.println("\n=== 2. Có copy phòng thủ ===");
        List<String> source2 = new ArrayList<>(List.of("Bàn phím"));
        Order order = new Order("O1", source2);
        source2.add("Chuột");
        System.out.println("  order.items = " + order.getItems() + "   ← không bị ảnh hưởng");
        try {
            order.getItems().add("Màn hình");
        } catch (UnsupportedOperationException e) {
            System.out.println("  Sửa qua getter → UnsupportedOperationException");
        }

        System.out.println("\n=== 3. Money: thao tác trả về object mới ===");
        Money a = new Money(new BigDecimal("100"), "VND");
        Money b = a.add(new Money(new BigDecimal("50"), "VND"));
        System.out.println("  a = " + a + " (giữ nguyên), b = " + b + " (object mới)");

        String s = "java";
        s.toUpperCase();                           // KHÔNG đổi s, vì String immutable
        System.out.println("  String cũng vậy: s.toUpperCase() không đổi s → s = " + s);

        System.out.println("\n=== 4. record ===");
        Point p = new Point(1, 2);
        Point q = p.moveRight(5);
        System.out.println("  p = " + p + ", q = " + q);
        System.out.println("  new Point(1, 2).equals(p) = " + new Point(1, 2).equals(p) + "   ← equals tự sinh");
        try {
            new Point(-1, 0);
        } catch (IllegalArgumentException e) {
            System.out.println("  new Point(-1, 0) → " + e.getMessage());
        }
    }
}
