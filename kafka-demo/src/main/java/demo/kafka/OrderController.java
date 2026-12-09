package demo.kafka;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OrderController {
    private static final List<String> USERS = List.of("An", "Binh", "Chi", "Dung", "Em");
    private final OrderProducer producer;
    private final EventLog eventLog;

    public OrderController(OrderProducer producer, EventLog eventLog) {
        this.producer = producer;
        this.eventLog = eventLog;
    }

    /** Gửi 1 đơn của 1 khách: POST /api/orders?user=An */
    @PostMapping("/orders")
    public Map<String, String> one(@RequestParam String user) {
        producer.send(user);
        return Map.of("status", "đã gửi", "user", user);
    }

    /** Gửi n đơn cho các khách xoay vòng: POST /api/orders/batch?count=12 */
    @PostMapping("/orders/batch")
    public Map<String, Object> batch(@RequestParam(defaultValue = "12") int count) {
        for (int i = 0; i < Math.min(count, 200); i++) producer.send(USERS.get(i % USERS.size()));
        return Map.of("status", "đã gửi", "count", count);
    }

    @GetMapping("/events")
    public List<EventLog.Event> events(@RequestParam(defaultValue = "0") long after) {
        return eventLog.since(after);
    }

    @DeleteMapping("/events")
    public void clear() { eventLog.clear(); }
}
