package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Dungeon entity — transforms workouts into game-like dungeon challenges.
 * Includes regular dungeons and boss dungeons with milestone requirements.
 */
@Entity
@Table(name = "dungeons")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Dungeon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String dungeonType; // BEGINNER, STRENGTH, HYPERTROPHY, FAT_LOSS, ENDURANCE

    @Column(nullable = false)
    private String difficulty; // EASY, MEDIUM, HARD, EXTREME

    @Builder.Default
    private Integer xpReward = 200;

    @Builder.Default
    private Boolean isBoss = false;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private HunterRank requiredRank = HunterRank.E_RANK;

    @Builder.Default
    private Integer requiredLevel = 1;

    @Column(columnDefinition = "TEXT")
    private String unlockRequirements; // JSON description

    @Column(columnDefinition = "TEXT")
    private String exercises; // JSON: list of exercise configs

    private Integer estimatedDuration; // minutes

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
