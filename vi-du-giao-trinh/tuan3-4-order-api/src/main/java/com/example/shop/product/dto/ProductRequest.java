package com.example.shop.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * Bài 3.2 – DTO đầu vào khi tạo/sửa sản phẩm, có kiểm tra dữ liệu (Bean Validation).
 *
 * Controller đánh dấu @Valid → Spring kiểm tra các annotation dưới đây TRƯỚC khi gọi service.
 * Sai → MethodArgumentNotValidException → GlobalExceptionHandler trả 400 kèm lỗi từng field.
 * Thử gửi { "name": "", "price": -5, "stock": 1 } để xem.
 */
public record ProductRequest(
        @NotBlank(message = "tên sản phẩm không được trống")
        @Size(max = 200, message = "tên tối đa 200 ký tự")
        String name,

        @Positive(message = "giá phải lớn hơn 0")
        long price,

        @PositiveOrZero(message = "tồn kho không được âm")
        int stock) { }
