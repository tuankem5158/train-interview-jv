package com.example.shop.order;

import com.example.shop.product.Product;
import com.example.shop.user.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Bài 3.1 – Entity có quan hệ (relationship).
 *
 *   Order  --(ManyToOne, LAZY)-->  User        nhiều đơn thuộc 1 user
 *   Order  <--(OneToMany)--        OrderItem   1 đơn có nhiều dòng hàng
 *
 * FetchType.LAZY (tải lười): đọc Order KHÔNG đọc kèm User; chỉ khi gọi order.getUser().getUsername()
 * Hibernate mới chạy thêm 1 câu SQL. Đây là gốc của lỗi N+1 (xem NPlusOneDemoService).
 * Mặc định của @ManyToOne là EAGER – luôn tự đặt LAZY rồi chủ động fetch khi cần.
 *
 * cascade = ALL: lưu Order thì tự lưu các OrderItem bên trong.
 * orphanRemoval = true: bỏ một item khỏi list thì item đó bị xóa khỏi DB.
 * mappedBy = "order": khóa ngoại nằm ở bảng order_items (phía OrderItem.order là phía sở hữu – owning side).
 */
@Entity
@Table(name = "orders")   // "order" là từ khóa SQL
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private long total;

    protected Order() { }

    public Order(User user) {
        this.user = user;
        this.createdAt = Instant.now();
    }

    /** Giữ hai phía quan hệ đồng bộ (bidirectional) và cộng dồn tổng tiền ở một chỗ duy nhất. */
    public void addItem(Product product, int quantity) {
        OrderItem item = new OrderItem(this, product, quantity, product.getPrice());
        items.add(item);
        total += item.getSubtotal();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public List<OrderItem> getItems() { return Collections.unmodifiableList(items); }
    public Instant getCreatedAt() { return createdAt; }
    public long getTotal() { return total; }
}
