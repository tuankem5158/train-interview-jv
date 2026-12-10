package com.example.springdata.bai5_outbox;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * Bài B.5 (giáo trình Mở rộng B, mục 6) – Outbox pattern, consumer idempotent, retry + Dead Letter Topic
 * (mô phỏng trong 1 process, KHÔNG cần Kafka: "broker" là một List chia 3 partition trong bộ nhớ)
 *
 * Chạy:  ./chay.sh 5      (Windows: chay.bat 5)
 *
 * Quan sát:
 *  1. placeOrder ghi đơn + dòng outbox trong CÙNG 1 transaction: đơn của Bình lỗi → không có đơn,
 *     cũng không có event (không có event "ma"); đơn thành công luôn có event chờ gửi.
 *  2. Relay đọc outbox chưa gửi, publish sang broker. Lần 1 relay "chết" sau khi gửi 2 message,
 *     TRƯỚC khi đánh dấu sent_at → lần 2 gửi lại → broker có message TRÙNG (at-least-once).
 *  3. Cùng key (orderId) → cùng partition; mỗi partition có offset tăng dần.
 *  4. Consumer idempotent: INSERT event_id vào processed_message (PRIMARY KEY) cùng transaction với nghiệp vụ;
 *     bản trùng bị DuplicateKeyException → bỏ qua → mỗi đơn chỉ có 1 hóa đơn.
 *  5. Message hỏng (amount âm – poison pill): retry 3 lần có backoff, rồi chuyển sang DLT
 *     để partition không bị kẹt. Các message sau vẫn được xử lý.
 */
