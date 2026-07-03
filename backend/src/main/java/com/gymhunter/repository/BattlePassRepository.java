package com.gymhunter.repository;

import com.gymhunter.entity.BattlePass;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BattlePassRepository extends JpaRepository<BattlePass, Long> {
    Optional<BattlePass> findByActiveTrue();
}
