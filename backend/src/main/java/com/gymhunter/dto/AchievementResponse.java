package com.gymhunter.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AchievementResponse {
    private Long id;
    private String name;
    private String description;
    private String icon;
    private String rarity;
    private LocalDateTime unlockedAt;
}
