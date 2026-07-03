package com.gymhunter.repository;

import com.gymhunter.entity.BattlePassProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BattlePassProgressRepository extends JpaRepository<BattlePassProgress, Long> {
    Optional<BattlePassProgress> findByUserIdAndBattlePassId(Long userId, Long battlePassId);
}
