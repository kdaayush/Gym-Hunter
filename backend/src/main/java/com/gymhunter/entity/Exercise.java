package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Individual exercise within a workout plan.
 */
@Entity
@Table(name = "exercises")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Exercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workout_plan_id", nullable = false)
    private WorkoutPlan workoutPlan;

    @Column(nullable = false)
    private String name;

    private Integer sets;
    private Integer reps;
    private Integer restSeconds;
    private String notes;
    private Integer orderIndex;
}
