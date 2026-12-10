package com.example.springdata.bai6_flyway;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import javax.sql.DataSource;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationVersion;
import org.flywaydb.core.api.output.MigrateResult;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import com.zaxxer.hikari.HikariDataSource;
import com.zaxxer.hikari.HikariPoolMXBean;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

/**
 * Bài B.6 (giáo trình Mở rộng B, mục 4) – Flyway migration, index ghép, EXPLAIN, HikariCP
 *
 * Chạy:  ./chay.sh 6      (Windows: chay.bat 6)
 *
 * Quan sát:
 *  1. Lúc khởi động Flyway chạy V1, V2 (spring.flyway.target=2); bảng flyway_schema_history có version, checksum.
 *     Hibernate ddl-auto=validate: entity CustomerOrder khớp schema → app khởi động được.
 *  2. EXPLAIN ANALYZE (H2) trước khi có index: "tableScan", scanCount ≈ 50.000 dòng để lấy 20 dòng.
 *  3. Chạy migration V3 (CREATE INDEX ghép (customer_id, status, created_at DESC)) như khi deploy bản mới.
 *  4. EXPLAIN lại: dùng IDX_ORDERS_CUST_STATUS_CREATED, scanCount chỉ còn khoảng 50 (đúng các đơn của khách 41); thời gian chạy giảm rõ.
 *  5. Index KHÔNG giúp được khi: chỉ lọc cột thứ 2 (vi phạm leftmost prefix), hoặc bọc cột trong hàm/ép kiểu
 *     → scanCount lại ≈ 50.000 (đọc gần hết bảng), dù H2 có thể vẫn ghi tên index trong kế hoạch.
 *  6. HikariCP: pool 3 connection; giữ cả 3 → lần mượn thứ 4 lỗi sau connection-timeout 1000 ms
 *     ("Connection is not available, request timed out after ...").
 *
 * Lưu ý: định dạng EXPLAIN của H2 khác PostgreSQL. PostgreSQL: EXPLAIN ANALYZE in "Seq Scan" / "Index Scan",
 * "Rows Removed by Filter", "actual time" (xem bảng trong giáo trình). Ý tưởng đọc kế hoạch là như nhau.
 */
