package com.gymhunter.repository;

import com.gymhunter.entity.SkillNode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SkillNodeRepository extends JpaRepository<SkillNode, Long> {
    List<SkillNode> findByCategory(String category);
    List<SkillNode> findAllByOrderByTierAscCategoryAsc();
    Optional<SkillNode> findByName(String name);
    boolean existsByName(String name);
}
