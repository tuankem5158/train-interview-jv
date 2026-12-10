package com.example.shop.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Bài 2.6 / 3.4 – Gom cấu hình JWT thành một record có kiểu rõ ràng (type-safe configuration).
 *
 * Spring đọc các khóa app.jwt.* trong application.yml và gán vào record này:
 *   app.jwt.secret              → secret
 *   app.jwt.expiration-minutes  → expirationMinutes  (relaxed binding: gạch ngang ↔ camelCase)
 * Được tìm thấy nhờ @ConfigurationPropertiesScan trên ShopApplication.
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, long expirationMinutes) { }
