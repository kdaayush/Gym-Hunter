package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Tracks a user's progress through a specific dungeon.
 */
@Entity
@Table(name = "dungeon_progress", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "dungeon_id"})
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class DungeonProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dungeon_id", nullable = false)
    private Dungeon dungeon;

    @Builder.Default
    private Integer completionPercentage = 0;

    @Builder.Default
    private Integer attempts = 0;

    @Builder.Default
    private Boolean completed = false;

    private LocalDateTime startedAt;
    private LocalDateTime completedAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (startedAt == null) startedAt = LocalDateTime.now();
    }
}