@SpringBootApplication
@EnableJpaRepositories(considerNestedRepositories = true)
public class Bai5App {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(Bai5App.class);
        app.setAdditionalProfiles("bai5");
        app.run(args);
    }

    // ---------- Entity ----------
    @Entity(name = "ShopOrder")
    public static class ShopOrder {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
        String customer;
        BigDecimal amount;
        protected ShopOrder() { }
        ShopOrder(String customer, BigDecimal amount) { this.customer = customer; this.amount = amount; }
    }

    @Entity(name = "OutboxEvent")
    public static class OutboxEvent {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
        String eventId;          // UUID – consumer dùng để chống trùng
        String topic;
        String aggregateId;      // dùng làm key Kafka → cùng đơn cùng partition
        String payload;
        Instant sentAt;          // null = chưa gửi
        protected OutboxEvent() { }
        OutboxEvent(String topic, String aggregateId, String payload) {
            this.eventId = UUID.randomUUID().toString().substring(0, 8);
            this.topic = topic; this.aggregateId = aggregateId; this.payload = payload;
        }
    }

    @Entity(name = "Invoice")
    public static class Invoice {
        @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
        Long orderId;
        BigDecimal amount;
        protected Invoice() { }
        Invoice(Long orderId, BigDecimal amount) { this.orderId = orderId; this.amount = amount; }
    }

    /** Bảng chống trùng của consumer. PRIMARY KEY(event_id): DB chặn trùng, không cần "exists" trong code. */
    @Entity(name = "ProcessedMessage")
    public static class ProcessedMessage {
        @Id @Column(name = "event_id") String eventId;
        Instant processedAt;
        protected ProcessedMessage() { }
    }

    public interface OrderRepo extends JpaRepository<ShopOrder, Long> { }
    public interface InvoiceRepo extends JpaRepository<Invoice, Long> { }
    public interface OutboxRepo extends JpaRepository<OutboxEvent, Long> {
        // Production (PostgreSQL, nhiều pod): SELECT ... WHERE sent_at IS NULL ORDER BY id LIMIT 100 FOR UPDATE SKIP LOCKED
        List<OutboxEvent> findBySentAtIsNullOrderById();
    }

    // ---------- "Broker" trong bộ nhớ ----------
    public record Message(String topic, String key, int partition, long offset, String eventId, String payload) { }

    @Component
    public static class InMemoryBroker {
        static final int PARTITIONS = 3;
        final Map<Integer, List<Message>> partitions = new HashMap<>();
        final List<String> deadLetterTopic = new ArrayList<>();      // "order-events.DLT"

        InMemoryBroker() {
            for (int p = 0; p < PARTITIONS; p++) partitions.put(p, new ArrayList<>());
        }

        void send(String topic, String key, String eventId, String payload) {
            int p = Math.floorMod(key.hashCode(), PARTITIONS);         // cùng key → cùng partition
            List<Message> log = partitions.get(p);
            Message m = new Message(topic, key, p, log.size(), eventId, payload);
            log.add(m);                                                  // append-only log
            System.out.println("    [broker] " + topic + " key=" + key + " → partition " + p + ", offset " + m.offset()
                    + "  eventId=" + eventId);
        }
    }

    // ---------- Producer side ----------
    @Service
    public static class OrderService {
        private final OrderRepo orderRepo;
        private final OutboxRepo outboxRepo;
        OrderService(OrderRepo orderRepo, OutboxRepo outboxRepo) { this.orderRepo = orderRepo; this.outboxRepo = outboxRepo; }

        @Transactional
        public void placeOrder(String customer, BigDecimal amount, boolean failAfterOutbox) {
            ShopOrder order = orderRepo.save(new ShopOrder(customer, amount));
            outboxRepo.save(new OutboxEvent("order-events", order.id.toString(),
                    "orderId=" + order.id + ";customer=" + customer + ";amount=" + amount));
            if (failAfterOutbox) throw new IllegalStateException("lỗi sau khi ghi outbox");
            // cả 2 INSERT commit hoặc rollback cùng nhau
        }
    }

    @Service
    public static class OutboxRelay {
        private final OutboxRepo outboxRepo;
        private final InMemoryBroker broker;
        OutboxRelay(OutboxRepo outboxRepo, InMemoryBroker broker) { this.outboxRepo = outboxRepo; this.broker = broker; }

        /** Production: @Scheduled(fixedDelay = 1000). crashAfter >= 0: giả lập process chết sau khi gửi N message. */
        @Transactional
        public void relayOnce(int crashAfter) {
            List<OutboxEvent> unsent = outboxRepo.findBySentAtIsNullOrderById();
            System.out.println("    [relay] có " + unsent.size() + " event chưa gửi");
            int sent = 0;
            for (OutboxEvent e : unsent) {
                if (sent == crashAfter) throw new IllegalStateException("relay chết trước khi đánh dấu sent_at");
                broker.send(e.topic, e.aggregateId, e.eventId, e.payload);   // thật: kafka.send(...).join()
                e.sentAt = Instant.now();                                    // chỉ thành sự thật khi COMMIT
                sent++;
            }
        }
    }

    // ---------- Consumer side ----------
    @Component
    public static class InvoiceConsumer {
        static final int MAX_ATTEMPTS = 3;
        private final JdbcTemplate jdbc;
        private final InvoiceRepo invoiceRepo;
        private final TransactionTemplate tx;
        private final InMemoryBroker broker;
        private final Map<Integer, Long> committedOffsets = new HashMap<>();   // offset đã commit của group "billing"

        InvoiceConsumer(JdbcTemplate jdbc, InvoiceRepo invoiceRepo, TransactionTemplate tx, InMemoryBroker broker) {
            this.jdbc = jdbc; this.invoiceRepo = invoiceRepo; this.tx = tx; this.broker = broker;
        }

        void pollAll() {
            for (int p = 0; p < InMemoryBroker.PARTITIONS; p++) {
                List<Message> log = broker.partitions.get(p);
                long from = committedOffsets.getOrDefault(p, 0L);
                for (long off = from; off < log.size(); off++) {
                    handleWithRetry(log.get((int) off));
                    committedOffsets.put(p, off + 1);          // xử lý XONG mới commit offset → at-least-once
                }
            }
        }

        private void handleWithRetry(Message m) {
            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
                try {
                    String result = tx.execute(s -> handle(m));
                    System.out.println("    [consumer] p" + m.partition() + "@" + m.offset() + " eventId=" + m.eventId() + " → " + result);
                    return;
                } catch (DuplicateKeyException dup) {
                    System.out.println("    [consumer] p" + m.partition() + "@" + m.offset() + " eventId=" + m.eventId()
                            + " → TRÙNG (đã có trong processed_message) → bỏ qua");
                    return;
                } catch (RuntimeException ex) {
                    long backoff = 50L * (1L << (attempt - 1));    // 50, 100, 200 ms (thật: 1s, 2s, 4s)
                    System.out.println("    [consumer] p" + m.partition() + "@" + m.offset() + " lần " + attempt + "/" + MAX_ATTEMPTS
                            + " lỗi: " + ex.getMessage() + (attempt < MAX_ATTEMPTS ? " → chờ " + backoff + " ms rồi retry" : ""));
                    if (attempt < MAX_ATTEMPTS) sleep(backoff);
                }
            }
            broker.deadLetterTopic.add(m.eventId() + " | " + m.payload());
            System.out.println("    [consumer] → chuyển sang order-events.DLT, đi tiếp message sau (partition không bị kẹt)");
        }

        /** Chạy trong 1 transaction: INSERT chống trùng + nghiệp vụ. Lỗi → rollback cả hai → retry được. */
        private String handle(Message m) {
            jdbc.update("insert into processed_message(event_id, processed_at) values (?, ?)", m.eventId(), Instant.now());
            Map<String, String> f = parse(m.payload());
            BigDecimal amount = new BigDecimal(f.get("amount"));
            if (amount.signum() < 0) throw new IllegalArgumentException("amount âm: " + amount);
            invoiceRepo.save(new Invoice(Long.valueOf(f.get("orderId")), amount));
            return "tạo hóa đơn cho đơn " + f.get("orderId") + " (" + f.get("customer") + ")";
        }

        private static Map<String, String> parse(String payload) {
            Map<String, String> map = new HashMap<>();
            for (String kv : payload.split(";")) {
                String[] p = kv.split("=", 2);
                map.put(p[0], p[1]);
            }
            return map;
        }

        private static void sleep(long ms) {
            try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
    }

    // ---------- Kịch bản ----------
    @Component
    public static class Demo implements CommandLineRunner {
        private final OrderService orderService;
        private final OutboxRelay relay;
        private final InvoiceConsumer consumer;
        private final InMemoryBroker broker;
        private final JdbcTemplate jdbc;

        Demo(OrderService orderService, OutboxRelay relay, InvoiceConsumer consumer, InMemoryBroker broker, JdbcTemplate jdbc) {
            this.orderService = orderService; this.relay = relay; this.consumer = consumer; this.broker = broker; this.jdbc = jdbc;
        }

        @Override
        public void run(String... args) {
            System.out.println("=== 1. Ghi đơn + outbox trong CÙNG 1 transaction ===");
            place("An", "100", false);
            place("Bình", "200", true);
            place("Chi", "300", false);
            place("Dũng", "-5", false);           // dữ liệu hỏng: producer không kiểm tra, consumer sẽ lỗi
            printTable("orders", "select id, customer, amount from shop_order order by id");
            printTable("outbox", "select id, event_id, aggregate_id, sent_at from outbox_event order by id");
            System.out.println("  → đơn của Bình rollback → không có đơn và cũng không có event.");

            System.out.println("\n=== 2. Relay: lần 1 chết giữa chừng, lần 2 gửi lại (at-least-once) ===");
            try {
                relay.relayOnce(2);
            } catch (IllegalStateException e) {
                System.out.println("    [relay] CRASH: " + e.getMessage() + " → transaction rollback, sent_at vẫn null");
            }
            relay.relayOnce(-1);
            printTable("outbox", "select id, event_id, sent_at is not null as da_gui from outbox_event order by id");

            System.out.println("\n=== 3. Nội dung broker (3 partition) ===");
            broker.partitions.forEach((p, log) -> System.out.println("  partition " + p + ": "
                    + log.stream().map(m -> "@" + m.offset() + " key=" + m.key()).toList()));
            System.out.println("  → message của đơn An và Chi xuất hiện 2 lần: relay gửi trùng.");

            System.out.println("\n=== 4–5. Consumer group \"billing\": idempotent + retry + DLT ===");
            consumer.pollAll();

            System.out.println("\n=== Kết quả ===");
            printTable("invoice", "select order_id, amount from invoice order by order_id");
            printTable("processed_message", "select event_id from processed_message order by event_id");
            System.out.println("  order-events.DLT = " + broker.deadLetterTopic);
            System.out.println("  → mỗi đơn hợp lệ đúng 1 hóa đơn dù nhận trùng; message hỏng nằm ở DLT chờ người xử lý rồi replay.");
        }

        private void place(String customer, String amount, boolean fail) {
            try {
                orderService.placeOrder(customer, new BigDecimal(amount), fail);
                System.out.println("  placeOrder(" + customer + ", " + amount + ") → COMMIT");
            } catch (RuntimeException e) {
                System.out.println("  placeOrder(" + customer + ", " + amount + ") → ROLLBACK (" + e.getMessage() + ")");
            }
        }

        private void printTable(String title, String sql) {
            System.out.println("  " + title + ":");
            jdbc.queryForList(sql).forEach(row -> System.out.println("    " + row));
        }
    }
}
