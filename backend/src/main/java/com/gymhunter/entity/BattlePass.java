package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Battle Pass season definition.
 */
@Entity
@Table(name = "battle_passes")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class BattlePass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String seasonName;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Builder.Default
    private Integer totalTiers = 30;

    @Builder.Default
    private Integer xpPerTier = 500;

    @Column(columnDefinition = "TEXT")
    private String freeRewards; // JSON: rewards for free track

    @Column(columnDefinition = "TEXT")
    private String premiumRewards; // JSON: rewards for premium track

    @Builder.Default
    private Boolean active = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
