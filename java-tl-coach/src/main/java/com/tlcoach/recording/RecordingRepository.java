package com.tlcoach.recording;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RecordingRepository extends JpaRepository<Recording, Long> {
    List<Recording> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Recording> findByIdAndUserId(Long id, Long userId);

    @Query("select coalesce(sum(r.bytes), 0) from Recording r where r.userId = :userId")
    long totalBytes(Long userId);

    long countByUserId(Long userId);
}
