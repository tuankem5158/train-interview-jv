import java.io.IOException;

/**
 * Bài 1.12 – Ngoại lệ (Exception Handling)
 *
 * Chạy:  java B12_Exception.java
 *
 * Quan sát:
 *  1. Checked exception: trình biên dịch bắt buộc try/catch hoặc khai báo throws.
 *     Unchecked (RuntimeException): không bắt buộc.
 *  2. try-with-resources tự đóng tài nguyên theo thứ tự NGƯỢC với lúc mở, kể cả khi có lỗi.
 *  3. Lỗi khi đóng tài nguyên được giữ lại dưới dạng "suppressed", không làm mất lỗi chính.
 *  4. finally luôn chạy.
 *  5. Bọc lỗi (wrap) nhưng giữ nguyên nguyên nhân gốc (cause) → stack trace đầy đủ.
 *  6. Hệ exception nghiệp vụ riêng (custom exception hierarchy) có mã lỗi, như dùng trong Spring.
 */
public class B12_Exception {

    // ---- 2 & 3. Tài nguyên giả lập, in ra khi mở/đóng ----
    static class Resource implements AutoCloseable {
        private final String name;
        private final boolean failOnClose;

        Resource(String name, boolean failOnClose) {
            this.name = name;
            this.failOnClose = failOnClose;
            System.out.println("  mở " + name);
        }

        @Override
        public void close() {
            System.out.println("  đóng " + name);
            if (failOnClose) throw new IllegalStateException("lỗi khi đóng " + name);
        }
    }

    // ---- 6. Hệ exception nghiệp vụ ----
    abstract static class BusinessException extends RuntimeException {
        private final String code;

        protected BusinessException(String code, String message) {
            super(message);
            this.code = code;
        }

        String getCode() { return code; }
    }

    static class UserNotFoundException extends BusinessException {
        UserNotFoundException(long id) { super("USER_NOT_FOUND", "Không tìm thấy user id=" + id); }
    }

    static class OutOfStockException extends BusinessException {
        OutOfStockException(String sku) { super("OUT_OF_STOCK", "Hết hàng: " + sku); }
    }

    static class DataLoadException extends RuntimeException {
        DataLoadException(String message, Throwable cause) { super(message, cause); }
    }

    // ---- 1. checked: bắt buộc khai báo throws ----
    static String readConfig(boolean fail) throws IOException {
        if (fail) throw new IOException("không đọc được file config");
        return "port=8080";
    }

    // ---- 5. bọc checked thành unchecked, GIỮ cause ----
    static String loadConfigOrFail() {
        try {
            return readConfig(true);
        } catch (IOException e) {
            throw new DataLoadException("Khởi động thất bại", e);   // truyền e làm cause
        }
    }

    static void placeOrder(long userId, String sku, int stock) {
        if (userId != 1) throw new UserNotFoundException(userId);
        if (stock <= 0) throw new OutOfStockException(sku);
        System.out.println("  đặt hàng thành công");
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Checked vs Unchecked ===");
        try {
            readConfig(true);
        } catch (IOException e) {
            System.out.println("  checked IOException bắt được: " + e.getMessage());
        }
        try {
            int[] arr = new int[2];
            arr[5] = 1;                                // unchecked, không ai bắt buộc xử lý
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("  unchecked " + e.getClass().getSimpleName() + ": lỗi logic, nên sửa code thay vì catch");
        }

        System.out.println("\n=== 2. try-with-resources: đóng ngược thứ tự mở ===");
        try (Resource db = new Resource("DB", false); Resource file = new Resource("File", false)) {
            System.out.println("  đang dùng tài nguyên");
            throw new IllegalArgumentException("lỗi trong lúc xử lý");
        } catch (IllegalArgumentException e) {
            System.out.println("  catch: " + e.getMessage() + " (tài nguyên đã được đóng TRƯỚC khi vào catch)");
        }

        System.out.println("\n=== 3. Suppressed exception ===");
        try (Resource r = new Resource("Socket", true)) {
            throw new IllegalArgumentException("lỗi chính");
        } catch (IllegalArgumentException e) {
            System.out.println("  lỗi chính: " + e.getMessage());
            for (Throwable s : e.getSuppressed()) {
                System.out.println("  suppressed: " + s.getMessage() + "   ← không bị mất");
            }
        }

        System.out.println("\n=== 4. finally luôn chạy ===");
        System.out.println("  kết quả hàm: " + withFinally());

        System.out.println("\n=== 5. Bọc lỗi giữ nguyên cause ===");
        try {
            loadConfigOrFail();
        } catch (DataLoadException e) {
            System.out.println("  lỗi: " + e.getMessage());
            System.out.println("  nguyên nhân gốc (cause): " + e.getCause().getClass().getSimpleName()
                    + " – " + e.getCause().getMessage());
        }

        System.out.println("\n=== 6. Exception nghiệp vụ có mã lỗi ===");
        long[][] cases = {{2, 5}, {1, 0}, {1, 3}};
        for (long[] c : cases) {
            try {
                placeOrder(c[0], "SKU-1", (int) c[1]);
            } catch (BusinessException e) {          // bắt chung lớp cha
                System.out.println("  [" + e.getCode() + "] " + e.getMessage());
            }
        }
        System.out.println("  Ở Tuần 3, @RestControllerAdvice chuyển các mã này thành HTTP 404 / 409.");
        System.out.println("  Lý do Spring ưa unchecked: @Transactional mặc định chỉ rollback với RuntimeException.");
    }

    static String withFinally() {
        try {
            System.out.println("  trong try, chuẩn bị return");
            return "giá trị từ try";
        } finally {
            System.out.println("  finally vẫn chạy trước khi hàm thật sự trả về");
        }
    }
}
