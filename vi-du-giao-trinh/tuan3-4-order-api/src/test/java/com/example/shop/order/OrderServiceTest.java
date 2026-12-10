package com.example.shop.order;

import com.example.shop.common.NotFoundException;
import com.example.shop.common.OutOfStockException;
import com.example.shop.order.dto.OrderDtos.CreateOrderRequest;
import com.example.shop.order.dto.OrderDtos.OrderLine;
import com.example.shop.order.dto.OrderDtos.OrderResponse;
import com.example.shop.product.Product;
import com.example.shop.product.ProductRepository;
import com.example.shop.user.Role;
import com.example.shop.user.User;
import com.example.shop.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Bài 4.1 – Kiểm thử đơn vị (unit test) với JUnit 5 + Mockito.
 *
 * Không khởi động Spring, không có DB: các repository được thay bằng đối tượng giả (mock).
 * Ta tự quy định mock trả gì (when...thenReturn) rồi kiểm tra service làm đúng logic.
 * Chạy rất nhanh (vài mili giây) → dùng để test logic nghiệp vụ.
 *
 * Chạy riêng: ./mvnw test -Dtest=OrderServiceTest
 */
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository orderRepository;
    @Mock ProductRepository productRepository;
    @Mock UserRepository userRepository;

    @InjectMocks OrderService orderService;   // Mockito tạo OrderService và truyền 3 mock vào constructor

    private final User user = new User("an", "hash", Role.USER);

    @BeforeEach
    void setUp() {
        when(userRepository.findByUsername("an")).thenReturn(Optional.of(user));
    }

    @Test
    void createsOrderAndDecreasesStock() {
        Product keyboard = new Product("Bàn phím", 100, 10);
        when(productRepository.findById(1L)).thenReturn(Optional.of(keyboard));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0)); // trả lại chính đơn vừa lưu

        OrderResponse res = orderService.create("an", new CreateOrderRequest(List.of(new OrderLine(1L, 3))));

        assertThat(keyboard.getStock()).isEqualTo(7);        // 10 - 3
        assertThat(res.total()).isEqualTo(300);              // 3 x 100
        assertThat(res.items()).hasSize(1);
    }

    @Test
    void throwsWhenOutOfStock() {
        Product keyboard = new Product("Bàn phím", 100, 2);  // chỉ còn 2
        when(productRepository.findById(1L)).thenReturn(Optional.of(keyboard));

        assertThatThrownBy(() -> orderService.create("an", new CreateOrderRequest(List.of(new OrderLine(1L, 5)))))
                .isInstanceOf(OutOfStockException.class);

        assertThat(keyboard.getStock()).isEqualTo(2);         // không bị trừ
        verify(orderRepository, never()).save(any());          // không lưu đơn
    }

    @Test
    void throwsNotFoundWhenProductMissing() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.create("an", new CreateOrderRequest(List.of(new OrderLine(99L, 1)))))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("99");
    }
}
