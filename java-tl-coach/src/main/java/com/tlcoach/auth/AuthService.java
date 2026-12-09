package com.tlcoach.auth;

import com.tlcoach.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    public record Session(String token, String username) {}

    private static final int MAX_FAILS = 5;
    private static final Duration LOCK = Duration.ofMinutes(5);

    private final UserRepository users;
    private final AuthTokenRepository tokens;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final SecureRandom random = new SecureRandom();
    private final int tokenDays;
    /** Đếm số lần đăng nhập sai theo tên tài khoản (trong bộ nhớ). */
    private final Map<String, Fail> fails = new ConcurrentHashMap<>();

    private static final class Fail { int count; Instant lockedUntil = Instant.EPOCH; }

    public AuthService(UserRepository users, AuthTokenRepository tokens, @Value("${app.token-days}") int tokenDays) {
        this.users = users;
        this.tokens = tokens;
        this.tokenDays = tokenDays;
    }

    @Transactional
    public Session register(String rawUsername, String password) {
        String username = normalize(rawUsername);
        if (users.existsByUsername(username)) {
            throw new ApiException(HttpStatus.CONFLICT, "Tên tài khoản đã tồn tại");
        }
        User u = new User();
        u.setUsername(username);
        u.setPasswordHash(encoder.encode(password));
        users.save(u);
        return newSession(u);
    }

    @Transactional
    public Session login(String rawUsername, String password) {
        String username = normalize(rawUsername);
        Fail f = fails.computeIfAbsent(username, k -> new Fail());
        if (Instant.now().isBefore(f.lockedUntil)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Sai quá nhiều lần. Thử lại sau vài phút.");
        }
        Optional<User> u = users.findByUsername(username);
        if (u.isEmpty() || !encoder.matches(password, u.get().getPasswordHash())) {
            synchronized (f) {
                if (++f.count >= MAX_FAILS) { f.count = 0; f.lockedUntil = Instant.now().plus(LOCK); }
            }
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Sai tên tài khoản hoặc mật khẩu");
        }
        fails.remove(username);
        tokens.deleteByExpiresAtBefore(Instant.now());
        return newSession(u.get());
    }

    @Transactional
    public Optional<User> authenticate(String token) {
        if (token == null || token.isBlank()) return Optional.empty();
        return tokens.findById(hash(token))
                .filter(t -> t.getExpiresAt().isAfter(Instant.now()))
                .flatMap(t -> users.findById(t.getUserId()));
    }

    /** Đổi mật khẩu: kiểm tra mật khẩu cũ, đăng xuất mọi thiết bị khác rồi cấp phiên mới. */
    @Transactional
    public Session changePassword(User user, String oldPassword, String newPassword) {
        if (!encoder.matches(oldPassword, user.getPasswordHash())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Mật khẩu hiện tại không đúng");
        }
        user.setPasswordHash(encoder.encode(newPassword));
        users.save(user);
        tokens.deleteByUserId(user.getId());
        return newSession(user);
    }

    @Transactional
    public void logout(String token) {
        if (token != null) tokens.deleteById(hash(token));
    }

    private Session newSession(User u) {
        byte[] raw = new byte[32];
        random.nextBytes(raw);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        tokens.save(new AuthToken(hash(token), u.getId(), Instant.now().plus(Duration.ofDays(tokenDays))));
        return new Session(token, u.getUsername());
    }

    private static String normalize(String s) {
        return s == null ? "" : s.trim().toLowerCase();
    }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
