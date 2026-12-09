package com.tlcoach.auth;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuthTokenRepository extends JpaRepository<AuthToken, String> {
    void deleteByExpiresAtBefore(Instant time);

    void deleteByUserId(Long userId);
}
