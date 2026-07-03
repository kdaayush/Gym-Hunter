package com.gymhunter.repository;

import com.gymhunter.entity.HunterExam;
import com.gymhunter.entity.HunterRank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HunterExamRepository extends JpaRepository<HunterExam, Long> {
    Optional<HunterExam> findByUserIdAndActiveTrue(Long userId);
    List<HunterExam> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<HunterExam> findByUserIdAndTargetRank(Long userId, HunterRank targetRank);
    boolean existsByUserIdAndTargetRankAndPassedTrue(Long userId, HunterRank targetRank);
}
