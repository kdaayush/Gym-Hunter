package com.gymhunter.repository;

import com.gymhunter.entity.UserSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserSkillRepository extends JpaRepository<UserSkill, Long> {
    List<UserSkill> findByUserId(Long userId);
    boolean existsByUserIdAndSkillNodeId(Long userId, Long skillNodeId);
    boolean existsByUserIdAndSkillNodeName(Long userId, String skillNodeName);
}
