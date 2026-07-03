package com.gymhunter.repository;

import com.gymhunter.entity.Achievement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AchievementRepository extends JpaRepository<Achievement, Long> {
    List<Achievement> findByUserIdOrderByUnlockedAtDesc(Long userId);
    boolean existsByUserIdAndName(Long userId, String name);
    long countByUserId(Long userId);
}
