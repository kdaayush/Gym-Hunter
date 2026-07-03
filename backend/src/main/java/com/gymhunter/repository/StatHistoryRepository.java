package com.gymhunter.repository;

import com.gymhunter.entity.StatHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface StatHistoryRepository extends JpaRepository<StatHistory, Long> {
    List<StatHistory> findByUserIdOrderBySnapshotDateDesc(Long userId);
    List<StatHistory> findTop30ByUserIdOrderBySnapshotDateDesc(Long userId);
    Optional<StatHistory> findByUserIdAndSnapshotDate(Long userId, LocalDate date);
}
