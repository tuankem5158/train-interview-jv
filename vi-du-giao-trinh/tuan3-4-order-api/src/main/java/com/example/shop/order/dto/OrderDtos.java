package com.example.shop.order.dto;

import com.example.shop.order.Order;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.Instant;
import java.util.List;

/**
 * Bài 3.2 – DTO cho đơn hàng (records lồng nhau trong một file cho dễ xem).
 *
 * JSON tạo đơn:
 *   { "items": [ { "productId": 1, "quantity": 2 }, { "productId": 3, "quantity": 1 } ] }
 * @Valid trên List giúp kiểm tra luôn từng phần tử bên trong (quantity phải > 0).
 */
public final class OrderDtos {

    private OrderDtos() { }

    public record CreateOrderRequest(
            @NotEmpty(message = "đơn hàng phải có ít nhất 1 sản phẩm")
            List<@Valid OrderLine> items) { }

    public record OrderLine(
            @NotNull(message = "productId không được trống") Long productId,
            @Positive(message = "số lượng phải lớn hơn 0") int quantity) { }

    public record OrderItemResponse(Long productId, String productName, int quantity, long unitPrice) { }

    public record OrderResponse(Long id, Instant createdAt, long total, List<OrderItemResponse> items) {

        /** Gọi trong transaction và khi items + product đã được fetch, để không phát sinh SQL thêm. */
        public static OrderResponse from(Order o) {
            List<OrderItemResponse> items = o.getItems().stream()
                    .map(i -> new OrderItemResponse(i.getProduct().getId(), i.getProduct().getName(),
                            i.getQuantity(), i.getUnitPrice()))
                    .toList();
            return new OrderResponse(o.getId(), o.getCreatedAt(), o.getTotal(), items);
        }
    }
}
