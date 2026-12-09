package demo;

import javax.crypto.Cipher;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
public class NoteController {
    private final NoteRepository repo;

    public NoteController(NoteRepository repo) { this.repo = repo; }

    /** Thử: curl -X POST localhost:PORT/notes -H "Content-Type: application/json" -d "{\"text\":\"hi\"}" */
    @PostMapping("/notes")
    public Note create(@Valid @RequestBody Note note) { return repo.save(note); }

    @GetMapping("/notes")
    public List<Note> all() { return repo.findAll(); }

    /** Cho thấy từng class nằm ở package nào: javax.* hay jakarta.* */
    @GetMapping("/packages")
    public Map<String, String> packages(HttpServletRequest request) {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("HttpServletRequest (thực tế đang dùng)", request.getClass().getInterfaces().length > 0
                ? HttpServletRequest.class.getName() : "?");
        m.put("Entity", jakarta.persistence.Entity.class.getName());
        m.put("NotBlank", jakarta.validation.constraints.NotBlank.class.getName());
        m.put("Cipher (thuộc JDK, KHÔNG đổi)", Cipher.class.getName());
        return m;
    }
}
