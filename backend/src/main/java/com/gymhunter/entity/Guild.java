package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Guild entity — social groups that compete together.
 */
@Entity
@Table(name = "guilds")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Guild {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String emblem; // icon identifier

    @Builder.Default
    private Long totalXp = 0L;

    @Builder.Default
    private Integer level = 1;

    @Builder.Default
    private Integer memberCount = 0;

    @Builder.Default
    private Integer maxMembers = 30;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
