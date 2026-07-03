package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RecoveryResponse {
    private Integer recoveryScore;
    private String readinessState;
    private Double sleepHours;
    private Integer hydrationMl;
    private Integer caloriesConsumed;
    private Integer workoutVolume;
    private Boolean restDay;
    private String logDate;
    private List<RecoveryHistoryEntry> history;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RecoveryHistoryEntry {
        private Integer recoveryScore;
        private String readinessState;
        private String date;
    }
}
