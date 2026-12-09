package demo.kafka;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentLinkedDeque;
import java.util.concurrent.atomic.AtomicLong;

/** Lưu 300 sự kiện gần nhất trong bộ nhớ để trang web hiển thị. */
@Component
public class EventLog {
    public record Event(long seq, String type, String group, String user,
                        int partition, long offset, String value, String thread) {}

    private final ConcurrentLinkedDeque<Event> events = new ConcurrentLinkedDeque<>();
    private final AtomicLong seq = new AtomicLong();

    public void add(String type, String group, String user, int partition, long offset, String value) {
        events.addLast(new Event(seq.incrementAndGet(), type, group, user, partition, offset, value,
                Thread.currentThread().getName()));
        while (events.size() > 300) events.pollFirst();
    }

    public List<Event> since(long afterSeq) {
        List<Event> out = new ArrayList<>();
        for (Event e : events) if (e.seq() > afterSeq) out.add(e);
        return out;
    }

    public void clear() { events.clear(); }
}
