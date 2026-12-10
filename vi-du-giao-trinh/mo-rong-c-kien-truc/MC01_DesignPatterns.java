import java.lang.reflect.InvocationHandler;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;
import java.util.stream.Collectors;

/**
 * Bài C.1 – Design pattern dùng hằng ngày: Strategy + registry, Template Method, Decorator, Proxy, Observer
 *
 * Chạy:  java MC01_DesignPatterns.java      (Java 17+, không cần thư viện ngoài)
 *
 * Quan sát:
 *  1. Strategy + registry (Map theo enum): nơi gọi không còn if/else theo loại thanh toán. Hai strategy trùng loại
 *     → lỗi NGAY khi khởi tạo registry (giống lỗi lúc Spring khởi động), không đợi tới lúc có request.
 *  2. Template Method: run() cố định thứ tự đọc → kiểm tra → ghi; class con chỉ đổi bước parse().
 *  3. Decorator xếp chồng: Logging(Caching(Http)). Hỏi giá "SKU-1" 3 lần nhưng service HTTP thật chỉ bị gọi 1 lần.
 *  4. Proxy động (java.lang.reflect.Proxy) bọc BEGIN/COMMIT/ROLLBACK quanh method – đúng cách @Transactional hoạt động.
 *     Gọi nội bộ (self-invocation) this.audit() từ bên trong KHÔNG đi qua proxy → không có transaction riêng.
 *  5. Observer: OrderService chỉ phát sự kiện; thêm listener "cộng điểm" không phải sửa OrderService.
 *     Listener lỗi được cô lập, không làm hỏng các listener khác.
 */
public class MC01_DesignPatterns {

    // ===================== 1. Strategy + registry =====================
    enum PaymentMethod { CARD, WALLET, BANK_TRANSFER }

    record Order(long id, BigDecimal total, PaymentMethod method) {}

    interface PaymentStrategy {
        PaymentMethod method();                     // mỗi strategy tự khai báo nó xử lý loại nào
        String pay(Order order);
    }

    static class CardPayment implements PaymentStrategy {
        public PaymentMethod method() { return PaymentMethod.CARD; }
        public String pay(Order o) { return "Trừ thẻ " + o.total() + "đ cho đơn " + o.id(); }
    }

    static class WalletPayment implements PaymentStrategy {
        public PaymentMethod method() { return PaymentMethod.WALLET; }
        public String pay(Order o) { return "Trừ ví " + o.total() + "đ cho đơn " + o.id(); }
    }

    static class PaymentStrategyRegistry {
        private final Map<PaymentMethod, PaymentStrategy> strategies;

        PaymentStrategyRegistry(List<PaymentStrategy> all) {   // Spring sẽ tiêm List<PaymentStrategy>
            this.strategies = all.stream()
                    .collect(Collectors.toUnmodifiableMap(PaymentStrategy::method, s -> s)); // trùng key → IllegalStateException
        }

        PaymentStrategy get(PaymentMethod m) {
            PaymentStrategy s = strategies.get(m);
            if (s == null) throw new UnsupportedOperationException("Chưa hỗ trợ phương thức " + m);
            return s;
        }
    }

    // ===================== 2. Template Method =====================
    abstract static class FileImportJob {
        // final: class con KHÔNG được đổi thứ tự các bước
        final String run(String content) {
            List<String> rows = parse(content);
            List<String> valid = rows.stream().filter(r -> !r.isBlank()).collect(Collectors.toList());
            return name() + ": đọc " + rows.size() + " dòng, hợp lệ " + valid.size() + " → ghi DB " + valid;
        }
        abstract String name();
        abstract List<String> parse(String content);            // bước duy nhất thay đổi
    }

    static class CsvImportJob extends FileImportJob {
        String name() { return "CSV"; }
        List<String> parse(String content) { return List.of(content.split(",", -1)); }
    }

    static class TsvImportJob extends FileImportJob {
        String name() { return "TSV"; }
        List<String> parse(String content) { return List.of(content.split("\t", -1)); }
    }

    // ===================== 3. Decorator =====================
    interface PriceClient { BigDecimal priceOf(String sku); }

    static class HttpPriceClient implements PriceClient {
        int httpCalls = 0;
        public BigDecimal priceOf(String sku) {
            httpCalls++;                                         // giả lập gọi HTTP sang service giá
            return new BigDecimal("590000");
        }
    }

    static class CachingPriceClient implements PriceClient {
        private final PriceClient delegate;
        private final Map<String, BigDecimal> cache = new HashMap<>();
        CachingPriceClient(PriceClient delegate) { this.delegate = delegate; }
        public BigDecimal priceOf(String sku) { return cache.computeIfAbsent(sku, delegate::priceOf); }
    }

    static class LoggingPriceClient implements PriceClient {
        private final PriceClient delegate;
        LoggingPriceClient(PriceClient delegate) { this.delegate = delegate; }
        public BigDecimal priceOf(String sku) {
            BigDecimal p = delegate.priceOf(sku);
            System.out.println("  [log] priceOf(" + sku + ") = " + p);
            return p;
        }
    }

    // ===================== 4. Proxy (JDK dynamic proxy) =====================
    interface OrderService {
        String place(long orderId, boolean fail);
        String audit(long orderId);
    }

    static class OrderServiceImpl implements OrderService {
        public String place(long orderId, boolean fail) {
            System.out.println("    → insert order " + orderId);
            audit(orderId);                                       // self-invocation: gọi thẳng this, KHÔNG qua proxy
            if (fail) throw new IllegalStateException("hết hàng");
            return "OK " + orderId;
        }
        public String audit(long orderId) {
            System.out.println("    → insert audit_log " + orderId);
            return "audited";
        }
    }

