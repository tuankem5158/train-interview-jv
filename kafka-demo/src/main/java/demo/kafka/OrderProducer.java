package demo.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class OrderProducer {
    private static final Logger log = LoggerFactory.getLogger(OrderProducer.class);
    private final KafkaTemplate<String, String> kafka;
    private final EventLog eventLog;
    private int orderNo = 0;

    public OrderProducer(KafkaTemplate<String, String> kafka, EventLog eventLog) {
        this.kafka = kafka;
        this.eventLog = eventLog;
    }

    /** key = tên khách -> cùng khách luôn vào cùng 1 partition. */
    public synchronized void send(String user) {
        String value = "Đơn #" + (++orderNo);
        kafka.send(KafkaConfig.TOPIC, user, value).whenComplete((r, ex) -> {
            if (ex != null) {
                log.error("Gửi lỗi", ex);
                return;
            }
            var m = r.getRecordMetadata();
            log.info("[PRODUCER] {} user={} -> partition={} offset={}", value, user, m.partition(), m.offset());
            eventLog.add("SENT", "producer", user, m.partition(), m.offset(), value);
        });
    }
}
