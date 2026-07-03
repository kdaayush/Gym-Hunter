package com.gymhunter.entity;

/**
 * Physique evolution stages from beginner to elite.
 */
public enum PhysiqueStage {
    BEGINNER("Beginner", "Just started the journey"),
    AVERAGE("Average", "Building foundational fitness"),
    ATHLETIC("Athletic", "Noticeable fitness and definition"),
    MUSCULAR("Muscular", "Strong, well-developed physique"),
    ELITE("Elite", "Peak physical condition");

    private final String displayName;
    private final String description;

    PhysiqueStage(String displayName, String description) {
        this.displayName = displayName;
        this.description = description;
    }

    public String getDisplayName() { return displayName; }
    public String getDescription() { return description; }
}
