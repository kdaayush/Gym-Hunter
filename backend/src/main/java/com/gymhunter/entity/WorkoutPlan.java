package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Workout plan containing a structured list of exercises.
 */
@Entity
@Table(name = "workout_plans")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class WorkoutPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String name;

    private String description;
    private String targetMuscleGroup; // PUSH, PULL, LEGS, UPPER, LOWER, FULL_BODY
    private String difficulty; // BEGINNER, INTERMEDIATE, ADVANCED
    private Integer estimatedDuration; // minutes
    private Integer xpReward;

    // Dungeon System Features
    @Builder.Default
    private Boolean isBossDungeon = false;
    private String dungeonType;

    @OneToMany(mappedBy = "workoutPlan", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Exercise> exercises = new ArrayList<>();

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