@SpringBootApplication
@EnableJpaRepositories(considerNestedRepositories = true)
public class Bai6App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai6App.class);
        app.setAdditionalProfiles("bai6");      // nạp application-bai6.yml (bật Flyway, ddl-auto=validate, pool nhỏ)
        app.run(args);
    }

    /** Entity ánh xạ vào bảng do Flyway tạo. ddl-auto=validate kiểm tra cột/kiểu khớp lúc khởi động. */
    @Entity(name = "CustomerOrder")
    @Table(name = "orders")
    public static class CustomerOrder {
        @Id Long id;
        @Column(name = "customer_id") Long customerId;
        String status;
        BigDecimal total;
        @Version Long version;
        @Column(name = "created_at") LocalDateTime createdAt;
        protected CustomerOrder() { }
    }

    public interface CustomerOrderRepo extends JpaRepository<CustomerOrder, Long> {
        long countByStatus(String status);
    }

    @Component
    public static class Demo implements CommandLineRunner {
        static final String QUERY = """
                SELECT id, total, created_at FROM orders
                WHERE customer_id = 41 AND status = 'PAID'
                ORDER BY created_at DESC LIMIT 20""";

        private final JdbcTemplate jdbc;
        private final Flyway flyway;
        private final CustomerOrderRepo repo;
        private final DataSource dataSource;

        Demo(JdbcTemplate jdbc, Flyway flyway, CustomerOrderRepo repo, DataSource dataSource) {
            this.jdbc = jdbc; this.flyway = flyway; this.repo = repo; this.dataSource = dataSource;
        }

        @Override
        public void run(String... args) throws Exception {
            System.out.println("=== 1. Flyway lúc khởi động (target = 2) ===");
            printHistory();
            System.out.println("  orders: " + repo.count() + " dòng, PAID: " + repo.countByStatus("PAID")
                    + "  (đọc qua JPA → ddl-auto=validate đã chấp nhận schema)");

            System.out.println("\n=== 2. EXPLAIN ANALYZE trước khi có index ===");
            System.out.println(indent(QUERY));
            explain(QUERY);
            long before = timeIt(QUERY);

            System.out.println("\n=== 3. Deploy bản mới: Flyway chạy migration V3 (tạo index) ===");
            MigrateResult result = Flyway.configure()
                    .configuration(flyway.getConfiguration())   // cùng datasource, locations
                    .target(MigrationVersion.LATEST)
                    .load()
                    .migrate();
            System.out.println("  đã chạy " + result.migrationsExecuted + " migration");
            printHistory();

            System.out.println("\n=== 4. EXPLAIN ANALYZE sau khi có index ===");
            explain(QUERY);
            long after = timeIt(QUERY);
            System.out.printf("  → 200 lần chạy: trước %d ms, sau %d ms%n", before, after);

            System.out.println("\n=== 5. Những cách viết làm index VÔ DỤNG ===");
            System.out.println("  5a. Chỉ lọc status (cột thứ 2 của index) → vi phạm leftmost prefix:");
            explain("SELECT id FROM orders WHERE status = 'PAID' ORDER BY created_at DESC LIMIT 20");
            System.out.println("  5b. Ép kiểu cột customer_id (giống so VARCHAR với số) → index không giúp được:");
            explain("SELECT id FROM orders WHERE CAST(customer_id AS VARCHAR) = '41' AND status = 'PAID'");
            System.out.println("  5c. Đúng tiền tố (customer_id) → vẫn dùng index:");
            explain("SELECT id FROM orders WHERE customer_id = 41");

            System.out.println("\n=== 6. HikariCP: hết connection trong pool ===");
            hikariDemo();
        }

        private void hikariDemo() throws SQLException {
            HikariDataSource hikari = dataSource.unwrap(HikariDataSource.class);
            HikariPoolMXBean pool = hikari.getHikariPoolMXBean();
            System.out.println("  pool " + hikari.getPoolName() + ": maximumPoolSize = " + hikari.getMaximumPoolSize()
                    + ", connectionTimeout = " + hikari.getConnectionTimeout() + " ms");
            List<Connection> held = new ArrayList<>();
            try {
                for (int i = 1; i <= 3; i++) {
                    held.add(dataSource.getConnection());     // giống 3 transaction dài đang giữ connection
                }
                System.out.println("  đang giữ 3 connection → active = " + pool.getActiveConnections()
                        + ", idle = " + pool.getIdleConnections());
                long start = System.nanoTime();
                try (Connection fourth = dataSource.getConnection()) {
                    System.out.println("  (không mong đợi) mượn được connection thứ 4");
                } catch (SQLException e) {
                    System.out.println("  request thứ 4 chờ " + (System.nanoTime() - start) / 1_000_000 + " ms rồi lỗi:");
                    System.out.println("    " + e.getClass().getSimpleName() + ": " + e.getMessage());
                }
            } finally {
                for (Connection c : held) c.close();          // trả connection về pool
            }
            System.out.println("  trả lại → active = " + pool.getActiveConnections() + ", idle = " + pool.getIdleConnections());
            System.out.println("  → sửa đúng: tìm ai giữ connection lâu (transaction dài, gọi HTTP trong transaction, open-in-view),"
                    + "\n    KHÔNG phải tăng pool lên 200. Metric: hikaricp_connections_pending.");
        }

        private void printHistory() {
            jdbc.queryForList("""
                    SELECT "installed_rank" AS rank, "version", "description", "checksum", "success"
                    FROM "flyway_schema_history" ORDER BY "installed_rank"
                    """).forEach(r -> System.out.println("  flyway_schema_history: " + r));
        }

        private void explain(String sql) {
            String plan = jdbc.queryForObject("EXPLAIN ANALYZE " + sql, String.class);
            System.out.println(indent(plan));
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("scanCount: (\\d+)").matcher(plan);
            long scanned = m.find() ? Long.parseLong(m.group(1)) : -1;
            String access = plan.contains("tableScan") ? "tableScan (quét toàn bảng)"
                    : plan.toUpperCase().contains("IDX_ORDERS_CUST_STATUS_CREATED") ? "idx_orders_cust_status_created"
                    : "khác";
            System.out.println("    → truy cập: " + access + " | đọc " + scanned + " dòng"
                    + (scanned > 10_000 ? "  ← gần như TOÀN BẢNG" : "  ← chỉ đọc phần cần"));
        }

        private long timeIt(String sql) {
            long start = System.nanoTime();
            for (int i = 0; i < 200; i++) jdbc.queryForList(sql);
            return (System.nanoTime() - start) / 1_000_000;
        }

        private static String indent(String text) {
            return "    " + text.replace("\n", "\n    ");
        }
    }
}
