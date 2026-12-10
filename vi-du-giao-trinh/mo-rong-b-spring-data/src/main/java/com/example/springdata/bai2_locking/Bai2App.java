package com.example.springdata.bai2_locking;

import java.util.Optional;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.QueryHints;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.data.repository.query.Param;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.LockModeType;
import jakarta.persistence.QueryHint;
import jakarta.persistence.Version;

/**
 * Bài B.2 – Tranh chấp dữ liệu: lost update, khóa lạc quan (@Version), khóa bi quan (FOR UPDATE), atomic update
 *
 * Chạy:  ./chay.sh 2      (Windows: chay.bat 2)
 *
 * Quan sát (mỗi kịch bản: 2 thread A và B cùng mua MÓN CUỐI CÙNG, stock ban đầu = 1):
 *  1. Không khóa (read-check-write): cả A và B đều đọc stock = 1, đều "mua OK"
 *     → bán 2 vé cho 1 chỗ (oversell), stock cuối = 0 → lost update.
 *  2. @Version (optimistic): SQL UPDATE có "where id=? and version=?"; B commit sau bị
 *     ObjectOptimisticLockingFailureException → retry NGOÀI transaction → đọc lại stock = 0 → hết hàng.
 *  3. PESSIMISTIC_WRITE (SELECT ... FOR UPDATE): B bị CHẶN chờ A commit (in số ms đã chờ),
 *     sau đó đọc được stock = 0 → hết hàng. Không cần retry.
 *  4. Atomic conditional UPDATE ... WHERE stock >= 1: B chờ khóa dòng rồi cập nhật 0 dòng → hết hàng.
 *  Mỗi kịch bản in "đã bán" và "stock cuối". Chỉ kịch bản 1 bán 2.
 *
 * Thứ tự giữa 2 thread được ép bằng CountDownLatch để kết quả lặp lại được mỗi lần chạy
 * (thực tế race condition xảy ra ngẫu nhiên, nên rất khó tái hiện khi test thủ công).
 */
