package com.tlcoach.auth;

import jakarta.persistence.*;
import java.time.Instant;

/** Phiên đăng nhập. Chỉ lưu băm SHA-256 của token, không lưu token gốc. */
@Entity
@Table(name = "auth_token", indexes = @Index(columnList = "userId"))
public class AuthToken {
    @Id
    @Column(length = 64)
    private String tokenHash;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Instant expiresAt;

    protected AuthToken() {}

    public AuthToken(String tokenHash, Long userId, Instant expiresAt) {
        this.tokenHash = tokenHash;
        this.userId = userId;
        this.expiresAt = expiresAt;
    }

    public String getTokenHash() { return tokenHash; }
    public Long getUserId() { return userId; }
    public Instant getExpiresAt() { return expiresAt; }
}
