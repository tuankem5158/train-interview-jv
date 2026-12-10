package com.example.springdata.bai3_jpa;

import java.math.BigDecimal;

/**
 * DTO projection cho Bài B.3: chỉ chứa các cột màn hình danh sách cần.
 * Đặt ở file riêng (top-level) để JPQL "select new com.example.springdata.bai3_jpa.OrderSummary(...)" gọi được.
 */
public record OrderSummary(Long id, String customerName, BigDecimal total) { }
