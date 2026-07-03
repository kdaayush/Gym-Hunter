package com.gymhunter.repository;

import com.gymhunter.entity.ProgressEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProgressEntryRepository extends JpaRepository<ProgressEntry, Long> {
    List<ProgressEntry> findByUserIdOrderByEntryDateDesc(Long userId);
}
