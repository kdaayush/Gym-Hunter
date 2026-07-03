package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Individual requirement within a Hunter Examination.
 */
@Entity
@Table(name = "exam_requirements")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ExamRequirement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private HunterExam exam;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private String requirementType; // WORKOUT_COUNT, STREAK, PROTEIN_DAYS, STRENGTH_TEST, DUNGEON_CLEAR

    @Column(nullable = false)
    private Integer targetValue;

    @Builder.Default
    private Integer currentProgress = 0;

    @Builder.Default
    private Boolean completed = false;
}
