package com.gymhunter.repository;

import com.gymhunter.entity.DungeonProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DungeonProgressRepository extends JpaRepository<DungeonProgress, Long> {
    List<DungeonProgress> findByUserId(Long userId);
    Optional<DungeonProgress> findByUserIdAndDungeonId(Long userId, Long dungeonId);
    List<DungeonProgress> findByUserIdAndCompletedTrue(Long userId);
    long countByUserIdAndCompletedTrue(Long userId);
}
