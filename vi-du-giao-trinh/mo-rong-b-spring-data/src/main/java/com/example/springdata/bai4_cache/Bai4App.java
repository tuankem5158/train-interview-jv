package com.example.springdata.bai4_cache;

import java.math.BigDecimal;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/**
 * Bài B.4 (giáo trình Mở rộng B, mục 5) – Caching: @Cacheable / @CacheEvict, cache-aside, race "evict trước commit"
 *
 * Chạy:  ./chay.sh 4      (Windows: chay.bat 4)
 *
 * Quan sát:
 *  1. CacheManager là ConcurrentMapCacheManager (spring.cache.type=simple, không Caffeine/Redis).
 *  2. Đọc id=1 lần đầu: MISS → có dòng "[DB] SELECT"; lần 2: HIT, số lần gọi DB không tăng.
 *     Cache lưu DTO (ProductDto), KHÔNG lưu entity.
 *  3. updatePrice có @CacheEvict → lần đọc sau MISS và thấy giá mới.
 *  4. Race kinh điển: evict CHẠY TRONG transaction (trước commit), một request đọc chen vào giữa,
 *     đọc giá CŨ (chưa commit) từ DB rồi nạp lại vào cache → sau commit: cache 100, DB 150 (stale).
 *  5. Sửa: evict trong @TransactionalEventListener(AFTER_COMMIT) → cùng kịch bản chen ngang,
 *     sau commit cache bị xóa, lần đọc tiếp theo thấy giá mới.
 *  Cuối mỗi mục in: số lần gọi DB, nội dung cache, giá trong DB.
 */
