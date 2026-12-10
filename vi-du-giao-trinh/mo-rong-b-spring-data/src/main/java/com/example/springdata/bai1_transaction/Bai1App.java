package com.example.springdata.bai1_transaction;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.UnexpectedRollbackException;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Bài B.1 – @Transactional chuyên sâu: Propagation, Rollback rules, rollback-only, self-invocation, AFTER_COMMIT
 *
 * Chạy:  ./chay.sh 1      (Windows: chay.bat 1)
 *
 * Quan sát:
 *  1. REQUIRED vs REQUIRES_NEW: transaction chính rollback → audit REQUIRED mất theo,
 *     audit REQUIRES_NEW vẫn còn (nó commit riêng trên connection thứ 2).
 *  2. Rollback rules: checked exception (PaymentCheckedException) → Spring vẫn COMMIT;
 *     thêm rollbackFor = Exception.class → rollback.
 *  3. Bẫy rollback-only: bước con REQUIRED ném RuntimeException, cha catch nuốt lỗi
 *     → lúc commit ném UnexpectedRollbackException, KHÔNG dòng nào được lưu.
 *     Đổi bước con sang REQUIRES_NEW → cha commit bình thường, chỉ bước con rollback.
 *  4. Self-invocation: gọi this.saveThenFail() → không qua proxy → không có transaction
 *     (isActualTransactionActive = false) → 2 dòng đã lưu dù method ném lỗi.
 *  5. @TransactionalEventListener(AFTER_COMMIT): "gửi email" chỉ chạy khi commit thành công;
 *     @EventListener thường chạy ngay, kể cả khi transaction sau đó rollback.
 *
 * Sau mỗi tình huống chương trình in trạng thái DB (bảng orders, audit_log).
 * @EnableJpaRepositories(considerNestedRepositories = true): cho phép khai báo repository
 * lồng trong class này (mặc định Spring Data chỉ tìm interface top-level).
 */