@SpringBootApplication
@EnableJpaRepositories(considerNestedRepositories = true)
public class Bai2App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai2App.class);
        app.setAdditionalProfiles("bai2");
        app.run(args);
    }

    // ---------- Entity ----------
    /** Không có @Version: dùng cho kịch bản 1, 3, 4. */
    @Entity(name = "Ticket")      // đặt tên entity rõ ràng vì class lồng có tên "Bai2App$Ticket"
    public static class Ticket {
        @Id Long id;
        String name;
        int stock;
        protected Ticket() { }
        Ticket(Long id, String name, int stock) { this.id = id; this.name = name; this.stock = stock; }
    }

    /** Có @Version: Hibernate tự tăng version mỗi lần UPDATE và kiểm tra version cũ trong WHERE. */
    @Entity(name = "VersionedTicket")
    public static class VersionedTicket {
        @Id Long id;
        String name;
        int stock;
        @Version Long version;
        protected VersionedTicket() { }
        VersionedTicket(Long id, String name, int stock) { this.id = id; this.name = name; this.stock = stock; }
    }

    public interface TicketRepo extends JpaRepository<Ticket, Long> {
        @Lock(LockModeType.PESSIMISTIC_WRITE)                                              // SELECT ... FOR UPDATE
        @QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "3000"))  // không chờ vô hạn
        @Query("select t from Ticket t where t.id = :id")
        Optional<Ticket> findForUpdate(@Param("id") Long id);

        @Modifying
        @Query("update Ticket t set t.stock = t.stock - :qty where t.id = :id and t.stock >= :qty")
        int decreaseStock(@Param("id") Long id, @Param("qty") int qty);
    }

    public interface VersionedTicketRepo extends JpaRepository<VersionedTicket, Long> { }

    // ---------- Kịch bản ----------
    @Component
    public static class Demo implements CommandLineRunner {
        private final TicketRepo ticketRepo;
        private final VersionedTicketRepo versionedRepo;
        private final TransactionTemplate tx;
        private final LoggingSystem loggingSystem;
        private final ExecutorService pool = Executors.newFixedThreadPool(2);

        Demo(TicketRepo ticketRepo, VersionedTicketRepo versionedRepo, TransactionTemplate tx, LoggingSystem loggingSystem) {
            this.ticketRepo = ticketRepo;
            this.versionedRepo = versionedRepo;
            this.tx = tx;
            this.loggingSystem = loggingSystem;
        }

        @Override
        public void run(String... args) throws Exception {
            try {
                noLock();
                optimistic();
                pessimistic();
                atomicUpdate();
            } finally {
                pool.shutdownNow();
            }
        }

        // 1. Không khóa: đọc → kiểm tra → ghi
        private void noLock() throws Exception {
            System.out.println("=== 1. Không khóa (read-check-write) → lost update / oversell ===");
            ticketRepo.save(new Ticket(1L, "Vé concert", 1));
            CountDownLatch bothRead = new CountDownLatch(2);
            CountDownLatch aCommitted = new CountDownLatch(1);

            Future<String> a = pool.submit(() -> {
                try {
                    return tx.execute(s -> {
                        Ticket t = ticketRepo.findById(1L).orElseThrow();
                        say("A", "đọc stock = " + t.stock);
                        bothRead.countDown();
                        await(bothRead);                     // chờ B cũng đọc xong → cả 2 cùng thấy stock = 1
                        if (t.stock <= 0) return "hết hàng";
                        t.stock = t.stock - 1;               // dirty checking → UPDATE ticket SET stock = 0
                        return "mua OK";
                    });
                } finally {
                    aCommitted.countDown();
                }
            });
            Future<String> b = pool.submit(() -> tx.execute(s -> {
                Ticket t = ticketRepo.findById(1L).orElseThrow();
                say("B", "đọc stock = " + t.stock);
                bothRead.countDown();
                await(bothRead);
                await(aCommitted);                           // ghi SAU khi A đã commit
                if (t.stock <= 0) return "hết hàng";         // vẫn là giá trị cũ = 1 → qua kiểm tra
                t.stock = t.stock - 1;
                return "mua OK";
            }));
            report(a, b, () -> ticketRepo.findById(1L).orElseThrow().stock);
            System.out.println("  → 1 vé nhưng bán cho 2 người: lần trừ của A bị B ghi đè (lost update).");
        }

        // 2. Optimistic locking với @Version + retry bao ngoài transaction
        private void optimistic() throws Exception {
            System.out.println("\n=== 2. Khóa lạc quan (@Version) + retry ===");
            versionedRepo.save(new VersionedTicket(1L, "Vé concert", 1));
            CountDownLatch bothRead = new CountDownLatch(2);
            CountDownLatch aCommitted = new CountDownLatch(1);
            loggingSystem.setLogLevel("org.hibernate.SQL", LogLevel.DEBUG);   // in SQL để thấy điều kiện version

            Future<String> a = pool.submit(() -> {
                try {
                    return buyVersioned("A", 1, bothRead, null);
                } finally {
                    aCommitted.countDown();
                }
            });
            Future<String> b = pool.submit(() -> {
                // Retry BAO NGOÀI transaction: mỗi lần thử là một transaction mới, đọc lại dữ liệu mới.
                for (int attempt = 1; attempt <= 3; attempt++) {
                    try {
                        return buyVersioned("B", attempt, attempt == 1 ? bothRead : null, attempt == 1 ? aCommitted : null);
                    } catch (ObjectOptimisticLockingFailureException e) {
                        say("B", "commit thất bại: " + e.getClass().getSimpleName() + " → retry lần " + (attempt + 1));
                    }
                }
                return "bỏ cuộc sau 3 lần";
            });
            report(a, b, () -> versionedRepo.findById(1L).orElseThrow().stock);
            loggingSystem.setLogLevel("org.hibernate.SQL", LogLevel.WARN);
            System.out.println("  → UPDATE của B có \"version=?\" cũ → 0 dòng bị ảnh hưởng → exception; retry đọc stock = 0 → hết hàng.");
        }

        private String buyVersioned(String who, int attempt, CountDownLatch bothRead, CountDownLatch waitBeforeWrite) {
            return tx.execute(s -> {
                VersionedTicket t = versionedRepo.findById(1L).orElseThrow();
                say(who, "(lần " + attempt + ") đọc stock = " + t.stock + ", version = " + t.version);
                if (bothRead != null) { bothRead.countDown(); await(bothRead); }
                if (waitBeforeWrite != null) await(waitBeforeWrite);
                if (t.stock <= 0) return "hết hàng";
                t.stock = t.stock - 1;
                return "mua OK";
            });
        }

        // 3. Pessimistic locking: SELECT ... FOR UPDATE
        private void pessimistic() throws Exception {
            System.out.println("\n=== 3. Khóa bi quan (PESSIMISTIC_WRITE = SELECT ... FOR UPDATE) ===");
            ticketRepo.save(new Ticket(1L, "Vé concert", 1));
            CountDownLatch aLocked = new CountDownLatch(1);

            Future<String> a = pool.submit(() -> tx.execute(s -> {
                Ticket t = ticketRepo.findForUpdate(1L).orElseThrow();
                say("A", "khóa dòng, đọc stock = " + t.stock + "; xử lý mất 500 ms...");
                aLocked.countDown();
                sleep(500);
                if (t.stock <= 0) return "hết hàng";
                t.stock = t.stock - 1;
                return "mua OK";
            }));
            Future<String> b = pool.submit(() -> {
                await(aLocked);
                long start = System.nanoTime();
                return tx.execute(s -> {
                    say("B", "SELECT ... FOR UPDATE (dòng đang bị A khóa)...");
                    Ticket t = ticketRepo.findForUpdate(1L).orElseThrow();
                    say("B", "đã chờ " + (System.nanoTime() - start) / 1_000_000 + " ms, đọc stock = " + t.stock);
                    if (t.stock <= 0) return "hết hàng";
                    t.stock = t.stock - 1;
                    return "mua OK";
                });
            });
            report(a, b, () -> ticketRepo.findById(1L).orElseThrow().stock);
            System.out.println("  → B không đọc được giá trị cũ: phải chờ A commit rồi mới đọc. Đổi lại: thread bị chặn, nguy cơ deadlock.");
        }

        // 4. Atomic conditional update
        private void atomicUpdate() throws Exception {
            System.out.println("\n=== 4. Atomic conditional UPDATE ... WHERE stock >= :qty ===");
            ticketRepo.save(new Ticket(1L, "Vé concert", 1));
            CountDownLatch aUpdated = new CountDownLatch(1);

            Future<String> a = pool.submit(() -> tx.execute(s -> {
                int rows = ticketRepo.decreaseStock(1L, 1);
                say("A", "UPDATE ... WHERE stock >= 1 → " + rows + " dòng (chưa commit, giữ 300 ms)");
                aUpdated.countDown();
                sleep(300);
                return rows == 1 ? "mua OK" : "hết hàng";
            }));
            Future<String> b = pool.submit(() -> {
                await(aUpdated);
                return tx.execute(s -> {
                    int rows = ticketRepo.decreaseStock(1L, 1);      // chờ khóa dòng của A, rồi kiểm tra lại điều kiện
                    say("B", "UPDATE ... WHERE stock >= 1 → " + rows + " dòng");
                    return rows == 1 ? "mua OK" : "hết hàng";
                });
            });
            report(a, b, () -> ticketRepo.findById(1L).orElseThrow().stock);
            System.out.println("  → một câu SQL, DB tự đảm bảo; 0 dòng bị ảnh hưởng = hết hàng. Đơn giản và nhanh nhất cho trừ kho.");
        }

        // ---------- tiện ích ----------
        private void report(Future<String> a, Future<String> b, Callable<Integer> finalStock) throws Exception {
            String ra = a.get(15, TimeUnit.SECONDS);
            String rb = b.get(15, TimeUnit.SECONDS);
            int sold = ("mua OK".equals(ra) ? 1 : 0) + ("mua OK".equals(rb) ? 1 : 0);
            System.out.println("  Kết quả: A = " + ra + ", B = " + rb);
            System.out.println("  ĐÃ BÁN = " + sold + " | stock cuối = " + finalStock.call()
                    + (sold > 1 ? "   ← OVERSELL!" : "   ← đúng"));
        }

        private static void say(String who, String msg) {
            System.out.println("  [" + who + "] " + msg);
        }

        private static void await(CountDownLatch latch) {
            try {
                if (!latch.await(10, TimeUnit.SECONDS)) throw new IllegalStateException("chờ quá lâu");
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(e);
            }
        }

        private static void sleep(long ms) {
            try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }
}