@SpringBootApplication
@EnableCaching                                         // bật proxy cache cho @Cacheable/@CacheEvict
@EnableJpaRepositories(considerNestedRepositories = true)
public class Bai4App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai4App.class);
        app.setAdditionalProfiles("bai4");             // nạp application-bai4.yml (spring.cache.type=simple)
        app.run(args);
    }

    @Entity(name = "Product")
    public static class Product {
        @Id Long id;
        String name;
        BigDecimal price;
        protected Product() { }
        Product(Long id, String name, BigDecimal price) { this.id = id; this.name = name; this.price = price; }
    }

    public interface ProductRepo extends JpaRepository<Product, Long> { }

    /** Thứ được cache: DTO bất biến, không phải entity JPA (proxy LAZY, khó serialize). */
    public record ProductDto(Long id, String name, BigDecimal price) { }

    public record ProductChanged(Long id) { }

    @Service
    public static class ProductService {
        private final AtomicInteger dbLoads = new AtomicInteger();
        private final ProductRepo repo;
        private final CacheManager cacheManager;
        private final ApplicationEventPublisher events;

        ProductService(ProductRepo repo, CacheManager cacheManager, ApplicationEventPublisher events) {
            this.repo = repo;
            this.cacheManager = cacheManager;
            this.events = events;
        }

        /** Đọc qua method, KHÔNG đọc field: bean này là proxy CGLIB, field của proxy luôn null. */
        public int dbLoadCount() { return dbLoads.get(); }

        @Cacheable(cacheNames = "products", key = "#id")   // có trong cache → KHÔNG gọi method
        public ProductDto getById(Long id) {
            dbLoads.incrementAndGet();
            Product p = repo.findById(id).orElseThrow();
            System.out.println("    [DB] SELECT product id=" + id + " → price " + p.price
                    + "   (thread " + Thread.currentThread().getName() + ")");
            return new ProductDto(p.id, p.name, p.price);
        }

        @CacheEvict(cacheNames = "products", key = "#id")
        @Transactional
        public void updatePrice(Long id, BigDecimal price) {
            repo.findById(id).orElseThrow().price = price;   // dirty checking → UPDATE khi commit
        }

        /** LỖI: xóa cache khi transaction CHƯA commit (giống @CacheEvict chạy bên trong transaction). */
        @Transactional
        public void updatePriceEvictBeforeCommit(Long id, BigDecimal price, Runnable concurrentReader) {
            repo.findById(id).orElseThrow().price = price;
            repo.flush();                                     // UPDATE đã gửi xuống DB nhưng chưa commit
            cacheManager.getCache("products").evict(id);
            System.out.println("    [ghi] UPDATE price=" + price + " (chưa commit) + evict cache");
            concurrentReader.run();                           // một request khác đọc chen vào ĐÚNG lúc này
            System.out.println("    [ghi] COMMIT");
        }

        /** SỬA: chỉ phát event; việc xóa cache chạy SAU khi commit thành công. */
        @Transactional
        public void updatePriceEvictAfterCommit(Long id, BigDecimal price, Runnable concurrentReader) {
            repo.findById(id).orElseThrow().price = price;
            repo.flush();
            events.publishEvent(new ProductChanged(id));
            System.out.println("    [ghi] UPDATE price=" + price + " (chưa commit), publish ProductChanged");
            concurrentReader.run();
            System.out.println("    [ghi] COMMIT");
        }
    }

    @Component
    public static class ProductCacheEvictor {
        private final CacheManager cacheManager;
        ProductCacheEvictor(CacheManager cacheManager) { this.cacheManager = cacheManager; }

        @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
        void onChanged(ProductChanged e) {
            cacheManager.getCache("products").evict(e.id());
            System.out.println("    [AFTER_COMMIT] evict cache products::" + e.id());
        }
    }

    // ---------- Kịch bản ----------
    @Component
    public static class Demo implements CommandLineRunner {
        private final ProductService service;
        private final ProductRepo repo;
        private final CacheManager cacheManager;
        private final ExecutorService otherRequest = Executors.newSingleThreadExecutor(r -> new Thread(r, "request-2"));

        Demo(ProductService service, ProductRepo repo, CacheManager cacheManager) {
            this.service = service;
            this.repo = repo;
            this.cacheManager = cacheManager;
        }

        @Override
        public void run(String... args) {
            try {
                scenario();
            } finally {
                otherRequest.shutdownNow();
            }
        }

        private void scenario() {
            repo.save(new Product(1L, "Bàn phím", new BigDecimal("100")));
            repo.save(new Product(2L, "Chuột", new BigDecimal("50")));

            System.out.println("=== 1. CacheManager đang dùng ===");
            System.out.println("  " + cacheManager.getClass().getSimpleName());

            System.out.println("\n=== 2. @Cacheable: MISS rồi HIT ===");
            read(1L);
            read(1L);
            read(1L);
            read(2L);
            state();

            System.out.println("\n=== 3. @CacheEvict khi cập nhật (cache-aside: ghi DB rồi XÓA key) ===");
            service.updatePrice(1L, new BigDecimal("120"));
            System.out.println("  updatePrice(1, 120) → @CacheEvict xóa products::1");
            read(1L);
            read(1L);
            state();

            System.out.println("\n=== 4. Race: evict TRƯỚC commit + một request đọc chen vào ===");
            reset(new BigDecimal("100"));
            service.updatePriceEvictBeforeCommit(1L, new BigDecimal("150"), this::concurrentRead);
            state();
            System.out.println("  → cache giữ giá cũ 100 trong khi DB là 150, đến khi hết TTL (ở đây không có TTL → mãi mãi).");

            System.out.println("\n=== 5. Sửa: evict trong @TransactionalEventListener(AFTER_COMMIT) ===");
            reset(new BigDecimal("100"));
            service.updatePriceEvictAfterCommit(1L, new BigDecimal("150"), this::concurrentRead);
            state();
            read(1L);
            System.out.println("  → lúc chưa commit, request chen ngang thấy giá cũ là ĐÚNG (giá mới chưa tồn tại);"
                    + "\n    evict sau commit xóa giá cũ khỏi cache nên lần đọc sau thấy 150.");
            System.out.println("    Production: thêm TTL làm lưới an toàn (Redis: RedisCacheManager...transactionAware()).");
        }

        /** Request thứ 2 chạy trên thread khác, KHÔNG thấy dữ liệu chưa commit (READ COMMITTED). */
        private void concurrentRead() {
            try {
                otherRequest.submit(() -> {
                    System.out.println("    [request-2] đọc chen ngang:");
                    read(1L);
                }).get(10, TimeUnit.SECONDS);
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        }

        private void read(Long id) {
            int before = service.dbLoadCount();
            ProductDto dto = service.getById(id);
            String kind = service.dbLoadCount() > before ? "MISS" : "HIT ";
            System.out.println("  getById(" + id + ") → " + kind + " price = " + dto.price());
        }

        private void reset(BigDecimal price) {
            service.updatePrice(1L, price);                    // về giá gốc + evict
            service.getById(1L);                               // nạp sẵn cache với giá gốc
            System.out.println("  (chuẩn bị: DB price = " + price + ", cache đã có products::1)");
        }

        private void state() {
            Cache cache = cacheManager.getCache("products");
            ProductDto cached = cache.get(1L, ProductDto.class);
            BigDecimal db = repo.findById(1L).orElseThrow().price;
            System.out.println("  Số lần gọi DB = " + service.dbLoadCount()
                    + " | nội dung cache = " + cache.getNativeCache()
                    + "\n  products::1 → cache = " + (cached == null ? "(trống)" : cached.price()) + ", DB = " + db
                    + (cached != null && cached.price().compareTo(db) != 0 ? "   ← STALE!" : ""));
        }
    }
}
