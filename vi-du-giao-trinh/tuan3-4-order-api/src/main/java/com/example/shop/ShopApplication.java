package com.example.shop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.data.web.config.EnableSpringDataWebSupport;

import static org.springframework.data.web.config.EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO;

/**
 * Điểm khởi động của ứng dụng Tuần 3–4.
 *
 * @SpringBootApplication = @Configuration + @ComponentScan + @EnableAutoConfiguration (xem Tuần 2, Bài 2.4).
 * Vì có spring-boot-starter-data-jpa + H2 trong classpath, Spring Boot tự tạo DataSource,
 * EntityManagerFactory, TransactionManager mà ta không phải khai báo gì.
 *
 * @ConfigurationPropertiesScan: tự tìm các record/class có @ConfigurationProperties (ví dụ JwtProperties).
 * @EnableSpringDataWebSupport(VIA_DTO): trả Page ra JSON với cấu trúc ổn định
 *   { "content": [...], "page": { "size", "number", "totalElements", "totalPages" } }.
 */
@SpringBootApplication
@ConfigurationPropertiesScan
@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)
public class ShopApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShopApplication.class, args);
    }
}
