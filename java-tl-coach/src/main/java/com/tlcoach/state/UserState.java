package com.tlcoach.state;

import jakarta.persistence.*;
import java.time.Instant;

/** Toàn bộ tiến độ học của một người dùng, lưu dạng JSON (mỗi người một dòng). */
@Entity
@Table(name = "user_state")
public class UserState {
    @Id
    private Long userId;

    @Lob
    @Column(nullable = false)
    private String json;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    protected UserState() {}

    public UserState(Long userId, String json) {
        this.userId = userId;
        this.json = json;
    }

    public Long getUserId() { return userId; }
    public String getJson() { return json; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void update(String json) {
        this.json = json;
        this.updatedAt = Instant.now();
    }
}
