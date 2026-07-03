package com.gymhunter.service;

import com.gymhunter.dto.BattlePassResponse;
import com.gymhunter.entity.BattlePass;
import com.gymhunter.entity.BattlePassProgress;
import com.gymhunter.entity.User;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.BattlePassProgressRepository;
import com.gymhunter.repository.BattlePassRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BattlePassService {

    private final BattlePassRepository passRepository;
    private final BattlePassProgressRepository progressRepository;

    public void seedBattlePass() {
        if (passRepository.count() > 0) return;

        passRepository.save(BattlePass.builder()
                .seasonName("Season 1: Shadow Monarch Rise")
                .startDate(LocalDate.now().withDayOfMonth(1))
                .endDate(LocalDate.now().plusMonths(1).withDayOfMonth(1).minusDays(1))
                .totalTiers(10)
                .xpPerTier(500)
                .freeRewards("[{\"tier\":1,\"name\":\"Title: Novice Lifter\",\"type\":\"TITLE\",\"description\":\"Novice Title\"},{\"tier\":5,\"name\":\"50% XP Boost (1hr)\",\"type\":\"XP_BOOST\",\"description\":\"XP boost\"}]")
                .premiumRewards("[{\"tier\":1,\"name\":\"Aura: Shadow Flurry\",\"type\":\"COSMETIC\",\"description\":\"Exclusive aura effect\"},{\"tier\":10,\"name\":\"Theme: Obsidian Void\",\"type\":\"THEME\",\"description\":\"Dark theme layout\"}]")
                .active(true)
                .build());
    }

    public BattlePassResponse getProgress(Long userId) {
        BattlePass activePass = passRepository.findByActiveTrue()
                .orElseThrow(() -> ApiException.notFound("No active battle pass season found"));

        BattlePassProgress progress = progressRepository.findByUserIdAndBattlePassId(userId, activePass.getId())
                .orElseGet(() -> BattlePassProgress.builder()
                        .battlePass(activePass)
                        .currentTier(0)
                        .currentXp(0L)
                        .premium(false)
                        .claimedRewards("[]")
                        .build());

        // Mapping reward tracks (simplified dummy parser for JSON strings)
        List<BattlePassResponse.TierReward> freeRewards = new ArrayList<>();
        freeRewards.add(BattlePassResponse.TierReward.builder().tier(1).name("Title: Novice Lifter").type("TITLE").description("Novice Title").claimed(false).build());
        freeRewards.add(BattlePassResponse.TierReward.builder().tier(5).name("50% XP Boost (1hr)").type("XP_BOOST").description("XP boost").claimed(false).build());

        List<BattlePassResponse.TierReward> premiumRewards = new ArrayList<>();
        premiumRewards.add(BattlePassResponse.TierReward.builder().tier(1).name("Aura: Shadow Flurry").type("COSMETIC").description("Exclusive aura effect").claimed(false).build());
        premiumRewards.add(BattlePassResponse.TierReward.builder().tier(10).name("Theme: Obsidian Void").type("THEME").description("Dark theme layout").claimed(false).build());

        return BattlePassResponse.builder()
                .seasonId(activePass.getId())
                .seasonName(activePass.getSeasonName())
                .startDate(activePass.getStartDate().toString())
                .endDate(activePass.getEndDate().toString())
                .totalTiers(activePass.getTotalTiers())
                .xpPerTier(activePass.getXpPerTier())
                .currentTier(progress.getCurrentTier())
                .currentXp(progress.getCurrentXp())
                .premium(progress.getPremium())
                .freeTrack(freeRewards)
                .premiumTrack(premiumRewards)
                .claimedTiers(new ArrayList<>())
                .build();
    }

    @Transactional
    public BattlePassResponse addSeasonXp(User user, long xp) {
        BattlePass activePass = passRepository.findByActiveTrue()
                .orElseThrow(() -> ApiException.notFound("No active battle pass season"));

        BattlePassProgress progress = progressRepository.findByUserIdAndBattlePassId(user.getId(), activePass.getId())
                .orElseGet(() -> {
                    BattlePassProgress p = BattlePassProgress.builder()
                            .user(user)
                            .battlePass(activePass)
                            .currentTier(0)
                            .currentXp(0L)
                            .premium(false)
                            .claimedRewards("[]")
                            .build();
                    return progressRepository.save(p);
                });

        progress.setCurrentXp(progress.getCurrentXp() + xp);
        
        while (progress.getCurrentXp() >= activePass.getXpPerTier() && progress.getCurrentTier() < activePass.getTotalTiers()) {
            progress.setCurrentXp(progress.getCurrentXp() - activePass.getXpPerTier());
            progress.setCurrentTier(progress.getCurrentTier() + 1);
        }

        progressRepository.save(progress);
        return getProgress(user.getId());
    }

    @Transactional
    public BattlePassResponse buyPremium(User user) {
        BattlePass activePass = passRepository.findByActiveTrue()
                .orElseThrow(() -> ApiException.notFound("No active season"));

        BattlePassProgress progress = progressRepository.findByUserIdAndBattlePassId(user.getId(), activePass.getId())
                .orElseGet(() -> BattlePassProgress.builder().user(user).battlePass(activePass).build());

        progress.setPremium(true);
        progressRepository.save(progress);
        return getProgress(user.getId());
    }
}
