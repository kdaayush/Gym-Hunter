package com.gymhunter.dto;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RecoveryLogRequest {
    private Double sleepHours;
    private Integer hydrationMl;
    private Integer caloriesConsumed;
    private Integer workoutVolume;
    private Boolean restDay;
}
