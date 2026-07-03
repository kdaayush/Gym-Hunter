package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class WorkoutPlanResponse {
    private Long id;
    private String name;
    private String description;
    private String targetMuscleGroup;
    private String difficulty;
    private Integer estimatedDuration;
    private Integer xpReward;
    private Boolean isBossDungeon;
    private String dungeonType;
    private List<ExerciseDto> exercises;

    @Getter @Setter
    @NoArgsConstructor @AllArgsConstructor
    @Builder
    public static class ExerciseDto {
        private Long id;
        private String name;
        private Integer sets;
        private Integer reps;
        private Integer restSeconds;
        private String notes;
        private Integer orderIndex;
    }
}
