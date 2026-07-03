package com.gymhunter.service;

import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.HunterRank;
import org.springframework.stereotype.Service;
import java.time.LocalDate;

/**
 * Core ranking and leveling engine.
 * Handles XP awards, level-ups, and rank promotions.
 */
@Service
public class RankingService {

    private com.gymhunter.repository.StatHistoryRepository statHistoryRepository;

    @org.springframework.beans.factory.annotation.Autowired
    public void setStatHistoryRepository(@org.springframework.context.annotation.Lazy com.gymhunter.repository.StatHistoryRepository statHistoryRepository) {
        this.statHistoryRepository = statHistoryRepository;
    }

    /**
     * Award XP to a hunter profile and process level-ups/rank-ups.
     */
    public XpGainResponse awardXp(HunterProfile profile, int xpAmount) {
        int oldLevel = profile.getLevel();

        profile.setCurrentXp(profile.getCurrentXp() + xpAmount);
        profile.setTotalXp(profile.getTotalXp() + xpAmount);

        boolean leveledUp = false;

        // Process level-ups (can level up multiple times in one award)
        while (profile.getCurrentXp() >= profile.getXpForNextLevel() && profile.getLevel() < 100) {
            profile.setCurrentXp(profile.getCurrentXp() - profile.getXpForNextLevel());
            profile.setLevel(profile.getLevel() + 1);
            profile.setSkillPoints(profile.getSkillPoints() + 1); // +1 skill point on level up
            leveledUp = true;

            // Boost stats on level up
            boostStatsOnLevelUp(profile);
        }

        // Record historical snapshot if they leveled up
        if (leveledUp && statHistoryRepository != null) {
            try {
                statHistoryRepository.save(com.gymhunter.entity.StatHistory.builder()
                        .user(profile.getUser())
                        .strengthStat(profile.getStrengthStat())
                        .enduranceStat(profile.getEnduranceStat())
                        .disciplineStat(profile.getDisciplineStat())
                        .recoveryStat(profile.getRecoveryStat())
                        .consistencyStat(profile.getConsistencyStat())
                        .agilityStat(profile.getAgilityStat())
                        .level(profile.getLevel())
                        .snapshotDate(LocalDate.now())
                        .build());
            } catch (Exception ignored) {}
        }

        return XpGainResponse.builder()
                .xpGained(xpAmount)
                .currentXp(profile.getCurrentXp())
                .totalXp(profile.getTotalXp())
                .level(profile.getLevel())
                .rank(profile.getRank().name())
                .leveledUp(leveledUp)
                .rankedUp(false) // Rank up is now handled via the examination system
                .newRank(null)
                .build();
    }

    /**
     * Increment stats slightly on each level up.
     */
    private void boostStatsOnLevelUp(HunterProfile profile) {
        profile.setStrengthStat(Math.min(100, profile.getStrengthStat() + 1));
        profile.setEnduranceStat(Math.min(100, profile.getEnduranceStat() + 1));
        profile.setDisciplineStat(Math.min(100, profile.getDisciplineStat() + 1));
        profile.setRecoveryStat(Math.min(100, profile.getRecoveryStat() + 1));
        profile.setConsistencyStat(Math.min(100, profile.getConsistencyStat() + 1));
    }

    /**
     * Calculate initial stats based on user's fitness data.
     */
    public void calculateInitialStats(HunterProfile profile) {
        int base = 10;

        // Adjust based on experience
        switch (profile.getFitnessExperience()) {
            case "intermediate" -> base = 25;
            case "advanced" -> base = 45;
        }

        profile.setStrengthStat(base);
        profile.setEnduranceStat(base);
        profile.setDisciplineStat(base - 5 > 0 ? base - 5 : 10);
        profile.setRecoveryStat(base);
        profile.setConsistencyStat(10); // Always starts low — must be earned

        // Set initial level based on experience
        switch (profile.getFitnessExperience()) {
            case "intermediate" -> {
                profile.setLevel(5);
                profile.setRank(HunterRank.E_RANK);
            }
            case "advanced" -> {
                profile.setLevel(15);
                profile.setRank(HunterRank.D_RANK);
            }
            default -> {
                profile.setLevel(1);
                profile.setRank(HunterRank.E_RANK);
            }
        }
    }
}
