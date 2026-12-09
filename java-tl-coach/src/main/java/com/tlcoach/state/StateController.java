package com.tlcoach.state;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tlcoach.auth.AuthInterceptor;
import com.tlcoach.auth.User;
import com.tlcoach.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Mỗi người dùng chỉ đọc/ghi được dữ liệu của chính mình (lấy user từ token, không nhận userId từ client). */
@RestController
@RequestMapping("/api/state")
public class StateController {
    private final UserStateRepository repo;
    private final ObjectMapper mapper;
    private final int maxBytes;

    public StateController(UserStateRepository repo, ObjectMapper mapper, @Value("${app.max-state-bytes}") int maxBytes) {
        this.repo = repo;
        this.mapper = mapper;
        this.maxBytes = maxBytes;
    }

    @GetMapping
    public ResponseEntity<String> get(@RequestAttribute(AuthInterceptor.USER_ATTR) User user) {
        String json = repo.findById(user.getId()).map(UserState::getJson).orElse("{}");
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(json);
    }

    @PutMapping
    public Map<String, Object> put(@RequestAttribute(AuthInterceptor.USER_ATTR) User user, @RequestBody String body) {
        if (body.getBytes(StandardCharsets.UTF_8).length > maxBytes) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Dữ liệu quá lớn");
        }
        try {
            JsonNode node = mapper.readTree(body);
            if (node == null || !node.isObject()) throw new IllegalArgumentException();
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Dữ liệu phải là một JSON object hợp lệ");
        }
        UserState s = repo.findById(user.getId()).orElseGet(() -> new UserState(user.getId(), body));
        s.update(body);
        repo.save(s);
        return Map.of("updatedAt", s.getUpdatedAt().toString());
    }
}
