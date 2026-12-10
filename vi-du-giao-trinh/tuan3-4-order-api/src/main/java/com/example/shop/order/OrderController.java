package com.example.shop.order;

import com.example.shop.order.dto.OrderDtos.CreateOrderRequest;
import com.example.shop.order.dto.OrderDtos.OrderResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Bài 3.2 / 4.x – API đơn hàng (cần đăng nhập).
 *
 *   POST /api/orders     → 201 tạo đơn cho chính người đang đăng nhập; thiếu hàng → 409
 *   GET  /api/orders/me  → 200 các đơn của tôi
 *
 * @AuthenticationPrincipal: lấy user hiện tại từ SecurityContext (do JwtAuthFilter đặt vào).
 * Không bao giờ nhận userId từ body: người dùng có thể giả mạo đặt hàng cho người khác.
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@AuthenticationPrincipal UserDetails me,
                                @Valid @RequestBody CreateOrderRequest req) {
        return orderService.create(me.getUsername(), req);
    }

    @GetMapping("/me")
    public List<OrderResponse> myOrders(@AuthenticationPrincipal UserDetails me) {
        return orderService.myOrders(me.getUsername());
    }
}
