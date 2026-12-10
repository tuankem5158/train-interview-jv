package com.example.springdata.bai7_observability;

import java.time.Duration;
import java.util.Map;
import java.util.TreeSet;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.actuate.health.CompositeHealth;
import org.springframework.boot.actuate.health.HealthComponent;
import org.springframework.boot.actuate.health.HealthEndpoint;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Meter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import io.micrometer.core.instrument.distribution.HistogramSnapshot;
import io.micrometer.core.instrument.distribution.ValueAtPercentile;

/**
 * Bài B.7 (giáo trình Mở rộng B, mục 7) – Observability: Actuator health, Micrometer metric, correlation id trong MDC
 *
 * Chạy:  ./chay.sh 7      (Windows: chay.bat 7)
 *
 * Quan sát:
 *  1. Actuator health (gọi bean HealthEndpoint, không cần web): component db, diskSpace, livenessState...;
 *     nhóm liveness chỉ có livenessState (KHÔNG có db). DB nên thuộc readiness, không thuộc liveness.
 *  2. MeterRegistry là SimpleMeterRegistry (chưa có Prometheus); Boot tự đăng ký metric jvm.*, hikaricp.*...
 *     Mọi metric có tag chung application=order-service.
 *  3. Counter checkout.payment.failed{provider=momo} và Timer checkout.duration:
 *     95 request 20 ms + 5 request 900 ms → trung bình (mean) ~64 ms trông "ổn" nhưng p99 ~900 ms.
 *  4. High cardinality: tag userId → 500 user = 500 time series cho 1 tên metric.
 *  5. Correlation id: mọi dòng log của 1 request có cùng [cid=...] nhờ MDC (xem pattern trong application-bai7.yml).
 *  6. Quên MDC.remove → thread được tái sử dụng mang cid CŨ sang request sau.
 *  7. Chuyển sang thread khác (@Async/executor) → MDC mất (cid rỗng); sửa bằng cách copy MDC (như TaskDecorator).
 *  8. Mục 1 chạy trong CommandLineRunner (trước ApplicationReadyEvent) nên readiness = OUT_OF_SERVICE;
 *     sau khi app READY (AvailabilityChangeEvent ACCEPTING_TRAFFIC), readiness = UP.
 */
