package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * User's progress through a Battle Pass season.
 */
@Entity
@Table(name = "battle_pass_progress", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "battle_pass_id"})
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class BattlePassProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "battle_pass_id", nullable = false)
    private BattlePass battlePass;

    @Builder.Default
    private Integer currentTier = 0;

    @Builder.Default
    private Long currentXp = 0L;

    @Builder.Default
    private Boolean premium = false;

    @Column(columnDefinition = "TEXT")
    private String claimedRewards; // JSON: list of claimed tier indices

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
