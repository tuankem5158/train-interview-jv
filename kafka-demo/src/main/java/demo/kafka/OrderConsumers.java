package demo.kafka;

import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Hai "phòng ban" (consumer group) cùng đọc topic "orders".
 * Mỗi phòng nhận ĐỦ toàn bộ message.
 */
@Component
public class OrderConsumers {
    private static final Logger log = LoggerFactory.getLogger(OrderConsumers.class);
    private final EventLog eventLog;

    public OrderConsumers(EventLog eventLog) { this.eventLog = eventLog; }

    /** Phòng Kho: 3 nhân viên (3 thread), mỗi người 1 partition. */
    @KafkaListener(topics = KafkaConfig.TOPIC, groupId = "kho", concurrency = "3")
    public void kho(ConsumerRecord<String, String> r) { handle("kho", r); }

    /** Phòng Kế toán: chỉ 1 nhân viên, phải đọc cả 3 partition. */
    @KafkaListener(topics = KafkaConfig.TOPIC, groupId = "ketoan", concurrency = "1")
    public void ketoan(ConsumerRecord<String, String> r) { handle("ketoan", r); }

    private void handle(String group, ConsumerRecord<String, String> r) {
        log.info("[{}] {} user={} partition={} offset={} thread={}", group.toUpperCase(),
                r.value(), r.key(), r.partition(), r.offset(), Thread.currentThread().getName());
        eventLog.add("READ", group, r.key(), r.partition(), r.offset(), r.value());
    }
}
