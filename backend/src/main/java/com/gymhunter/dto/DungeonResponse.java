package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DungeonResponse {
    private Long id;
    private String name;
    private String description;
    private String dungeonType;
    private String difficulty;
    private Integer xpReward;
    private Boolean isBoss;
    private String requiredRank;
    private Integer requiredLevel;
    private String unlockRequirements;
    private Integer estimatedDuration;
    // User-specific progress
    private Integer completionPercentage;
    private Boolean completed;
    private Integer attempts;
    private Boolean locked;
}
