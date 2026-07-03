package com.gymhunter.service;

import com.gymhunter.dto.ForecastResponse;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ForecastService {

    private final HunterProfileRepository profileRepository;

    public ForecastResponse generateForecast(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        double currentWeight = profile.getWeight();
        double currentFat = profile.getBodyFatPercentage() != null ? profile.getBodyFatPercentage() : 18.0;
        String goal = profile.getFitnessGoal();

        List<ForecastResponse.ForecastPoint> weightPoints = new ArrayList<>();
        List<ForecastResponse.ForecastPoint> fatPoints = new ArrayList<>();
        List<ForecastResponse.ForecastPoint> strengthPoints = new ArrayList<>();

        LocalDate today = LocalDate.now();
        double weightRate = "lose_fat".equals(goal) ? -0.5 : "build_muscle".equals(goal) ? 0.25 : 0.0;
        double fatRate = "lose_fat".equals(goal) ? -0.2 : "build_muscle".equals(goal) ? 0.05 : 0.0;

        for (int i = 0; i <= 4; i++) {
            LocalDate futureDate = today.plusWeeks(i * 2);
            double projectedWeight = currentWeight + (weightRate * i * 2);
            double projectedFat = currentFat + (fatRate * i * 2);
            double projectedStrength = profile.getStrengthStat() + (i * 2.5);

            weightPoints.add(ForecastResponse.ForecastPoint.builder()
                    .date(futureDate.toString())
                    .value(projectedWeight)
                    .lowerBound(projectedWeight - 1.0)
                    .upperBound(projectedWeight + 1.0)
                    .build());

            fatPoints.add(ForecastResponse.ForecastPoint.builder()
                    .date(futureDate.toString())
                    .value(projectedFat)
                    .lowerBound(Math.max(3.0, projectedFat - 0.5))
                    .upperBound(projectedFat + 0.5)
                    .build());

            strengthPoints.add(ForecastResponse.ForecastPoint.builder()
                    .date(futureDate.toString())
                    .value(projectedStrength)
                    .lowerBound(projectedStrength - 3)
                    .upperBound(projectedStrength + 3)
                    .build());
        }

        return ForecastResponse.builder()
                .weightForecast(weightPoints)
                .bodyFatForecast(fatPoints)
                .strengthForecast(strengthPoints)
                .estimatedRankPromotionDate(today.plusDays(30).toString())
                .estimatedNextLevel("Level " + (profile.getLevel() + 1) + " expected in 4 days")
                .build();
    }
}
