package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ExamResponse {
    private Long id;
    private String targetRank;
    private String targetRankDisplay;
    private Boolean passed;
    private Boolean active;
    private List<ExamRequirementDto> requirements;
    private String startedAt;
    private String completedAt;
    private Double overallProgress; // 0-100%

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ExamRequirementDto {
        private Long id;
        private String description;
        private String requirementType;
        private Integer targetValue;
        private Integer currentProgress;
        private Boolean completed;
        private Double progressPercentage;
    }
}
