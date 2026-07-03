package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CoachRecommendation {
    private String category; // RECOVERY, NUTRITION, WORKOUT, CONSISTENCY, PLATEAU
    private String title;
    private String message;
    private String priority; // HIGH, MEDIUM, LOW
    private String icon;
}
