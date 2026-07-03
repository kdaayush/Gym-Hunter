package com.gymhunter.entity;

/**
 * Hunter rank progression from E (beginner) to S (elite).
 * Inspired by action-fantasy RPG ranking systems.
 */
public enum HunterRank {
    E_RANK("E Rank Hunter", 0, 0),
    D_RANK("D Rank Hunter", 10, 1000),
    C_RANK("C Rank Hunter", 25, 5000),
    B_RANK("B Rank Hunter", 45, 15000),
    A_RANK("A Rank Hunter", 70, 40000),
    S_RANK("S Rank Hunter", 90, 100000);

    private final String displayName;
    private final int requiredLevel;
    private final int requiredXp;

    HunterRank(String displayName, int requiredLevel, int requiredXp) {
        this.displayName = displayName;
        this.requiredLevel = requiredLevel;
        this.requiredXp = requiredXp;
    }

    public String getDisplayName() { return displayName; }
    public int getRequiredLevel() { return requiredLevel; }
    public int getRequiredXp() { return requiredXp; }

    /**
     * Determines rank based on current level.
     */
    public static HunterRank fromLevel(int level) {
        if (level >= 90) return S_RANK;
        if (level >= 70) return A_RANK;
        if (level >= 45) return B_RANK;
        if (level >= 25) return C_RANK;
        if (level >= 10) return D_RANK;
        return E_RANK;
    }
}