    @SuppressWarnings("unchecked")
    static <T> T transactional(T target, Class<T> type) {
        InvocationHandler h = (proxy, method, args) -> {
            System.out.println("  [tx] BEGIN  (" + method.getName() + ")");
            try {
                Object result = method.invoke(target, args);
                System.out.println("  [tx] COMMIT (" + method.getName() + ")");
                return result;
            } catch (InvocationTargetException e) {
                System.out.println("  [tx] ROLLBACK (" + method.getName() + ") vì " + e.getCause().getMessage());
                throw e.getCause();                              // ném lại lỗi gốc, không phải lỗi bọc
            }
        };
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, h);
    }

    // ===================== 5. Observer =====================
    record OrderPlaced(long orderId, long customerId, BigDecimal total) {}

    static class EventPublisher {
        private final List<Consumer<OrderPlaced>> listeners = new ArrayList<>();
        void subscribe(String name, Consumer<OrderPlaced> l) {
            listeners.add(e -> {
                try {
                    l.accept(e);
                } catch (RuntimeException ex) {                  // cô lập lỗi từng listener
                    System.out.println("  [" + name + "] LỖI: " + ex.getMessage() + " (đã ghi log, listener khác vẫn chạy)");
                }
            });
        }
        void publish(OrderPlaced e) { listeners.forEach(l -> l.accept(e)); }
    }

    static class PlaceOrderUseCase {
        private final EventPublisher events;
        PlaceOrderUseCase(EventPublisher events) { this.events = events; }
        void place(long orderId, long customerId, BigDecimal total) {
            System.out.println("  OrderService: lưu đơn " + orderId + " rồi phát OrderPlaced (không biết ai nghe)");
            events.publish(new OrderPlaced(orderId, customerId, total));
        }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Strategy + registry: không còn if/else theo loại ===");
        PaymentStrategyRegistry registry = new PaymentStrategyRegistry(List.of(new CardPayment(), new WalletPayment()));
        for (PaymentMethod m : List.of(PaymentMethod.CARD, PaymentMethod.WALLET, PaymentMethod.BANK_TRANSFER)) {
            Order o = new Order(100 + m.ordinal(), new BigDecimal("250000"), m);
            try {
                System.out.println("  " + m + ": " + registry.get(o.method()).pay(o));
            } catch (UnsupportedOperationException e) {
                System.out.println("  " + m + ": " + e.getMessage() + " → thêm class BankTransferPayment, không sửa chỗ gọi");
            }
        }
        try {
            new PaymentStrategyRegistry(List.of(new CardPayment(), new CardPayment()));
        } catch (IllegalStateException e) {
            System.out.println("  Hai strategy cùng CARD → lỗi ngay khi khởi tạo: " + e.getMessage().replaceAll(" \\(attempted.*", ""));
        }

        System.out.println("\n=== 2. Template Method: khung cố định, chỉ đổi bước parse ===");
        System.out.println("  " + new CsvImportJob().run("a,b,,c"));
        System.out.println("  " + new TsvImportJob().run("x\ty\t"));

        System.out.println("\n=== 3. Decorator xếp chồng: Logging(Caching(Http)) ===");
        HttpPriceClient http = new HttpPriceClient();
        PriceClient client = new LoggingPriceClient(new CachingPriceClient(http));
        for (int i = 0; i < 3; i++) client.priceOf("SKU-1");
        System.out.println("  Gọi priceOf 3 lần, số lần gọi HTTP thật = " + http.httpCalls);

        System.out.println("\n=== 4. Proxy động: transaction quanh method (cách @Transactional làm) ===");
        OrderService tx = transactional(new OrderServiceImpl(), OrderService.class);
        System.out.println("  Lớp thật của bean: " + (Proxy.isProxyClass(tx.getClass()) ? "proxy " + tx.getClass().getSimpleName() : "không phải proxy"));
        System.out.println("  Gọi place(1, ok) qua proxy:");
        System.out.println("  Kết quả: " + tx.place(1, false));
        System.out.println("  Gọi place(2, lỗi) qua proxy:");
        try {
            tx.place(2, true);
        } catch (IllegalStateException e) {
            System.out.println("  Bên gọi nhận lỗi gốc: " + e.getMessage());
        }
        System.out.println("  → audit() gọi từ bên trong place() KHÔNG in [tx] riêng: self-invocation bỏ qua proxy");
        System.out.println("    (vì vậy @Transactional(REQUIRES_NEW) trên audit() sẽ không có tác dụng nếu gọi nội bộ)");

        System.out.println("\n=== 5. Observer: phát sự kiện, nhiều bên nghe ===");
        EventPublisher events = new EventPublisher();
        events.subscribe("email", e -> System.out.println("  [email] gửi xác nhận đơn " + e.orderId() + " cho khách " + e.customerId()));
        events.subscribe("report", e -> { throw new IllegalStateException("report DB timeout"); });
        events.subscribe("loyalty", e -> System.out.println("  [loyalty] cộng " + e.total().divide(new BigDecimal("1000")).intValue() + " điểm"));
        new PlaceOrderUseCase(events).place(500, 42, new BigDecimal("250000"));
        System.out.println("  → Thêm listener 'loyalty' mà không sửa PlaceOrderUseCase. Event trong JVM có thể mất khi app chết:");
        System.out.println("    việc bắt buộc (cộng điểm ở service khác) cần outbox + message broker (xem MC07).");
    }
}
