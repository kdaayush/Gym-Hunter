package com.gymhunter.repository;

import com.gymhunter.entity.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;

public interface MealLogRepository extends JpaRepository<MealLog, Long> {
    List<MealLog> findByUserIdAndLogDate(Long userId, LocalDate date);
    List<MealLog> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT COALESCE(SUM(m.calories), 0) FROM MealLog m WHERE m.user.id = :userId AND m.logDate = :date")
    Integer sumCaloriesByUserIdAndDate(Long userId, LocalDate date);

    @Query("SELECT COALESCE(SUM(m.protein), 0) FROM MealLog m WHERE m.user.id = :userId AND m.logDate = :date")
    Integer sumProteinByUserIdAndDate(Long userId, LocalDate date);
}
