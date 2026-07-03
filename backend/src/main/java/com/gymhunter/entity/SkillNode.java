package com.gymhunter.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Skill Tree node — represents an unlockable skill in the RPG system.
 * Skills are organized in categories with tier-based prerequisites.
 */
@Entity
@Table(name = "skill_nodes")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class SkillNode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String category; // COMBAT, RECOVERY, NUTRITION, DISCIPLINE, ENDURANCE, ELITE

    @Builder.Default
    private Integer tier = 1; // 1-5, higher tiers require lower tiers

    @Builder.Default
    private Integer cost = 1; // skill points to unlock

    private String effect; // JSON: { "type": "XP_BOOST", "value": 10 }

    private String icon;

    private String prerequisiteSkill; // name of required skill (null for root nodes)

    @Builder.Default
    private Integer positionX = 0; // for visual layout

    @Builder.Default
    private Integer positionY = 0; // for visual layout
}
