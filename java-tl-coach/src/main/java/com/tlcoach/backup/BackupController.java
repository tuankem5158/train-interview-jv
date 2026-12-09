package com.tlcoach.backup;

import com.tlcoach.auth.AuthInterceptor;
import com.tlcoach.auth.User;
import com.tlcoach.recording.Recording;
import com.tlcoach.recording.RecordingRepository;
import com.tlcoach.state.UserState;
import com.tlcoach.state.UserStateRepository;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/** Tải bản sao lưu đầy đủ của chính người dùng: tiến độ (state.json) và toàn bộ bản ghi âm, gói trong một file zip. */
@RestController
@RequestMapping("/api/backup")
public class BackupController {
    private final UserStateRepository states;
    private final RecordingRepository recordings;
    private final Path root;

    public BackupController(UserStateRepository states, RecordingRepository recordings, @Value("${app.recordings-dir}") String dir) {
        this.states = states;
        this.recordings = recordings;
        this.root = Path.of(dir).toAbsolutePath().normalize();
    }

    private static String ext(String mime) {
        if (mime.startsWith("audio/ogg")) return "ogg";
        if (mime.startsWith("audio/mp4")) return "m4a";
        if (mime.startsWith("audio/mpeg")) return "mp3";
        if (mime.startsWith("audio/wav")) return "wav";
        return "webm";
    }

    private static String safe(String s) {
        String t = s.replaceAll("[^A-Za-z0-9._-]+", "_");
        return t.length() > 60 ? t.substring(0, 60) : t;
    }

    @GetMapping
    public ResponseEntity<StreamingResponseBody> backup(@RequestAttribute(AuthInterceptor.USER_ATTR) User user) {
        String json = states.findById(user.getId()).map(UserState::getJson).orElse("{}");
        List<Recording> items = recordings.findByUserIdOrderByCreatedAtDesc(user.getId());
        StreamingResponseBody body = out -> {
            try (ZipOutputStream zip = new ZipOutputStream(out, StandardCharsets.UTF_8)) {
                zip.putNextEntry(new ZipEntry("state.json"));
                zip.write(json.getBytes(StandardCharsets.UTF_8));
                zip.closeEntry();
                StringBuilder index = new StringBuilder("file\tcreatedAt\tsecs\tlabel\n");
                for (Recording r : items) {
                    Path p = root.resolve(String.valueOf(r.getUserId())).resolve(r.getFileName()).normalize();
                    if (!p.startsWith(root) || !Files.isRegularFile(p)) continue;
                    String name = "recordings/" + r.getId() + "_" + safe(r.getLabel()) + "." + ext(r.getMime());
                    zip.putNextEntry(new ZipEntry(name));
                    Files.copy(p, zip);
                    zip.closeEntry();
                    index.append(name).append('\t').append(r.getCreatedAt()).append('\t').append(r.getSecs()).append('\t')
                            .append(r.getLabel().replace('\t', ' ').replace('\n', ' ')).append('\n');
                }
                zip.putNextEntry(new ZipEntry("recordings.tsv"));
                zip.write(index.toString().getBytes(StandardCharsets.UTF_8));
                zip.closeEntry();
            } catch (IOException e) {
                throw e;
            }
        };
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("application/zip"))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename("tl-coach-backup.zip").build().toString())
                .body(body);
    }
}
