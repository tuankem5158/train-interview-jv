import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;

/**
 * Bài 1.9 – Biểu thức lambda và interface hàm (Lambda & Functional Interface)
 *
 * Chạy:  java B09_Lambda.java
 *
 * Quan sát:
 *  1. Cùng một việc viết 3 cách: anonymous class → lambda → method reference.
 *  2. 5 functional interface hay dùng: Function, Predicate, Consumer, Supplier, BiFunction.
 *  3. Kết hợp (compose): andThen, Predicate.and/negate, Comparator.comparing...thenComparing.
 *  4. Tự viết functional interface với @FunctionalInterface.
 *  5. Lambda chỉ dùng được biến "effectively final" từ bên ngoài.
 */
public class B09_Lambda {

    record User(String name, int age, boolean active) {}

    // 4. Tự định nghĩa: đúng 1 method trừu tượng
    @FunctionalInterface
    interface DiscountRule {
        double apply(double price);
    }

    public static void main(String[] args) {
        List<User> users = List.of(
                new User("An", 25, true),
                new User("Bình", 17, true),
                new User("Chi", 30, false),
                new User("Dũng", 25, true));

        System.out.println("=== 1. Ba cách viết cùng một Comparator ===");
        Comparator<User> c1 = new Comparator<>() {             // anonymous class (trước Java 8)
            @Override
            public int compare(User a, User b) { return Integer.compare(a.age(), b.age()); }
        };
        Comparator<User> c2 = (a, b) -> Integer.compare(a.age(), b.age());   // lambda
        Comparator<User> c3 = Comparator.comparingInt(User::age);            // method reference
        System.out.println("  cả 3 cho cùng kết quả: " + (sortNames(users, c1).equals(sortNames(users, c3))
                && sortNames(users, c2).equals(sortNames(users, c3))) + " → " + sortNames(users, c3));

        System.out.println("\n=== 2. Năm functional interface hay dùng ===");
        Function<User, String> toName = User::name;                 // T → R
        Predicate<User> isAdult = u -> u.age() >= 18;               // T → boolean
        Consumer<String> printer = s -> System.out.println("  in: " + s);   // T → void
        Supplier<List<String>> newList = ArrayList::new;            // () → T
        BiFunction<Integer, Integer, Integer> add = Integer::sum;   // (T, U) → R

        System.out.println("  Function  toName(An)   = " + toName.apply(users.get(0)));
        System.out.println("  Predicate isAdult(Bình) = " + isAdult.test(users.get(1)));
        printer.accept("Consumer chạy");
        List<String> fresh = newList.get();
        System.out.println("  Supplier tạo list rỗng  = " + fresh);
        System.out.println("  BiFunction add(2, 3)    = " + add.apply(2, 3));

        System.out.println("\n=== 3. Kết hợp lambda ===");
        Predicate<User> activeAdult = isAdult.and(User::active);
        Predicate<User> notActive = Predicate.not(User::active);
        System.out.println("  active và >= 18 : " + filterNames(users, activeAdult));
        System.out.println("  không active    : " + filterNames(users, notActive));

        UnaryOperator<String> trim = String::trim;
        Function<String, String> pipeline = trim.andThen(String::toUpperCase).andThen(s -> "[" + s + "]");
        System.out.println("  andThen: \"  xin chào \" → " + pipeline.apply("  xin chào "));

        Comparator<User> byAgeThenName = Comparator.comparingInt(User::age).thenComparing(User::name);
        System.out.println("  sắp theo tuổi rồi tên: " + sortNames(users, byAgeThenName));
        System.out.println("  tuổi giảm dần       : " + sortNames(users, byAgeThenName.reversed()));

        System.out.println("\n=== 4. Functional interface tự viết ===");
        DiscountRule tenPercent = price -> price * 0.9;
        DiscountRule minus50k = price -> Math.max(0, price - 50_000);
        double price = 300_000;
        System.out.println("  giảm 10%: " + tenPercent.apply(price) + ", giảm 50k: " + minus50k.apply(price));

        System.out.println("\n=== 5. Biến effectively final ===");
        String prefix = "Xin chào ";                 // không gán lại lần nào → effectively final
        users.stream().limit(2).forEach(u -> System.out.println("  " + prefix + u.name()));
        // prefix = "Hi ";   ← bỏ comment sẽ lỗi biên dịch ở lambda phía trên
    }

    private static List<String> sortNames(List<User> users, Comparator<User> cmp) {
        return users.stream().sorted(cmp).map(User::name).toList();
    }

    private static List<String> filterNames(List<User> users, Predicate<User> p) {
        return users.stream().filter(p).map(User::name).toList();
    }
}
