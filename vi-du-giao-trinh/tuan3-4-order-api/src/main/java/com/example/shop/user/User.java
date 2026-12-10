package com.example.shop.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Bài 3.1 – Entity đơn giản nhất: một class ↔ một bảng.
 *
 * Bảng tên "users" vì "user" là từ khóa (reserved word) trong nhiều DB.
 * Mật khẩu chỉ lưu dạng băm (hash) BCrypt – Bài 3.4.
 * JPA cần một constructor không tham số (protected là đủ) để tự tạo object khi đọc từ DB.
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)   // lưu "ADMIN"/"USER" thay vì số 0/1 – dễ đọc, không vỡ khi đổi thứ tự enum
    @Column(nullable = false, length = 20)
    private Role role;

    protected User() { }

    public User(String username, String passwordHash, Role role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
}
