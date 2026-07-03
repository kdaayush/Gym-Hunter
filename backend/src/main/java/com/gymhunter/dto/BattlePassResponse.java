package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BattlePassResponse {
    private Long seasonId;
    private String seasonName;
    private String startDate;
    private String endDate;
    private Integer totalTiers;
    private Integer currentTier;
    private Long currentXp;
    private Integer xpPerTier;
    private Boolean premium;
    private List<TierReward> freeTrack;
    private List<TierReward> premiumTrack;
    private List<Integer> claimedTiers;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TierReward {
        private Integer tier;
        private String name;
        private String type; // TITLE, XP_BOOST, BADGE, THEME, COSMETIC
        private String description;
        private Boolean claimed;
    }
}
