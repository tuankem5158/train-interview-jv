package com.tlcoach.recording;

import jakarta.persistence.*;
import java.time.Instant;

/** Thông tin một bản ghi âm. File âm thanh nằm trên đĩa, tên file do server sinh (UUID). */
@Entity
@Table(name = "recording", indexes = @Index(name = "idx_recording_user", columnList = "userId"))
public class Recording {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 200)
    private String label;

    @Column(nullable = false, length = 100)
    private String mime;

    @Column(nullable = false)
    private int secs;

    @Column(nullable = false)
    private long bytes;

    @Column(nullable = false, length = 60)
    private String fileName;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected Recording() {}

    public Recording(Long userId, String label, String mime, int secs, long bytes, String fileName) {
        this.userId = userId;
        this.label = label;
        this.mime = mime;
        this.secs = secs;
        this.bytes = bytes;
        this.fileName = fileName;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getLabel() { return label; }
    public String getMime() { return mime; }
    public int getSecs() { return secs; }
    public long getBytes() { return bytes; }
    public String getFileName() { return fileName; }
    public Instant getCreatedAt() { return createdAt; }
}
