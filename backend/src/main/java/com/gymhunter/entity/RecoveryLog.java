package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Daily recovery log entry for the Recovery System.
 */
@Entity
@Table(name = "recovery_logs")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class RecoveryLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Double sleepHours;
    private Integer hydrationMl;
    private Integer caloriesConsumed;
    private Integer workoutVolume; // total sets * reps
    @Builder.Default
    private Boolean restDay = false;

    @Builder.Default
    private Integer recoveryScore = 50; // 0-100

    private String readinessState; // READY_TO_TRAIN, MODERATE_FATIGUE, RECOVERY_NEEDED

    private LocalDate logDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (logDate == null) logDate = LocalDate.now();
    }
}
