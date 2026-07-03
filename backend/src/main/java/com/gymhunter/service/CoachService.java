package com.gymhunter.service;

import com.gymhunter.dto.CoachRecommendation;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CoachService {

    private final HunterProfileRepository profileRepository;

    public List<CoachRecommendation> getRecommendations(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        List<CoachRecommendation> recs = new ArrayList<>();

        // Readiness score check
        if (profile.getReadinessScore() < 50) {
            recs.add(CoachRecommendation.builder()
                    .category("RECOVERY")
                    .title("High Fatigue Detected")
                    .message("Your recovery score is low. Avoid heavy lifting today. Focus on light cardio or a recovery workout.")
                    .priority("HIGH")
                    .icon("alert-triangle")
                    .build());
        } else {
            recs.add(CoachRecommendation.builder()
                    .category("RECOVERY")
                    .title("Ready to Conquer")
                    .message("System status clear. Optimize training output with a progressive overload attempt today.")
                    .priority("LOW")
                    .icon("zap")
                    .build());
        }

        // Streak & Consistency check
        if (profile.getCurrentStreak() < 3) {
            recs.add(CoachRecommendation.builder()
                    .category("CONSISTENCY")
                    .title("Streak Recharge Required")
                    .message("Complete any activity or log a meal to reactivate your daily multiplier streak.")
                    .priority("HIGH")
                    .icon("flame")
                    .build());
        }

        // Rank Promotion check
        if (profile.getLevel() >= profile.getRank().getRequiredLevel() + 5) {
            recs.add(CoachRecommendation.builder()
                    .category("WORKOUT")
                    .title("Hunter Exam Available")
                    .message("You've exceeded the minimum level threshold. Register at the Hunter Exam Center to unlock your next rank promotion.")
                    .priority("MEDIUM")
                    .icon("award")
                    .build());
        }

        return recs;
    }
}
