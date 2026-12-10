package com.example.shop.order;

import com.example.shop.order.NPlusOneDemoService.DemoResult;
import com.example.shop.order.NPlusOneDemoService.Mode;
import com.example.shop.order.dto.OrderDtos.CreateOrderRequest;
import com.example.shop.order.dto.OrderDtos.OrderLine;
import com.example.shop.product.Product;
import com.example.shop.product.ProductRepository;
import com.example.shop.user.Role;
import com.example.shop.user.User;
import com.example.shop.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Bài 3.1 + 4.3 – Chứng minh lỗi N+1 bằng con số: đọc cùng dữ liệu nhưng số câu SQL khác hẳn.
 *
 * Chạy riêng và xem kết quả in ra:  ./mvnw test -Dtest=NPlusOneTest
 */
@SpringBootTest
@ActiveProfiles("test")
class NPlusOneTest {

    @Autowired NPlusOneDemoService demoService;
    @Autowired OrderService orderService;
    @Autowired UserRepository userRepository;
    @Autowired ProductRepository productRepository;

    @BeforeEach
    void seed() {
        if (userRepository.existsByUsername("n1_a")) {
            return;
        }
        userRepository.save(new User("n1_a", "x", Role.USER));
        userRepository.save(new User("n1_b", "x", Role.USER));
        List<Product> ps = productRepository.saveAll(List.of(
                new Product("P1", 10, 100), new Product("P2", 20, 100), new Product("P3", 30, 100)));
        for (int i = 0; i < 3; i++) {
            orderService.create("n1_a", new CreateOrderRequest(List.of(new OrderLine(ps.get(0).getId(), 1),
                    new OrderLine(ps.get(1).getId(), 1))));
            orderService.create("n1_b", new CreateOrderRequest(List.of(new OrderLine(ps.get(2).getId(), 1))));
        }
    }

    @Test
    void joinFetchUsesOneQueryWhileNaiveUsesMany() {
        DemoResult naive = demoService.run(Mode.NAIVE);
        DemoResult joinFetch = demoService.run(Mode.JOINFETCH);
        DemoResult entityGraph = demoService.run(Mode.ENTITYGRAPH);

        System.out.printf("%n[N+1] %d đơn hàng → naive: %d câu SQL | join fetch: %d | entity graph: %d%n%n",
                naive.orders(), naive.sqlStatements(), joinFetch.sqlStatements(), entityGraph.sqlStatements());

        assertThat(joinFetch.orders()).isEqualTo(naive.orders());       // cùng dữ liệu
        assertThat(joinFetch.sqlStatements()).isEqualTo(1);
        assertThat(entityGraph.sqlStatements()).isEqualTo(1);
        // naive: 1 (đơn) + mỗi đơn 1 câu lấy items + mỗi user/product khác nhau 1 câu
        assertThat(naive.sqlStatements()).isGreaterThan(naive.orders());
    }
}