@SpringBootApplication
@EnableJpaRepositories(considerNestedRepositories = true)
public class Bai1App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai1App.class);
        app.setAdditionalProfiles("bai1");          // nạp thêm application-bai1.yml (nếu có)
        app.run(args);
    }

    // ---------- Entity & repository ----------
    @Entity
    @Table(name = "orders")
    public static class OrderRow {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
        String note;
        protected OrderRow() { }
        OrderRow(String note) { this.note = note; }
    }

    @Entity
    @Table(name = "audit_log")
    public static class AuditLog {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
        String message;
        protected AuditLog() { }
        AuditLog(String message) { this.message = message; }
    }

    public interface OrderRepo extends JpaRepository<OrderRow, Long> { }
    public interface AuditRepo extends JpaRepository<AuditLog, Long> { }

    /** Exception nghiệp vụ kiểu CHECKED (kế thừa Exception, không phải RuntimeException). */
    public static class PaymentCheckedException extends Exception {
        PaymentCheckedException(String msg) { super(msg); }
    }

    public record OrderPlaced(String note) { }

    // ---------- Bean KHÁC để lời gọi đi qua proxy ----------
    @Service
    public static class AuditService {
        private final AuditRepo auditRepo;
        AuditService(AuditRepo auditRepo) { this.auditRepo = auditRepo; }

        @Transactional                                         // REQUIRED (mặc định): tham gia transaction đang có
        public void logJoin(String msg) { auditRepo.save(new AuditLog(msg)); }

        @Transactional(propagation = Propagation.REQUIRES_NEW) // treo transaction ngoài, mở transaction mới
        public void logNew(String msg) { auditRepo.save(new AuditLog(msg)); }
    }

    @Service
    public static class InnerStep {
        private final OrderRepo orderRepo;
        InnerStep(OrderRepo orderRepo) { this.orderRepo = orderRepo; }

        @Transactional                                         // REQUIRED: dùng chung transaction của cha
        public void failRequired() {
            orderRepo.save(new OrderRow("bước con (REQUIRED)"));
            throw new IllegalStateException("bước con lỗi");
        }

        @Transactional(propagation = Propagation.REQUIRES_NEW) // transaction riêng: lỗi chỉ rollback phần con
        public void failRequiresNew() {
            orderRepo.save(new OrderRow("bước con (REQUIRES_NEW)"));
            throw new IllegalStateException("bước con lỗi");
        }
    }

    @Service
    public static class OrderService {
        private final OrderRepo orderRepo;
        private final AuditService audit;
        private final InnerStep inner;
        private final ApplicationEventPublisher events;

        OrderService(OrderRepo orderRepo, AuditService audit, InnerStep inner, ApplicationEventPublisher events) {
            this.orderRepo = orderRepo;
            this.audit = audit;
            this.inner = inner;
            this.events = events;
        }

        // 1. REQUIRED vs REQUIRES_NEW
        @Transactional
        public void payAndFail() {
            orderRepo.save(new OrderRow("đơn A"));
            audit.logJoin("audit REQUIRED: thanh toán đơn A lỗi");
            audit.logNew("audit REQUIRES_NEW: thanh toán đơn A lỗi");
            throw new IllegalStateException("cổng thanh toán từ chối");   // RuntimeException → rollback transaction chính
        }

        // 2. Rollback rules
        @Transactional
        public void checkedDefault() throws PaymentCheckedException {
            orderRepo.save(new OrderRow("đơn B (checked, mặc định)"));
            throw new PaymentCheckedException("số dư không đủ");          // checked → Spring vẫn COMMIT!
        }

        @Transactional(rollbackFor = Exception.class)
        public void checkedRollbackFor() throws PaymentCheckedException {
            orderRepo.save(new OrderRow("đơn C (checked, rollbackFor)"));
            throw new PaymentCheckedException("số dư không đủ");
        }

        // 3. Bẫy rollback-only
        @Transactional
        public void parentSwallowsRequired() {
            orderRepo.save(new OrderRow("đơn cha"));
            try {
                inner.failRequired();          // proxy của bước con đánh dấu transaction CHUNG là rollback-only
            } catch (RuntimeException e) {
                System.out.println("  cha bắt lỗi \"" + e.getMessage() + "\" và chạy tiếp, tưởng sẽ commit được...");
            }
        }

        @Transactional
        public void parentSwallowsRequiresNew() {
            orderRepo.save(new OrderRow("đơn cha"));
            try {
                inner.failRequiresNew();       // chỉ transaction riêng của bước con bị rollback
            } catch (RuntimeException e) {
                System.out.println("  cha bắt lỗi \"" + e.getMessage() + "\" và chạy tiếp");
            }
        }

        // 4. Self-invocation
        public void callSelf() {
            this.saveThenFail();               // "this" là object thật, KHÔNG phải proxy → @Transactional bị bỏ qua
        }

        @Transactional
        public void saveThenFail() {
            System.out.println("  trong saveThenFail(): có transaction? "
                    + TransactionSynchronizationManager.isActualTransactionActive());
            orderRepo.save(new OrderRow("đơn D dòng 1"));  // không có transaction ngoài → mỗi save() tự commit
            orderRepo.save(new OrderRow("đơn D dòng 2"));
            throw new IllegalStateException("lỗi sau khi đã lưu 2 dòng");
        }

        // 5. Side effect sau commit
        @Transactional
        public void placeWithEvent(String note, boolean fail) {
            orderRepo.save(new OrderRow(note));
            events.publishEvent(new OrderPlaced(note));
            if (fail) throw new IllegalStateException("lỗi sau khi publish event");
        }
    }

    @Component
    public static class EmailListener {
        @EventListener                                         // chạy NGAY khi publish, trong transaction
        void immediately(OrderPlaced e) {
            System.out.println("  [@EventListener]                  chạy ngay: đã \"gửi\" email cho " + e.note());
        }

        @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)   // chỉ chạy nếu commit OK
        void afterCommit(OrderPlaced e) {
            System.out.println("  [@TransactionalEventListener AFTER_COMMIT] gửi email xác nhận cho " + e.note());
        }
    }

    // ---------- Kịch bản ----------
    @Component
    public static class Demo implements CommandLineRunner {
        private final OrderService orderService;
        private final OrderRepo orderRepo;
        private final AuditRepo auditRepo;

        Demo(OrderService orderService, OrderRepo orderRepo, AuditRepo auditRepo) {
            this.orderService = orderService;
            this.orderRepo = orderRepo;
            this.auditRepo = auditRepo;
        }

        @Override
        public void run(String... args) {
            System.out.println("=== 1. REQUIRED vs REQUIRES_NEW (audit log phải sống sót khi transaction chính rollback) ===");
            reset();
            tryRun(orderService::payAndFail);
            printDb();
            System.out.println("  → đơn A và audit REQUIRED bị rollback cùng transaction chính; audit REQUIRES_NEW đã commit riêng.");

            System.out.println("\n=== 2. Rollback rules: checked exception KHÔNG rollback mặc định ===");
            reset();
            System.out.println("  đơn B – @Transactional mặc định:");
            tryRun(() -> { try { orderService.checkedDefault(); } catch (PaymentCheckedException e) { throw new RuntimeException(e); } });
            System.out.println("  đơn C – @Transactional(rollbackFor = Exception.class):");
            tryRun(() -> { try { orderService.checkedRollbackFor(); } catch (PaymentCheckedException e) { throw new RuntimeException(e); } });
            printDb();
            System.out.println("  → đơn B vẫn được COMMIT dù method ném lỗi; đơn C (rollbackFor = Exception.class) bị rollback.");

            System.out.println("\n=== 3a. Bẫy rollback-only: bước con REQUIRED lỗi, cha nuốt lỗi ===");
            reset();
            tryRun(orderService::parentSwallowsRequired);
            printDb();
            System.out.println("  → UnexpectedRollbackException: cả đơn cha cũng mất, vì transaction chung đã bị đánh dấu rollback-only.");

            System.out.println("\n=== 3b. Sửa: bước con REQUIRES_NEW ===");
            reset();
            tryRun(orderService::parentSwallowsRequiresNew);
            printDb();
            System.out.println("  → cha commit được; chỉ dòng của bước con bị rollback.");

            System.out.println("\n=== 4. Self-invocation: gọi this.saveThenFail() bỏ qua proxy ===");
            reset();
            tryRun(orderService::callSelf);
            printDb();
            System.out.println("  So sánh: gọi saveThenFail() qua proxy (từ bean khác):");
            reset();
            tryRun(orderService::saveThenFail);
            printDb();
            System.out.println("  → qua proxy: có transaction, lỗi → rollback cả 2 dòng. Qua this: không transaction, 2 dòng còn lại.");

            System.out.println("\n=== 5. Side effect sau commit: @TransactionalEventListener(AFTER_COMMIT) ===");
            reset();
            System.out.println("  5a. Transaction commit thành công:");
            tryRun(() -> orderService.placeWithEvent("đơn E", false));
            System.out.println("  5b. Transaction rollback:");
            tryRun(() -> orderService.placeWithEvent("đơn F", true));
            printDb();
            System.out.println("  → @EventListener đã \"gửi email\" cho đơn F không tồn tại; AFTER_COMMIT thì không."
                    + "\n    (AFTER_COMMIT chạy trong bộ nhớ: app chết ngay sau commit là mất → cần outbox, xem Bài 5)");
        }

        private void tryRun(Runnable action) {
            try {
                action.run();
                System.out.println("  kết quả: method chạy xong, không exception");
            } catch (UnexpectedRollbackException e) {
                System.out.println("  kết quả: UnexpectedRollbackException – " + e.getMessage());
            } catch (RuntimeException e) {
                Throwable cause = e.getCause() instanceof PaymentCheckedException ? e.getCause() : e;
                System.out.println("  kết quả: " + cause.getClass().getSimpleName() + " – " + cause.getMessage());
            }
        }

        private void reset() {
            orderRepo.deleteAllInBatch();
            auditRepo.deleteAllInBatch();
        }

        private void printDb() {
            List<String> orders = orderRepo.findAll().stream().map(o -> o.note).toList();
            List<String> audits = auditRepo.findAll().stream().map(a -> a.message).toList();
            System.out.println("  DB → orders    = " + orders);
            System.out.println("       audit_log = " + audits);
        }
    }
}
