package com.gymhunter.repository;

import com.gymhunter.entity.NutritionPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NutritionPlanRepository extends JpaRepository<NutritionPlan, Long> {
    Optional<NutritionPlan> findByUserId(Long userId);
}
