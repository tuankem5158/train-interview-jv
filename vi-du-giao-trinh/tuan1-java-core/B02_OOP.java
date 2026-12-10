import java.util.List;

/**
 * Bài 1.2 – 4 trụ cột OOP: Đóng gói (Encapsulation), Kế thừa (Inheritance),
 *           Đa hình (Polymorphism), Trừu tượng (Abstraction)
 *
 * Chạy:  java B02_OOP.java
 *
 * Mỗi phần in một tiêu đề rồi kết quả. Đọc code của phần đó trong file này để đối chiếu.
 */
public class B02_OOP {

    // ===================== 1. ĐÓNG GÓI (Encapsulation) =====================
    // balance là private: bên ngoài KHÔNG gán thẳng được, chỉ đi qua deposit/withdraw có kiểm tra.
    static class BankAccount {
        private long balance;

        void deposit(long amount) {
            if (amount <= 0) throw new IllegalArgumentException("Số tiền phải lớn hơn 0");
            balance += amount;
        }

        void withdraw(long amount) {
            if (amount <= 0 || amount > balance) {
                throw new IllegalArgumentException("Số tiền không hợp lệ");
            }
            balance -= amount;
        }

        long getBalance() { return balance; }        // chỉ cho đọc, không có setBalance()
    }

    // ===================== 2. KẾ THỪA (Inheritance) =====================
    static class Employee {
        protected final String name;
        protected final long baseSalary;

        Employee(String name, long baseSalary) {
            this.name = name;
            this.baseSalary = baseSalary;
        }

        long salary() { return baseSalary; }
        String info() { return name + " nhận " + salary(); }
    }

    // Manager LÀ MỘT Employee (is-a): nhận lại name, baseSalary, info()
    static class Manager extends Employee {
        private final long bonus;

        Manager(String name, long baseSalary, long bonus) {
            super(name, baseSalary);                  // gọi constructor của class cha
            this.bonus = bonus;
        }

        @Override
        long salary() { return super.salary() + bonus; }   // dùng lại logic cha rồi cộng thêm
    }

    // ===================== 3. ĐA HÌNH (Polymorphism) =====================
    // 3a. Overriding – đa hình lúc chạy (runtime): JVM chọn method theo object THẬT
    interface Shape { double area(); }

    record Circle(double r) implements Shape {
        public double area() { return Math.PI * r * r; }
    }

    record Rectangle(double w, double h) implements Shape {
        public double area() { return w * h; }
    }

    // Thêm hình mới không cần sửa vòng lặp in diện tích (nguyên tắc Open/Closed)
    record Triangle(double base, double height) implements Shape {
        public double area() { return base * height / 2; }
    }

    // 3b. Overloading – đa hình lúc biên dịch (compile time): chọn method theo kiểu tham số
    static class Printer {
        void print(int x)           { System.out.println("  int: " + x); }
        void print(String s)        { System.out.println("  String: " + s); }
        void print(String s, int n) { System.out.println("  " + s.repeat(n)); }
    }

    // ===================== 4. TRỪU TƯỢNG (Abstraction) =====================
    // 4a. abstract class: khung chung có sẵn các bước (template method), class con điền phần khác nhau
    abstract static class ReportExporter {
        final void export(List<String> rows) {        // final: class con không đổi được thứ tự các bước
            System.out.println("  Bắt đầu xuất " + rows.size() + " dòng");
            System.out.println("  " + format(rows));
            System.out.println("  Xong định dạng " + extension());
        }

        protected abstract String format(List<String> rows);   // không có thân hàm
        protected abstract String extension();
    }

    static class CsvExporter extends ReportExporter {
        protected String format(List<String> rows) { return String.join(",", rows); }
        protected String extension() { return ".csv"; }
    }

    static class JsonExporter extends ReportExporter {
        protected String format(List<String> rows) { return "[\"" + String.join("\",\"", rows) + "\"]"; }
        protected String extension() { return ".json"; }
    }

    // 4b. interface: một "năng lực" (capability), có thể kèm default method
    interface Notifier {
        void send(String to, String message);                  // bắt buộc cài đặt

        default void sendAll(List<String> to, String message) { // có sẵn code (Java 8+)
            to.forEach(t -> send(t, message));
        }
    }

    static class EmailNotifier implements Notifier {
        public void send(String to, String m) { System.out.println("  Email tới " + to + ": " + m); }
    }

    static class SmsNotifier implements Notifier {
        public void send(String to, String m) { System.out.println("  SMS tới " + to + ": " + m); }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Đóng gói (Encapsulation) ===");
        BankAccount acc = new BankAccount();
        acc.deposit(500);
        acc.withdraw(200);
        System.out.println("  Số dư: " + acc.getBalance());
        try {
            acc.withdraw(1000);
        } catch (IllegalArgumentException e) {
            System.out.println("  Rút 1000 bị chặn: " + e.getMessage());
        }
        // acc.balance = -1000;   ← bỏ comment dòng này sẽ LỖI BIÊN DỊCH vì balance là private
        //                          (trong file này vẫn truy cập được vì cùng class ngoài – thử tách BankAccount ra file riêng để thấy lỗi)

        System.out.println("\n=== 2. Kế thừa (Inheritance) ===");
        System.out.println("  " + new Employee("An", 1000).info());
        System.out.println("  " + new Manager("Bình", 1000, 500).info()
                + "   ← info() không viết lại trong Manager, được kế thừa; salary() được ghi đè");

        System.out.println("\n=== 3a. Đa hình lúc chạy (runtime polymorphism – overriding) ===");
        List<Shape> shapes = List.of(new Circle(1), new Rectangle(2, 3), new Triangle(4, 5));
        for (Shape s : shapes) {
            // cùng 1 dòng code s.area(), nhưng mỗi object chạy cách tính của nó
            System.out.printf("  %-9s → %.2f%n", s.getClass().getSimpleName(), s.area());
        }

        System.out.println("\n=== 3b. Đa hình lúc biên dịch (compile-time polymorphism – overloading) ===");
        Printer p = new Printer();
        p.print(5);
        p.print("hi");
        p.print("ab", 3);

        System.out.println("\n=== 4a. Trừu tượng với abstract class ===");
        ReportExporter exporter = new JsonExporter();   // new ReportExporter() → lỗi biên dịch
        exporter.export(List.of("An", "Bình"));
        new CsvExporter().export(List.of("An", "Bình"));

        System.out.println("\n=== 4b. Trừu tượng với interface ===");
        // Người gọi chỉ biết Notifier, không biết bên trong gửi Email hay SMS
        List<Notifier> notifiers = List.of(new EmailNotifier(), new SmsNotifier());
        for (Notifier n : notifiers) {
            n.sendAll(List.of("khach-1", "khach-2"), "Xin chào");
        }
    }
}
