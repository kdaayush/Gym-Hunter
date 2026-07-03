package com.gymhunter.repository;

import com.gymhunter.entity.RecoveryLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RecoveryLogRepository extends JpaRepository<RecoveryLog, Long> {
    Optional<RecoveryLog> findByUserIdAndLogDate(Long userId, LocalDate date);
    List<RecoveryLog> findByUserIdOrderByLogDateDesc(Long userId);
    List<RecoveryLog> findTop7ByUserIdOrderByLogDateDesc(Long userId);
}
