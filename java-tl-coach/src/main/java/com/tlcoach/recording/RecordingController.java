package com.tlcoach.recording;

import com.tlcoach.auth.AuthInterceptor;
import com.tlcoach.auth.User;
import com.tlcoach.common.ApiException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Lưu bản ghi âm theo từng người dùng. Người dùng chỉ thấy bản ghi của mình (lấy user từ token).
 * Giới hạn: dung lượng mỗi bản, tổng dung lượng và tổng số bản mỗi người.
 */
@RestController
@RequestMapping("/api/recordings")
public class RecordingController {
    private static final Pattern CODECS = Pattern.compile("^[a-zA-Z0-9.,\\s-]{1,60}$");

    /** Chỉ giữ "audio/xxx" và tham số codecs (nếu hợp lệ); bỏ mọi tham số khác như charset. */
    private static String cleanMime(String contentType) {
        try {
            MediaType t = MediaType.parseMediaType(contentType);
            if (!"audio".equalsIgnoreCase(t.getType())) return null;
            String base = t.getType().toLowerCase() + "/" + t.getSubtype().toLowerCase();
            if (!base.matches("audio/[a-z0-9.+-]{1,40}")) return null;
            String codecs = t.getParameter("codecs");
            return codecs != null && CODECS.matcher(codecs).matches() ? base + ";codecs=" + codecs : base;
        } catch (Exception e) {
            return null;
        }
    }

    private final RecordingRepository repo;
    private final Path root;
    private final long maxOne;
    private final long maxTotal;
    private final int maxCount;

    public RecordingController(RecordingRepository repo,
                               @Value("${app.recordings-dir}") String dir,
                               @Value("${app.max-recording-bytes}") long maxOne,
                               @Value("${app.max-user-recordings-bytes}") long maxTotal,
                               @Value("${app.max-user-recordings}") int maxCount) {
        this.repo = repo;
        this.root = Path.of(dir).toAbsolutePath().normalize();
        this.maxOne = maxOne;
        this.maxTotal = maxTotal;
        this.maxCount = maxCount;
    }

    public record Item(Long id, String label, String mime, int secs, long bytes, String createdAt) {}

    private static Item toItem(Recording r) {
        return new Item(r.getId(), r.getLabel(), r.getMime(), r.getSecs(), r.getBytes(), r.getCreatedAt().toString());
    }

    private Path fileOf(Recording r) {
        return root.resolve(String.valueOf(r.getUserId())).resolve(r.getFileName()).normalize();
    }

    @GetMapping
    public Map<String, Object> list(@RequestAttribute(AuthInterceptor.USER_ATTR) User user) {
        List<Item> items = repo.findByUserIdOrderByCreatedAtDesc(user.getId()).stream().map(RecordingController::toItem).toList();
        return Map.of("items", items, "totalBytes", repo.totalBytes(user.getId()), "maxBytes", maxTotal, "maxCount", maxCount);
    }

    @PostMapping
    public Item upload(@RequestAttribute(AuthInterceptor.USER_ATTR) User user,
                       @RequestParam(defaultValue = "Bản ghi") String label,
                       @RequestParam(defaultValue = "0") int secs,
                       @RequestHeader(value = "Content-Type", defaultValue = "audio/webm") String contentType,
                       @RequestBody byte[] body) throws IOException {
        if (body == null || body.length == 0) throw new ApiException(HttpStatus.BAD_REQUEST, "Bản ghi trống");
        if (body.length > maxOne) throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Bản ghi quá lớn");
        String mime = cleanMime(contentType);
        if (mime == null) throw new ApiException(HttpStatus.BAD_REQUEST, "Chỉ nhận file âm thanh");
        if (repo.countByUserId(user.getId()) >= maxCount) {
            throw new ApiException(HttpStatus.CONFLICT, "Đã đạt số bản ghi tối đa. Hãy xóa bớt bản cũ.");
        }
        if (repo.totalBytes(user.getId()) + body.length > maxTotal) {
            throw new ApiException(HttpStatus.CONFLICT, "Đã hết dung lượng ghi âm. Hãy xóa bớt bản cũ.");
        }
        String cleanLabel = label.strip();
        if (cleanLabel.isEmpty()) cleanLabel = "Bản ghi";
        if (cleanLabel.length() > 200) cleanLabel = cleanLabel.substring(0, 200);

        String fileName = UUID.randomUUID() + ".bin";
        Path dir = root.resolve(String.valueOf(user.getId())).normalize();
        Files.createDirectories(dir);
        Files.write(dir.resolve(fileName), body);
        Recording saved = repo.save(new Recording(user.getId(), cleanLabel, mime, Math.max(0, Math.min(secs, 36000)), body.length, fileName));
        return toItem(saved);
    }

    @GetMapping("/{id}/audio")
    public ResponseEntity<Resource> audio(@RequestAttribute(AuthInterceptor.USER_ATTR) User user, @PathVariable Long id) {
        Recording r = repo.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy bản ghi"));
        Path p = fileOf(r);
        if (!p.startsWith(root) || !Files.isRegularFile(p)) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy file");
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(r.getMime())).body(new FileSystemResource(p));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@RequestAttribute(AuthInterceptor.USER_ATTR) User user, @PathVariable Long id) throws IOException {
        Recording r = repo.findByIdAndUserId(id, user.getId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy bản ghi"));
        Path p = fileOf(r);
        if (p.startsWith(root)) Files.deleteIfExists(p);
        repo.delete(r);
        return Map.of("deleted", id);
    }
}
