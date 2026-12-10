package com.example.shop.product;

import com.example.shop.common.OutOfStockException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

/**
 * Bài 3.1 – Entity Product.
 *
 * Đóng gói (encapsulation, Tuần 1 Bài 1.2): không có setStock(). Muốn trừ kho phải gọi decreaseStock(),
 * nơi kiểm tra "còn đủ hàng không". Nhờ vậy không ai làm kho âm được.
 *
 * Kiểm tra thay đổi tự động (dirty checking): khi Product đang ở trạng thái Managed (đọc ra trong
 * một transaction), chỉ cần gọi decreaseStock() là đủ. Lúc commit, Hibernate tự so sánh và sinh
 * câu UPDATE – không cần gọi save().
 *
 * @Version: khóa lạc quan (optimistic locking). Hai người cùng mua món cuối cùng cùng lúc thì
 * người commit sau bị lỗi thay vì ghi đè âm thầm.
 */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false)
    private long price;      // đơn vị: đồng, dùng long thay vì double để không sai số làm tròn

    @Column(nullable = false)
    private int stock;

    @Version
    private long version;

    protected Product() { }

    public Product(String name, long price, int stock) {
        this.name = name;
        this.price = price;
        this.stock = stock;
    }

    /** Trừ kho; ném OutOfStockException (409) nếu không đủ. */
    public void decreaseStock(int quantity) {
        if (quantity > stock) {
            throw new OutOfStockException(id, quantity, stock);
        }
        this.stock -= quantity;
    }

    public void update(String name, long price, int stock) {
        this.name = name;
        this.price = price;
        this.stock = stock;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public long getPrice() { return price; }
    public int getStock() { return stock; }
}
