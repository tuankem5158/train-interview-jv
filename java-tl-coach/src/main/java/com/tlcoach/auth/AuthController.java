package com.tlcoach.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {
    public record Credentials(
            @NotBlank(message = "Nhập tên tài khoản")
            @Size(min = 3, max = 30, message = "Tên tài khoản dài 3–30 ký tự")
            @Pattern(regexp = "[A-Za-z0-9_.-]+", message = "Tên tài khoản chỉ gồm chữ không dấu, số, _ . -")
            String username,
            @NotBlank(message = "Nhập mật khẩu")
            @Size(min = 6, max = 100, message = "Mật khẩu dài 6–100 ký tự")
            String password) {}

    public record PasswordChange(
            @NotBlank(message = "Nhập mật khẩu hiện tại") String oldPassword,
            @NotBlank(message = "Nhập mật khẩu mới")
            @Size(min = 6, max = 100, message = "Mật khẩu mới dài 6–100 ký tự")
            String newPassword) {}

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/auth/register")
    public AuthService.Session register(@Valid @RequestBody Credentials c) {
        return auth.register(c.username(), c.password());
    }

    @PostMapping("/auth/login")
    public AuthService.Session login(@Valid @RequestBody Credentials c) {
        return auth.login(c.username(), c.password());
    }

    @PostMapping("/auth/password")
    public AuthService.Session changePassword(@RequestAttribute(AuthInterceptor.USER_ATTR) User user, @Valid @RequestBody PasswordChange c) {
        return auth.changePassword(user, c.oldPassword(), c.newPassword());
    }

    @PostMapping("/auth/logout")
    public Map<String, Boolean> logout(HttpServletRequest req) {
        auth.logout(AuthInterceptor.bearer(req));
        return Map.of("ok", true);
    }

    @GetMapping("/me")
    public Map<String, String> me(@RequestAttribute(AuthInterceptor.USER_ATTR) User user) {
        return Map.of("username", user.getUsername());
    }
}
