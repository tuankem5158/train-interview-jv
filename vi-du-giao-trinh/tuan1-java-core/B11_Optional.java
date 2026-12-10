import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Bài 1.11 – Optional (xử lý giá trị có thể vắng mặt – handling absent values)
 *
 * Chạy:  java B11_Optional.java
 *
 * Quan sát:
 *  1. Trả về null → người gọi quên kiểm tra → NullPointerException.
 *  2. Trả về Optional → buộc người gọi xử lý trường hợp "không có".
 *  3. map / filter / orElse / orElseGet / orElseThrow / ifPresentOrElse.
 *  4. Khác biệt quan trọng: orElse(...) LUÔN chạy biểu thức bên trong, orElseGet(...) chỉ chạy khi rỗng.
 */
public class B11_Optional {

    record User(Long id, String name, String email) {}

    static class UserNotFoundException extends RuntimeException {
        UserNotFoundException(Long id) { super("Không tìm thấy user id=" + id); }
    }

    // Giả lập repository giống Spring Data
    static class UserRepository {
        private final Map<Long, User> db = new HashMap<>();

        UserRepository() {
            db.put(1L, new User(1L, "An", "an@x.com"));
            db.put(2L, new User(2L, "Bình", null));          // chưa có email
        }

        User findByIdOrNull(Long id) { return db.get(id); }     // kiểu cũ: có thể trả null

        Optional<User> findById(Long id) { return Optional.ofNullable(db.get(id)); }
    }

    static User loadDefaultUser() {
        System.out.println("    (đang tạo user mặc định – việc tốn kém)");
        return new User(0L, "Khách", null);
    }

    public static void main(String[] args) {
        UserRepository repo = new UserRepository();

        System.out.println("=== 1. Trả về null dễ gây NullPointerException ===");
        try {
            String name = repo.findByIdOrNull(99L).name();       // quên kiểm tra null
            System.out.println(name);
        } catch (NullPointerException e) {
            System.out.println("  NullPointerException vì findByIdOrNull(99) trả null");
        }

        System.out.println("\n=== 2. Optional buộc xử lý trường hợp rỗng ===");
        Optional<User> found = repo.findById(1L);
        Optional<User> missing = repo.findById(99L);
        System.out.println("  found.isPresent() = " + found.isPresent() + ", missing.isEmpty() = " + missing.isEmpty());

        System.out.println("\n=== 3. Các method chính ===");
        String name = missing.map(User::name).orElse("Khách");
        System.out.println("  map + orElse         : " + name);

        // map nối tiếp: email của Bình là null → map trả về Optional rỗng, không NPE
        String email = repo.findById(2L).map(User::email).orElse("(chưa có email)");
        System.out.println("  map qua field null   : " + email);

        boolean isAn = found.filter(u -> u.name().startsWith("A")).isPresent();
        System.out.println("  filter tên bắt đầu A : " + isAn);

        found.ifPresentOrElse(
                u -> System.out.println("  ifPresentOrElse      : tìm thấy " + u.name()),
                () -> System.out.println("  ifPresentOrElse      : không có"));

        try {
            repo.findById(99L).orElseThrow(() -> new UserNotFoundException(99L));
        } catch (UserNotFoundException e) {
            System.out.println("  orElseThrow          : " + e.getMessage() + "   ← cách dùng trong Service của Spring");
        }

        System.out.println("\n=== 4. orElse vs orElseGet ===");
        System.out.println("  found.orElse(loadDefaultUser()):");
        found.orElse(loadDefaultUser());              // vẫn gọi loadDefaultUser dù found có giá trị!
        System.out.println("  found.orElseGet(B11_Optional::loadDefaultUser):");
        found.orElseGet(B11_Optional::loadDefaultUser);   // không gọi vì found có giá trị
        System.out.println("  → giá trị mặc định tốn kém thì dùng orElseGet");

        System.out.println("\nQuy tắc: dùng Optional làm KIỂU TRẢ VỀ (return type);");
        System.out.println("không dùng làm field, tham số method, hay phần tử trong collection; không gọi get() khi chưa kiểm tra.");
    }
}
