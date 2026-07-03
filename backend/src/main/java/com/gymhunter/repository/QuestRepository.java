package com.gymhunter.repository;

import com.gymhunter.entity.Quest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface QuestRepository extends JpaRepository<Quest, Long> {
    List<Quest> findByUserIdAndAssignedDateAndQuestType(Long userId, LocalDate date, String questType);
    List<Quest> findByUserIdAndAssignedDate(Long userId, LocalDate date);
    List<Quest> findByUserIdAndCompletedFalse(Long userId);
    List<Quest> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByUserIdAndCompletedTrue(Long userId);
}
