package com.example.shop.order;

import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Bài 3.1 – Đo lỗi N+1 (N+1 query problem) bằng số câu SQL thật.
 *
 * Cùng một đoạn code duyệt đơn hàng (đọc user, từng item, từng product), chỉ khác cách lấy dữ liệu:
 *   - naive:       orderRepository.findAll()             → 1 câu lấy đơn + nhiều câu lấy user/items/product
 *   - joinfetch:   orderRepository.findAllWithDetails()  → 1 câu duy nhất
 *   - entitygraph: orderRepository.findAllByOrderByIdAsc() → 1 câu duy nhất
 *
 * Số câu SQL lấy từ Hibernate Statistics (bật bằng hibernate.generate_statistics=true).
 * Nhìn thêm console: với "naive" bạn sẽ thấy các câu select lặp đi lặp lại.
 *
 * Statistics là bộ đếm dùng chung cho cả app; đủ chính xác cho demo khi chỉ có một người gọi.
 */
@Service
public class NPlusOneDemoService {

    public enum Mode { NAIVE, JOINFETCH, ENTITYGRAPH }

    /** Kết quả trả về JSON. */
    public record DemoResult(String mode, int orders, long sqlStatements, String explanation, List<String> lines) { }

    private final OrderRepository orderRepository;
    private final Statistics statistics;

    public NPlusOneDemoService(OrderRepository orderRepository, EntityManagerFactory emf) {
        this.orderRepository = orderRepository;
        // EntityManagerFactory là chuẩn JPA; unwrap ra SessionFactory của Hibernate để lấy Statistics
        this.statistics = emf.unwrap(SessionFactory.class).getStatistics();
    }

    @Transactional(readOnly = true)   // cần transaction để được phép tải LAZY (open-in-view đã tắt)
    public DemoResult run(Mode mode) {
        statistics.clear();

        List<Order> orders = switch (mode) {
            case NAIVE -> orderRepository.findAll();
            case JOINFETCH -> orderRepository.findAllWithDetails();
            case ENTITYGRAPH -> orderRepository.findAllByOrderByIdAsc();
        };

        // Đoạn code "vô hại" này chính là nơi phát sinh N+1 khi dữ liệu chưa được fetch sẵn
        List<String> lines = orders.stream()
                .map(o -> "Đơn #" + o.getId() + " của " + o.getUser().getUsername() + ": "
                        + o.getItems().stream()
                            .map(i -> i.getProduct().getName() + " x" + i.getQuantity())
                            .toList())
                .toList();

        long sql = statistics.getPrepareStatementCount();
        String explanation = switch (mode) {
            case NAIVE -> "1 câu lấy " + orders.size() + " đơn, cộng thêm các câu lấy user, items, product "
                    + "khi code chạm vào quan hệ LAZY. Càng nhiều đơn càng nhiều câu SQL.";
            case JOINFETCH -> "join fetch lấy đơn + user + items + product trong 1 câu SQL.";
            case ENTITYGRAPH -> "@EntityGraph cho kết quả như join fetch, khai báo bằng annotation.";
        };
        return new DemoResult(mode.name().toLowerCase(), orders.size(), sql, explanation, lines);
    }
}
