package com.gymhunter.dto;

import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class XpGainResponse {
    private Integer xpGained;
    private Long currentXp;
    private Long totalXp;
    private Integer level;
    private String rank;
    private Boolean leveledUp;
    private Boolean rankedUp;
    private String newRank;
    private String achievementUnlocked;
}
