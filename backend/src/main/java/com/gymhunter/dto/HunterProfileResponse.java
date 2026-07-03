package com.gymhunter.dto;

import com.gymhunter.entity.HunterRank;
import com.gymhunter.entity.PhysiqueStage;
import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class HunterProfileResponse {
    private Long id;
    private String username;
    private String email;

    // Physical
    private Integer age;
    private String gender;
    private Double height;
    private Double weight;
    private Double bodyFatPercentage;
    private String fitnessExperience;
    private String availableEquipment;
    private String fitnessGoal;

    // RPG
    private String rank;
    private String rankDisplayName;
    private Integer level;
    private Long currentXp;
    private Long totalXp;
    private Long xpForNextLevel;

    // Stats
    private Integer strengthStat;
    private Integer enduranceStat;
    private Integer disciplineStat;
    private Integer recoveryStat;
    private Integer consistencyStat;

    // Streak
    private Integer currentStreak;
    private Integer longestStreak;

    // Evolution
    private String physiqueStage;
    private String physiqueStageDescription;

    private String avatarUrl;
}
