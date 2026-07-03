package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Hunter Examination — required for rank promotion.
 * Each exam has multiple requirements that must all be fulfilled.
 */
@Entity
@Table(name = "hunter_exams")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class HunterExam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HunterRank targetRank;

    @Builder.Default
    private Boolean passed = false;

    @Builder.Default
    private Boolean active = true;

    @OneToMany(mappedBy = "exam", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ExamRequirement> requirements = new ArrayList<>();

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
