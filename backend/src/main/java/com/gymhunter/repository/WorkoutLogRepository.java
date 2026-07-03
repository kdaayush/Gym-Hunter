package com.gymhunter.repository;

import com.gymhunter.entity.WorkoutLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkoutLogRepository extends JpaRepository<WorkoutLog, Long> {
    List<WorkoutLog> findByUserIdOrderByCompletedAtDesc(Long userId);
    long countByUserId(Long userId);
}
