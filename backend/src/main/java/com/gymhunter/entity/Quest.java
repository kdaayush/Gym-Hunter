package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Quest entity representing daily/weekly challenges that award XP.
 */
@Entity
@Table(name = "quests")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Quest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(nullable = false)
    private String questType; // DAILY, WEEKLY

    @Column(nullable = false)
    private String category; // WORKOUT, NUTRITION, HYDRATION, STEPS, SLEEP, STRENGTH

    private Integer targetValue;
    @Builder.Default
    private Integer currentProgress = 0;

    @Builder.Default
    private Integer xpReward = 50;

    @Builder.Default
    private Boolean completed = false;

    private LocalDate assignedDate;
    private LocalDateTime completedAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
