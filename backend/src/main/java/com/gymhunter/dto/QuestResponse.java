package com.gymhunter.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class QuestResponse {
    private Long id;
    private String title;
    private String description;
    private String questType;
    private String category;
    private Integer targetValue;
    private Integer currentProgress;
    private Integer xpReward;
    private Boolean completed;
    private LocalDate assignedDate;
    private LocalDateTime completedAt;
}
