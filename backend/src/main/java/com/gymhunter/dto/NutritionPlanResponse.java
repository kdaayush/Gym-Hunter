package com.gymhunter.dto;

import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class NutritionPlanResponse {
    private Long id;
    private Integer dailyCalories;
    private Integer proteinGrams;
    private Integer carbsGrams;
    private Integer fatGrams;
    private Integer waterMl;
    private String activityLevel;
    private String mealSuggestions;
}
