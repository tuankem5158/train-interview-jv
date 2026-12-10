package com.example.shop.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Bài 3.2 – DTO (Data Transfer Object) cho đăng ký/đăng nhập, viết bằng record (Tuần 1, Bài 1.4).
 * Gom vào một file cho gọn; mỗi record là một "hình dạng" JSON vào/ra.
 */
public final class AuthDtos {

    private AuthDtos() { }

    /** JSON vào: { "username": "...", "password": "..." } */
    public record AuthRequest(
            @NotBlank(message = "username không được trống")
            @Size(min = 3, max = 50, message = "username dài 3–50 ký tự") String username,
            @NotBlank(message = "password không được trống")
            @Size(min = 6, max = 100, message = "password dài 6–100 ký tự") String password) { }

    /** JSON ra: token để gửi kèm header Authorization: Bearer <token> */
    public record AuthResponse(String token, String username, String role) { }
}