@SpringBootApplication
public class Bai7App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai7App.class);
        app.setAdditionalProfiles("bai7");      // nạp application-bai7.yml (log pattern có %X{correlationId}, health probes)
        app.run(args);
    }

    @Service
    public static class CheckoutService {
        private static final Logger log = LoggerFactory.getLogger("CheckoutService");
        private final Counter failedPayments;
        private final Timer checkoutTimer;

        CheckoutService(MeterRegistry registry) {
            this.failedPayments = Counter.builder("checkout.payment.failed")
                    .tag("provider", "momo")                       // tag ít giá trị: OK
                    .register(registry);
            this.checkoutTimer = Timer.builder("checkout.duration")
                    .publishPercentiles(0.95, 0.99)                // p95/p99, không dùng trung bình
                    .register(registry);
        }

        public void checkout(String customer, boolean paymentFails) {
            log.info("Bắt đầu checkout customer={}", customer);   // thông điệp cố định + tham số
            if (paymentFails) {
                failedPayments.increment();
                log.warn("Thanh toán thất bại customer={} provider=momo", customer);
            }
            log.info("Kết thúc checkout customer={}", customer);
        }

        /** Ghi thời lượng giả lập (thay vì sleep thật) để bài chạy nhanh. */
        public void recordDuration(Duration d) { checkoutTimer.record(d); }
    }

    @Component
    public static class Demo implements CommandLineRunner {
        private static final Logger log = LoggerFactory.getLogger("RequestHandler");
        private final MeterRegistry registry;
        private final CheckoutService checkout;
        private final ObjectProvider<HealthEndpoint> health;
        // Giả lập Tomcat: 1 thread được tái sử dụng cho nhiều request
        private final ExecutorService tomcat = Executors.newSingleThreadExecutor(r -> new Thread(r, "http-nio-1"));
        private final ExecutorService async = Executors.newSingleThreadExecutor(r -> new Thread(r, "async-1"));

        Demo(MeterRegistry registry, CheckoutService checkout, ObjectProvider<HealthEndpoint> health) {
            this.registry = registry;
            this.checkout = checkout;
            this.health = health;
        }

        @Override
        public void run(String... args) throws Exception {
            try {
                healthDemo();
                metricsDemo();
                mdcDemo();
            } finally {
                tomcat.shutdownNow();
                async.shutdownNow();
            }
        }

        // ---------- 1. Actuator health ----------
        private void healthDemo() {
            System.out.println("=== 1. Actuator health (liveness vs readiness) ===");
            HealthEndpoint endpoint = health.getIfAvailable();
            if (endpoint == null) {
                System.out.println("  (không có HealthEndpoint bean)");
                return;
            }
            HealthComponent all = endpoint.health();
            System.out.println("  /actuator/health           → " + all.getStatus() + " " + components(all));
            HealthComponent liveness = endpoint.healthForPath("liveness");
            HealthComponent readiness = endpoint.healthForPath("readiness");
            System.out.println("  /actuator/health/liveness  → " + (liveness == null ? "(không có)" : liveness.getStatus() + " " + components(liveness)));
            System.out.println("  /actuator/health/readiness → " + (readiness == null ? "(không có)" : readiness.getStatus() + " " + components(readiness)));
            System.out.println("  → readiness = OUT_OF_SERVICE vì CommandLineRunner chạy TRƯỚC ApplicationReadyEvent:"
                    + "\n    app đang khởi động thì chưa nhận traffic (xem lại ở mục 8, sau khi app READY).");
            System.out.println("  → liveness lỗi: Kubernetes RESTART pod; readiness lỗi: chỉ ngừng gửi traffic."
                    + "\n    Đưa db vào liveness → DB chập chờn 30s = restart toàn bộ pod. Thêm db vào readiness:"
                    + "\n    management.endpoint.health.group.readiness.include=readinessState,db");
        }

        /**
         * Chạy SAU mọi CommandLineRunner: sau ApplicationReadyEvent, Spring phát
         * AvailabilityChangeEvent(ReadinessState.ACCEPTING_TRAFFIC) → readiness chuyển UP.
         */
        @EventListener
        void afterReady(AvailabilityChangeEvent<ReadinessState> event) {
            HealthEndpoint endpoint = health.getIfAvailable();
            if (endpoint == null || event.getState() != ReadinessState.ACCEPTING_TRAFFIC) return;
            System.out.println("\n=== 8. Sau khi app READY (ReadinessState = ACCEPTING_TRAFFIC) ===");
            System.out.println("  /actuator/health           → " + endpoint.health().getStatus());
            System.out.println("  /actuator/health/readiness → " + endpoint.healthForPath("readiness").getStatus()
                    + "  (app đã sẵn sàng nhận traffic)");
        }

        private static String components(HealthComponent h) {
            return h instanceof CompositeHealth c ? c.getComponents().keySet().toString() : "";
        }

        // ---------- 2–4. Micrometer ----------
        private void metricsDemo() {
            System.out.println("\n=== 2. MeterRegistry và metric có sẵn ===");
            System.out.println("  registry = " + registry.getClass().getSimpleName()
                    + " (thêm micrometer-registry-prometheus → có /actuator/prometheus)");
            TreeSet<String> names = new TreeSet<>();
            registry.getMeters().forEach(m -> names.add(m.getId().getName()));
            System.out.println("  " + names.size() + " metric tự có, ví dụ: "
                    + java.util.stream.Stream.of("jvm.", "hikaricp.", "process.", "system.")
                            .flatMap(prefix -> names.stream().filter(n -> n.startsWith(prefix)).limit(2)).toList());
            Meter any = registry.find("jvm.memory.used").meters().stream().findFirst().orElse(null);
            if (any != null) System.out.println("  tag của jvm.memory.used: " + any.getId().getTags());

            System.out.println("\n=== 3. Counter + Timer tự định nghĩa: mean vs p99 ===");
            for (int i = 1; i <= 100; i++) {
                checkout.recordDuration(Duration.ofMillis(i % 20 == 0 ? 900 : 20));   // 5% request chậm 900 ms
            }
            for (int i = 0; i < 3; i++) registry.counter("checkout.payment.failed", "provider", "momo").increment();
            Timer timer = registry.get("checkout.duration").timer();
            HistogramSnapshot snap = timer.takeSnapshot();
            System.out.printf("  checkout.duration: count = %d, mean = %.0f ms, max = %.0f ms%n",
                    timer.count(), timer.mean(TimeUnit.MILLISECONDS), timer.max(TimeUnit.MILLISECONDS));
            for (ValueAtPercentile p : snap.percentileValues()) {
                System.out.printf("    p%.0f = %.0f ms%n", p.percentile() * 100, p.value(TimeUnit.MILLISECONDS));
            }
            System.out.println("  checkout.payment.failed{provider=momo} = "
                    + registry.get("checkout.payment.failed").tag("provider", "momo").counter().count());
            System.out.println("  → mean ~64 ms trông ổn, nhưng cứ 20 người có 1 người chờ gần 1 giây. Dashboard/alert dùng p95/p99.");

            System.out.println("\n=== 4. LỖI high cardinality: tag theo userId ===");
            for (int user = 1; user <= 500; user++) {
                registry.counter("demo.login.bad", "userId", String.valueOf(user)).increment();
            }
            System.out.println("  demo.login.bad có " + registry.find("demo.login.bad").counters().size()
                    + " time series (1 user = 1 series). Hàng triệu user → Prometheus hết bộ nhớ."
                    + "\n  → id thuộc về log/trace, KHÔNG thuộc tag metric.");
        }

        // ---------- 5–7. Correlation id + MDC ----------
        private void mdcDemo() throws Exception {
            System.out.println("\n=== 5. Correlation id trong MDC: mọi dòng log của 1 request cùng cid ===");
            runOn(tomcat, () -> handleRequest("req-A1", "An", false, true));
            runOn(tomcat, () -> handleRequest(null, "Bình", true, true));     // không có header → tự sinh id

            System.out.println("\n=== 6. LỖI: quên MDC.remove → request sau trên CÙNG thread mang cid cũ ===");
            runOn(tomcat, () -> handleRequest("req-C3", "Chi", false, false)); // quên remove
            runOn(tomcat, () -> log.info("Request mới của Dũng (chưa ai đặt cid) → vẫn thấy cid cũ!"));
            runOn(tomcat, MDC::clear);

            System.out.println("\n=== 7. MDC KHÔNG tự sang thread khác (@Async, executor) ===");
            runOn(tomcat, () -> {
                MDC.put("correlationId", "req-E5");
                try {
                    log.info("Request của Em, giao việc gửi email cho thread async");
                    async.submit(() -> log.info("[không copy MDC] gửi email cho Em")).get();
                    Runnable withMdc = wrapWithMdc(() -> log.info("[có copy MDC] gửi email cho Em"));
                    async.submit(withMdc).get();
                } catch (Exception e) {
                    throw new IllegalStateException(e);
                } finally {
                    MDC.remove("correlationId");
                }
            });
            System.out.println("  → Spring: ThreadPoolTaskExecutor.setTaskDecorator(...) hoặc context propagation của Micrometer.");
        }

        /** Việc của CorrelationIdFilter (OncePerRequestFilter) trong app web thật. */
        private void handleRequest(String headerId, String customer, boolean paymentFails, boolean removeAtEnd) {
            String id = headerId != null ? headerId : "gen-" + Integer.toHexString(customer.hashCode() & 0xffff);
            MDC.put("correlationId", id);
            try {
                log.info("Nhận POST /api/checkout (X-Correlation-Id: {})", headerId == null ? "không có → tự sinh" : headerId);
                checkout.checkout(customer, paymentFails);
                log.info("Trả 200, header X-Correlation-Id={}", id);
            } finally {
                if (removeAtEnd) MDC.remove("correlationId");   // BẮT BUỘC: thread Tomcat được tái sử dụng
            }
        }

        /** Giống TaskDecorator: chụp MDC của thread gọi, đặt lại trên thread chạy việc, dọn khi xong. */
        private static Runnable wrapWithMdc(Runnable task) {
            Map<String, String> context = MDC.getCopyOfContextMap();
            return () -> {
                Map<String, String> previous = MDC.getCopyOfContextMap();
                if (context != null) MDC.setContextMap(context);
                try {
                    task.run();
                } finally {
                    if (previous != null) MDC.setContextMap(previous); else MDC.clear();
                }
            };
        }

        private static void runOn(ExecutorService executor, Runnable task) throws Exception {
            executor.submit(task).get(10, TimeUnit.SECONDS);
        }
    }
}
