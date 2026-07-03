package com.gymhunter.repository;

import com.gymhunter.entity.Dungeon;
import com.gymhunter.entity.HunterRank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DungeonRepository extends JpaRepository<Dungeon, Long> {
    List<Dungeon> findByRequiredRankLessThanEqualOrderByRequiredLevelAsc(HunterRank rank);
    List<Dungeon> findByDungeonType(String dungeonType);
    List<Dungeon> findByIsBossTrue();
    Optional<Dungeon> findByName(String name);
    boolean existsByName(String name);
}
