package com.gymhunter.service;

import com.gymhunter.dto.ProgressResponse;
import com.gymhunter.entity.Achievement;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.ProgressEntry;
import com.gymhunter.entity.User;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.AchievementRepository;
import com.gymhunter.repository.HunterProfileRepository;
import com.gymhunter.repository.ProgressEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProgressService {

    private final ProgressEntryRepository progressRepository;
    private final HunterProfileRepository profileRepository;
    private final AchievementRepository achievementRepository;
    private final RankingService rankingService;

    @Transactional
    public ProgressResponse logProgress(User user, Double weight, Double bodyFatPercentage, String photoUrl, String notes) {
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        ProgressEntry entry = ProgressEntry.builder()
                .user(user)
                .weight(weight)
                .bodyFatPercentage(bodyFatPercentage)
                .photoUrl(photoUrl)
                .notes(notes)
                .entryDate(LocalDate.now())
                .build();

        progressRepository.save(entry);

        // Update profile current weight and body fat %
        if (weight != null) {
            profile.setWeight(weight);
        }
        if (bodyFatPercentage != null) {
            profile.setBodyFatPercentage(bodyFatPercentage);
        }

        // Award consistency stat
        profile.setConsistencyStat(Math.min(100, profile.getConsistencyStat() + 2));

        // Award 50 XP for check-in
        rankingService.awardXp(profile, 50);

        // Check for achievements
        checkAchievements(user, profile);

        profileRepository.save(profile);

        return toResponse(entry);
    }

    public List<ProgressResponse> getProgressHistory(Long userId) {
        return progressRepository.findByUserIdOrderByEntryDateDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    public List<Achievement> getAchievements(Long userId) {
        return achievementRepository.findByUserIdOrderByUnlockedAtDesc(userId);
    }

    @Transactional
    public void checkAchievements(User user, HunterProfile profile) {
        // Achievement 1: First Step (Profile Created)
        unlockAchievement(user, "First Step", "Began the Gym Hunter journey.", "compass", "COMMON");

        // Achievement 2: Level 10
        if (profile.getLevel() >= 10) {
            unlockAchievement(user, "Level 10 Hunter", "Reached level 10.", "shield", "COMMON");
        }

        // Achievement 3: Level 50
        if (profile.getLevel() >= 50) {
            unlockAchievement(user, "Ascended Hunter", "Reached level 50.", "sword", "EPIC");
        }

        // Achievement 4: Rank promotion to S Rank
        if ("S_RANK".equals(profile.getRank().name())) {
            unlockAchievement(user, "S-Rank Legend", "Reached the pinnacle S-Rank.", "crown", "LEGENDARY");
        }

        // Achievement 5: Streak 7 Days
        if (profile.getCurrentStreak() >= 7) {
            unlockAchievement(user, "Consistency Adept", "Maintained a 7-day streak.", "flame", "RARE");
        }

        // Achievement 6: Streak 30 Days
        if (profile.getCurrentStreak() >= 30) {
            unlockAchievement(user, "Unstoppable", "Maintained a 30-day streak.", "zap", "EPIC");
        }
    }

    private void unlockAchievement(User user, String name, String desc, String icon, String rarity) {
        if (!achievementRepository.existsByUserIdAndName(user.getId(), name)) {
            Achievement achievement = Achievement.builder()
                    .user(user)
                    .name(name)
                    .description(desc)
                    .icon(icon)
                    .rarity(rarity)
                    .build();
            achievementRepository.save(achievement);
        }
    }

    private ProgressResponse toResponse(ProgressEntry e) {
        return ProgressResponse.builder()
                .id(e.getId())
                .weight(e.getWeight())
                .bodyFatPercentage(e.getBodyFatPercentage())
                .photoUrl(e.getPhotoUrl())
                .notes(e.getNotes())
                .entryDate(e.getEntryDate())
                .build();
    }
}
