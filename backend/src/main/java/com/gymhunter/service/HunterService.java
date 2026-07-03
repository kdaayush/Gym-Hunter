package com.gymhunter.service;

import com.gymhunter.dto.HunterProfileRequest;
import com.gymhunter.dto.HunterProfileResponse;
import com.gymhunter.entity.*;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

/**
 * Hunter profile management service.
 */
@Service
@RequiredArgsConstructor
public class HunterService {

    private final HunterProfileRepository profileRepository;
    private final RankingService rankingService;

    /**
     * Create a new hunter profile during onboarding.
     */
    @Transactional
    public HunterProfileResponse createProfile(User user, HunterProfileRequest request) {
        if (profileRepository.existsByUserId(user.getId())) {
            throw ApiException.conflict("Hunter profile already exists");
        }

        HunterProfile profile = HunterProfile.builder()
                .user(user)
                .age(request.getAge())
                .gender(request.getGender())
                .height(request.getHeight())
                .weight(request.getWeight())
                .bodyFatPercentage(request.getBodyFatPercentage())
                .fitnessExperience(request.getFitnessExperience())
                .availableEquipment(request.getAvailableEquipment())
                .fitnessGoal(request.getFitnessGoal())
                .lastActiveDate(LocalDate.now())
                .build();

        // Calculate initial RPG stats based on fitness data
        rankingService.calculateInitialStats(profile);

        // Determine physique stage
        profile.setPhysiqueStage(determinePhysiqueStage(profile));

        profileRepository.save(profile);
        return toResponse(profile);
    }

    /**
     * Get hunter profile for a user.
     */
    public HunterProfileResponse getProfile(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Hunter profile not found"));
        return toResponse(profile);
    }

    /**
     * Update hunter profile.
     */
    @Transactional
    public HunterProfileResponse updateProfile(Long userId, HunterProfileRequest request) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Hunter profile not found"));

        profile.setAge(request.getAge());
        profile.setGender(request.getGender());
        profile.setHeight(request.getHeight());
        profile.setWeight(request.getWeight());
        profile.setBodyFatPercentage(request.getBodyFatPercentage());
        profile.setFitnessExperience(request.getFitnessExperience());
        profile.setAvailableEquipment(request.getAvailableEquipment());
        profile.setFitnessGoal(request.getFitnessGoal());
        profile.setPhysiqueStage(determinePhysiqueStage(profile));

        profileRepository.save(profile);
        return toResponse(profile);
    }

    /**
     * Update daily streak.
     */
    @Transactional
    public void updateStreak(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Hunter profile not found"));

        LocalDate today = LocalDate.now();
        LocalDate lastActive = profile.getLastActiveDate();

        if (lastActive == null || lastActive.isBefore(today.minusDays(1))) {
            profile.setCurrentStreak(1);
        } else if (lastActive.equals(today.minusDays(1))) {
            profile.setCurrentStreak(profile.getCurrentStreak() + 1);
        }
        // If lastActive == today, don't increment

        if (profile.getCurrentStreak() > profile.getLongestStreak()) {
            profile.setLongestStreak(profile.getCurrentStreak());
        }

        profile.setLastActiveDate(today);
        profileRepository.save(profile);
    }

    /**
     * Determine physique evolution stage based on body composition and stats.
     */
    private PhysiqueStage determinePhysiqueStage(HunterProfile profile) {
        Double bf = profile.getBodyFatPercentage();
        int avgStat = (profile.getStrengthStat() + profile.getEnduranceStat()) / 2;

        if (bf != null && bf <= 10 && avgStat >= 80) return PhysiqueStage.ELITE;
        if (bf != null && bf <= 14 && avgStat >= 60) return PhysiqueStage.MUSCULAR;
        if (bf != null && bf <= 18 && avgStat >= 40) return PhysiqueStage.ATHLETIC;
        if (bf != null && bf <= 25 && avgStat >= 20) return PhysiqueStage.AVERAGE;
        return PhysiqueStage.BEGINNER;
    }

    /**
     * Map entity to response DTO.
     */
    private HunterProfileResponse toResponse(HunterProfile p) {
        return HunterProfileResponse.builder()
                .id(p.getId())
                .username(p.getUser().getUsername())
                .email(p.getUser().getEmail())
                .age(p.getAge())
                .gender(p.getGender())
                .height(p.getHeight())
                .weight(p.getWeight())
                .bodyFatPercentage(p.getBodyFatPercentage())
                .fitnessExperience(p.getFitnessExperience())
                .availableEquipment(p.getAvailableEquipment())
                .fitnessGoal(p.getFitnessGoal())
                .rank(p.getRank().name())
                .rankDisplayName(p.getRank().getDisplayName())
                .level(p.getLevel())
                .currentXp(p.getCurrentXp())
                .totalXp(p.getTotalXp())
                .xpForNextLevel(p.getXpForNextLevel())
                .strengthStat(p.getStrengthStat())
                .enduranceStat(p.getEnduranceStat())
                .disciplineStat(p.getDisciplineStat())
                .recoveryStat(p.getRecoveryStat())
                .consistencyStat(p.getConsistencyStat())
                .currentStreak(p.getCurrentStreak())
                .longestStreak(p.getLongestStreak())
                .physiqueStage(p.getPhysiqueStage().getDisplayName())
                .physiqueStageDescription(p.getPhysiqueStage().getDescription())
                .avatarUrl(p.getAvatarUrl())
                .build();
    }
}
