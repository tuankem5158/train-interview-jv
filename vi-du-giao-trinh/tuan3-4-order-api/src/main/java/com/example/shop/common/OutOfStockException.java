package com.example.shop.common;

import org.springframework.http.HttpStatus;

/**
 * Bài 3.3 / 4.x – Hết hàng (out of stock) → HTTP 409 Conflict.
 * Vì là unchecked exception, khi bay ra khỏi OrderService.create(...) (có @Transactional)
 * toàn bộ thay đổi trong transaction (kể cả việc đã trừ kho của các dòng trước) bị rollback.
 */
public class OutOfStockException extends BusinessException {

    public OutOfStockException(Long productId, int requested, int available) {
        super("OUT_OF_STOCK", HttpStatus.CONFLICT,
              "Sản phẩm id=" + productId + " chỉ còn " + available + ", không đủ " + requested);
    }
}
