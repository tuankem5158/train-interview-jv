package com.example.springdata.bai3_jpa;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

import org.hibernate.Session;
import org.hibernate.SessionFactory;
import org.hibernate.annotations.BatchSize;
import org.hibernate.stat.Statistics;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.SequenceGenerator;

/**
 * Bài B.3 – Hiệu năng JPA: N+1, fetch join, @EntityGraph, @BatchSize, bẫy phân trang, DTO projection, flush/clear
 *
 * Chạy:  ./chay.sh 3      (Windows: chay.bat 3)
 *
 * Quan sát (dữ liệu: 10 đơn hàng, mỗi đơn 3 item + 1 shipment; số câu SQL đếm bằng Hibernate Statistics):
 *  1. N+1: findAll() rồi duyệt o.getItems() → 1 + 10 = 11 câu SQL.
 *  2. join fetch → 1 câu.   3. @EntityGraph(attributePaths = "items") → 1 câu.
 *  4. @BatchSize(size = 5) trên collection shipments → 1 + 10/5 = 3 câu (dùng IN (...)).
 *  5. Phân trang + join fetch collection: log in cảnh báo HHH90003004 "applying in memory";
 *     SQL in ra KHÔNG có "fetch first ? rows" → Hibernate tải HẾT rồi cắt trang trong bộ nhớ.
 *     Cách sửa 2 câu: phân trang trên id (SQL có "fetch first ? rows only") rồi fetch theo "where id in (...)".
 *  6. DTO projection (select new OrderSummary(...)): 1 câu, 0 entity managed trong persistence context.
 *  7. Import 5.000 dòng: không clear → 5.000 entity nằm trong persistence context;
 *     flush() + clear() mỗi 50 dòng → còn 0, JDBC batch insert.
 */
