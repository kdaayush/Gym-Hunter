package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Historical snapshot of a user's character stats for growth tracking.
 */
@Entity
@Table(name = "stat_history")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class StatHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Integer strengthStat;
    private Integer enduranceStat;
    private Integer disciplineStat;
    private Integer recoveryStat;
    private Integer consistencyStat;
    private Integer agilityStat;
    private Integer level;

    private LocalDate snapshotDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (snapshotDate == null) snapshotDate = LocalDate.now();
    }
}
