package com.example.shop.config;

import com.example.shop.order.OrderService;
import com.example.shop.order.dto.OrderDtos.CreateOrderRequest;
import com.example.shop.order.dto.OrderDtos.OrderLine;
import com.example.shop.product.Product;
import com.example.shop.product.ProductRepository;
import com.example.shop.user.Role;
import com.example.shop.user.User;
import com.example.shop.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Dữ liệu mẫu để có cái mà xem ngay khi chạy app (KHÔNG chạy khi test: @Profile("!test")).
 *
 * Tài khoản dev (chỉ để học trên máy):
 *   admin / admin123  (ADMIN)
 *   user  / user123   (USER)
 *   lan   / lan123    (USER)
 *
 * Tạo vài đơn hàng của 2 user khác nhau để endpoint N+1 có dữ liệu.
 * CommandLineRunner: Spring gọi run() một lần sau khi context khởi động xong (bean đã sẵn sàng – Tuần 2).
 */
@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderService orderService;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, ProductRepository productRepository,
                      OrderService orderService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderService = orderService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;   // profile docker dùng ddl-auto=update: không seed lại lần chạy sau
        }
        userRepository.save(new User("admin", passwordEncoder.encode("admin123"), Role.ADMIN));
        userRepository.save(new User("user", passwordEncoder.encode("user123"), Role.USER));
        userRepository.save(new User("lan", passwordEncoder.encode("lan123"), Role.USER));

        List<Product> products = productRepository.saveAll(List.of(
                new Product("Bàn phím cơ", 1_200_000, 10),
                new Product("Chuột không dây", 350_000, 25),
                new Product("Màn hình 24 inch", 3_500_000, 5),
                new Product("Tai nghe", 800_000, 15),
                new Product("Webcam", 2_000_000, 1)));   // id=5: chỉ còn 1 cái, dùng để thử lỗi hết hàng

        Long keyboard = products.get(0).getId(), mouse = products.get(1).getId(),
             monitor = products.get(2).getId(), headset = products.get(3).getId();

        orderService.create("user", new CreateOrderRequest(List.of(new OrderLine(keyboard, 1), new OrderLine(mouse, 2))));
        orderService.create("user", new CreateOrderRequest(List.of(new OrderLine(headset, 1))));
        orderService.create("lan", new CreateOrderRequest(List.of(new OrderLine(monitor, 1), new OrderLine(mouse, 1))));
        orderService.create("lan", new CreateOrderRequest(List.of(new OrderLine(keyboard, 1), new OrderLine(headset, 2))));

        log.info("=== Đã tạo dữ liệu mẫu: 3 user, {} sản phẩm, 4 đơn hàng. Đăng nhập admin/admin123 hoặc user/user123 ===",
                products.size());
    }
}
