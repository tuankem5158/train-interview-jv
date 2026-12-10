package com.example.shop.product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Bài 3.1 – Repository: interface không có code, Spring Data tự sinh class cài đặt lúc chạy (proxy).
 *
 * JpaRepository<Product, Long> (Generics – Tuần 1 Bài 1.8) cho sẵn: save, findById, findAll(Pageable),
 * deleteById, count...
 *
 * findByNameContainingIgnoreCase → where lower(name) like lower('%?%'), có phân trang (Pageable).
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
