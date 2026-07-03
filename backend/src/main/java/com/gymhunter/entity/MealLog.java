package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Daily meal log entry for tracking nutrition compliance.
 */
@Entity
@Table(name = "meal_logs")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class MealLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String mealName;
    private Integer calories;
    private Integer protein;
    private Integer carbs;
    private Integer fat;

    private LocalDate logDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
