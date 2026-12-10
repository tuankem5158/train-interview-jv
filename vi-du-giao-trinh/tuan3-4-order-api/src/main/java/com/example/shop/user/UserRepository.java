package com.example.shop.user;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Bài 3.1 – Spring Data JPA tự sinh câu SQL từ tên method (derived query):
 *   findByUsername  → select ... from users where username = ?
 *   existsByUsername → select count(*) > 0 ... (dạng tương đương)
 * Trả Optional (Tuần 1, Bài 1.11) để buộc người gọi xử lý trường hợp "không có".
 */
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);
}
