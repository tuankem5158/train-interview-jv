package com.example.shop.security;

import com.example.shop.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

/**
 * Bài 3.4 – Tạo và kiểm tra JWT (JSON Web Token).
 *
 * Một JWT gồm 3 phần nối bằng dấu chấm: header.payload.signature
 *   - header, payload: chỉ là JSON mã hóa Base64URL → AI CŨNG ĐỌC ĐƯỢC (dán vào jwt.io để xem).
 *     Vì vậy không đặt mật khẩu hay dữ liệu nhạy cảm trong payload.
 *   - signature: HMAC-SHA256(header + payload, secret). Chỉ server biết secret nên chỉ server
 *     tạo được chữ ký đúng. Ai sửa payload (ví dụ đổi role thành ADMIN) thì chữ ký không khớp.
 *
 * Server không lưu token (stateless): mọi thông tin cần thiết (username, role, hạn) nằm trong token.
 */
@Service
public class JwtService {

    private final SecretKey key;
    private final Duration expiration;

    public JwtService(JwtProperties props) {
        byte[] bytes = props.secret().getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            // HS256 yêu cầu khóa >= 256 bit; báo lỗi ngay lúc khởi động thay vì lúc chạy
            throw new IllegalStateException("app.jwt.secret phải dài ít nhất 32 ký tự");
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.expiration = Duration.ofMinutes(props.expirationMinutes());
    }

    public String generateToken(String username, String role) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(username)                         // "sub": ai sở hữu token
                .claim("role", role)                       // claim tùy chọn
                .issuedAt(Date.from(now))                  // "iat"
                .expiration(Date.from(now.plus(expiration))) // "exp": hết hạn thì token vô hiệu
                .signWith(key)                             // ký bằng HS256
                .compact();
    }

    /** Trả username nếu token hợp lệ (đúng chữ ký, chưa hết hạn); ngược lại ném JwtException. */
    public String extractUsername(String token) {
        return parse(token).getSubject();
    }

    public boolean isValid(String token) {
        try {
            parse(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    private Claims parse(String token) {
        // verifyWith(key) kiểm tra chữ ký; parseSignedClaims tự kiểm tra "exp"
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