@SpringBootApplication
@EnableJpaRepositories(considerNestedRepositories = true)
public class Bai3App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai3App.class);
        app.setAdditionalProfiles("bai3");          // nạp application-bai3.yml (bật Statistics, batch insert)
        app.run(args);
    }

    // ---------- Entity ----------
    @Entity(name = "Customer")
    public static class Customer {
        @Id @GeneratedValue Long id;
        String name;
        protected Customer() { }
        Customer(String name) { this.name = name; }
    }

    @Entity(name = "PurchaseOrder")
    public static class PurchaseOrder {
        @Id @GeneratedValue Long id;
        String status;
        BigDecimal total;

        @ManyToOne(fetch = FetchType.LAZY)
        Customer customer;

        @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)        // LAZY mặc định, KHÔNG có @BatchSize
        List<OrderItem> items = new ArrayList<>();

        @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
        @BatchSize(size = 5)                                              // nạp collection của 5 đơn một lúc
        List<Shipment> shipments = new ArrayList<>();

        protected PurchaseOrder() { }
        PurchaseOrder(Customer customer, String status, BigDecimal total) {
            this.customer = customer; this.status = status; this.total = total;
        }
    }

    @Entity(name = "OrderItem")
    public static class OrderItem {
        @Id @GeneratedValue Long id;
        String product;
        @ManyToOne(fetch = FetchType.LAZY) PurchaseOrder order;
        protected OrderItem() { }
        OrderItem(PurchaseOrder order, String product) { this.order = order; this.product = product; }
    }

    @Entity(name = "Shipment")
    public static class Shipment {
        @Id @GeneratedValue Long id;
        String carrier;
        @ManyToOne(fetch = FetchType.LAZY) PurchaseOrder order;
        protected Shipment() { }
        Shipment(PurchaseOrder order, String carrier) { this.order = order; this.carrier = carrier; }
    }

    /** Dùng cho mục 7. SEQUENCE + allocationSize: Hibernate biết id trước → gộp INSERT thành batch (IDENTITY thì không). */
    @Entity(name = "ImportRow")
    public static class ImportRow {
        @Id
        @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "import_seq")
        @SequenceGenerator(name = "import_seq", sequenceName = "import_seq", allocationSize = 50)
        Long id;
        String data;
        protected ImportRow() { }
        ImportRow(String data) { this.data = data; }
    }

    public interface CustomerRepo extends JpaRepository<Customer, Long> { }

    public interface OrderRepo extends JpaRepository<PurchaseOrder, Long> {
        @Query("select distinct o from PurchaseOrder o join fetch o.items")
        List<PurchaseOrder> findAllFetchItems();

        @EntityGraph(attributePaths = "items")                   // bản chất là LEFT JOIN FETCH
        @Query("select o from PurchaseOrder o")
        List<PurchaseOrder> findAllWithItemsGraph();

        // LỖI: phân trang + fetch collection
        @Query(value = "select o from PurchaseOrder o join fetch o.items order by o.id",
               countQuery = "select count(o) from PurchaseOrder o")
        Page<PurchaseOrder> findPageFetchItems(Pageable pageable);

        // SỬA: (1) phân trang trên id ...
        @Query(value = "select o.id from PurchaseOrder o order by o.id",
               countQuery = "select count(o) from PurchaseOrder o")
        Page<Long> findIdPage(Pageable pageable);

        // ... (2) fetch đầy đủ theo danh sách id
        @Query("select distinct o from PurchaseOrder o join fetch o.items where o.id in :ids order by o.id")
        List<PurchaseOrder> findWithItems(@Param("ids") List<Long> ids);

        @Query("""
               select new com.example.springdata.bai3_jpa.OrderSummary(o.id, c.name, o.total)
               from PurchaseOrder o join o.customer c
               order by o.id
               """)
        List<OrderSummary> findSummaries();
    }

    // ---------- Kịch bản ----------
    @Component
    public static class Demo implements CommandLineRunner {
        private final OrderRepo orderRepo;
        private final CustomerRepo customerRepo;
        private final TransactionTemplate tx;
        private final Statistics stats;
        private final LoggingSystem loggingSystem;

        @PersistenceContext
        private EntityManager em;                                 // proxy dùng chung, gắn với transaction hiện tại

        Demo(OrderRepo orderRepo, CustomerRepo customerRepo, TransactionTemplate tx,
             EntityManagerFactory emf, LoggingSystem loggingSystem) {
            this.orderRepo = orderRepo;
            this.customerRepo = customerRepo;
            this.tx = tx;
            this.stats = emf.unwrap(SessionFactory.class).getStatistics();
            this.loggingSystem = loggingSystem;
        }

        @Override
        public void run(String... args) {
            seed();

            System.out.println("=== 1. N+1: findAll() rồi truy cập collection LAZY ===");
            measure(() -> {
                List<PurchaseOrder> orders = orderRepo.findAll();                       // 1 câu
                int items = 0;
                for (PurchaseOrder o : orders) items += o.items.size();                // +1 câu cho MỖI đơn
                return orders.size() + " đơn, " + items + " item";
            });

            System.out.println("\n=== 2. join fetch trong JPQL ===");
            measure(() -> countItems(orderRepo.findAllFetchItems()));

            System.out.println("\n=== 3. @EntityGraph(attributePaths = \"items\") ===");
            measure(() -> countItems(orderRepo.findAllWithItemsGraph()));

            System.out.println("\n=== 4. @BatchSize(size = 5) trên collection shipments ===");
            measure(() -> {
                List<PurchaseOrder> orders = orderRepo.findAll();
                int n = 0;
                for (PurchaseOrder o : orders) n += o.shipments.size();               // nạp theo lô 5 đơn: IN (?,?,?,?,?)
                return orders.size() + " đơn, " + n + " shipment";
            });

            System.out.println("\n=== 5a. Bẫy: phân trang + join fetch collection (trang 0, size 3) ===");
            showSql(true);
            measure(() -> {
                Page<PurchaseOrder> page = orderRepo.findPageFetchItems(PageRequest.of(0, 3));
                return "trang có " + page.getNumberOfElements() + " đơn / tổng " + page.getTotalElements();
            });
            showSql(false);
            System.out.println("  → câu SELECT ... join ... KHÔNG có giới hạn dòng: tải hết rồi cắt trang trong bộ nhớ (bảng lớn → OOM).");

            System.out.println("\n=== 5b. Sửa: phân trang trên id, rồi fetch theo id ===");
            showSql(true);
            measure(() -> {
                Page<Long> ids = orderRepo.findIdPage(PageRequest.of(0, 3));          // SQL có giới hạn dòng (fetch first / offset)
                List<PurchaseOrder> orders = orderRepo.findWithItems(ids.getContent());
                return "ids = " + ids.getContent() + " → " + countItems(orders);
            });
            showSql(false);

            System.out.println("\n=== 6. DTO projection: select new OrderSummary(...) ===");
            measure(() -> {
                List<OrderSummary> list = orderRepo.findSummaries();
                int managed = em.unwrap(Session.class).getStatistics().getEntityCount();
                return list.size() + " DTO, ví dụ " + list.get(0) + "; entity managed trong context = " + managed;
            });

            System.out.println("\n=== 7. Import 5.000 dòng: persistence context và flush()/clear() ===");
            importRows(false);
            importRows(true);
            System.out.println("  → không clear: mọi entity nằm lại trong context (kèm snapshot dirty checking) → bộ nhớ tăng tuyến tính.");
        }

        private void importRows(boolean clearEvery50) {
            stats.clear();
            long start = System.nanoTime();
            int left = tx.execute(s -> {
                for (int i = 0; i < 5_000; i++) {
                    em.persist(new ImportRow("dòng " + i));
                    if (clearEvery50 && i % 50 == 49) {
                        em.flush();   // gửi batch INSERT xuống DB
                        em.clear();   // bỏ entity khỏi context, giải phóng bộ nhớ
                    }
                }
                return em.unwrap(Session.class).getStatistics().getEntityCount();   // đo TRƯỚC khi commit
            });
            System.out.printf("  %-28s entity trong context trước commit = %5d | INSERT = %d | prepared statement = %d | %d ms%n",
                    clearEvery50 ? "flush()+clear() mỗi 50 dòng:" : "không clear:",
                    left, stats.getEntityInsertCount(), stats.getPrepareStatementCount(),
                    (System.nanoTime() - start) / 1_000_000);
        }

        private String countItems(List<PurchaseOrder> orders) {
            return orders.size() + " đơn, " + orders.stream().mapToInt(o -> o.items.size()).sum() + " item";
        }

        /** Chạy body trong 1 transaction (read-only) và in số câu SQL đã gửi xuống DB. */
        private void measure(Supplier<String> body) {
            stats.clear();
            tx.setReadOnly(true);
            String result = tx.execute(s -> body.get());
            tx.setReadOnly(false);
            System.out.println("  kết quả: " + result);
            System.out.println("  SỐ CÂU SQL = " + stats.getPrepareStatementCount());
        }

        private void showSql(boolean on) {
            loggingSystem.setLogLevel("org.hibernate.SQL", on ? LogLevel.DEBUG : LogLevel.WARN);
        }

        private void seed() {
            tx.executeWithoutResult(s -> {
                List<Customer> customers = customerRepo.saveAll(List.of(new Customer("An"), new Customer("Bình"), new Customer("Chi")));
                for (int i = 1; i <= 10; i++) {
                    PurchaseOrder o = new PurchaseOrder(customers.get(i % 3), "PAID", BigDecimal.valueOf(100L * i));
                    for (int k = 1; k <= 3; k++) o.items.add(new OrderItem(o, "SP-" + i + "-" + k));
                    o.shipments.add(new Shipment(o, i % 2 == 0 ? "GHN" : "GHTK"));
                    orderRepo.save(o);
                }
            });
        }
    }
}
