package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Hunter profile containing all RPG progression data, physical stats,
 * and fitness information.
 */
@Entity
@Table(name = "hunter_profiles")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class HunterProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // Physical attributes
    private Integer age;
    private String gender;
    private Double height;       // cm
    private Double weight;       // kg
    private Double bodyFatPercentage;
    private String fitnessExperience; // beginner, intermediate, advanced
    private String availableEquipment; // home, gym, minimal
    private String fitnessGoal;       // lose_fat, build_muscle, maintain, recomp

    // RPG Stats
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private HunterRank rank = HunterRank.E_RANK;

    @Builder.Default
    private Integer level = 1;

    @Builder.Default
    private Long currentXp = 0L;

    @Builder.Default
    private Long totalXp = 0L;

    // Game Stats (0-100 scale)
    @Builder.Default
    private Integer strengthStat = 10;

    // Recovery System
    @Builder.Default
    private Integer readinessScore = 100; // 0-100
    @Builder.Default
    private Integer fatigueLevel = 0; // 0-100
    @Builder.Default
    private Integer enduranceStat = 10;
    @Builder.Default
    private Integer disciplineStat = 10;
    @Builder.Default
    private Integer recoveryStat = 10;
    @Builder.Default
    private Integer consistencyStat = 10;
    @Builder.Default
    private Integer agilityStat = 10;

    // Skill Tree
    @Builder.Default
    private Integer skillPoints = 0;

    // Activity counters (for exam tracking)
    @Builder.Default
    private Integer totalWorkouts = 0;
    @Builder.Default
    private Integer totalProteinDays = 0;

    // Streak tracking
    @Builder.Default
    private Integer currentStreak = 0;
    @Builder.Default
    private Integer longestStreak = 0;
    private LocalDate lastActiveDate;

    // Physique evolution
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private PhysiqueStage physiqueStage = PhysiqueStage.BEGINNER;

    // Guild membership
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "guild_id")
    private Guild guild;

    // Profile photo
    private String avatarUrl;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    /**
     * Calculate XP required for next level.
     * Uses a quadratic curve: 100 * level^1.5
     */
    public long getXpForNextLevel() {
        return (long) (100 * Math.pow(level, 1.5));
    }
}
