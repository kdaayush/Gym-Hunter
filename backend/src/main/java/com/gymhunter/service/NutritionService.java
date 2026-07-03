package com.gymhunter.service;

import com.gymhunter.dto.MealLogRequest;
import com.gymhunter.dto.NutritionPlanResponse;
import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.MealLog;
import com.gymhunter.entity.NutritionPlan;
import com.gymhunter.entity.User;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import com.gymhunter.repository.MealLogRepository;
import com.gymhunter.repository.NutritionPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NutritionService {

    private final NutritionPlanRepository planRepository;
    private final MealLogRepository logRepository;
    private final HunterProfileRepository profileRepository;
    private final RankingService rankingService;

    @Transactional
    public NutritionPlanResponse generateNutritionPlan(User user) {
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        double weight = profile.getWeight();
        double height = profile.getHeight();
        int age = profile.getAge();
        String gender = profile.getGender();
        String goal = profile.getFitnessGoal();

        // Calculate BMR (Mifflin-St Jeor Equation)
        double bmr;
        if ("male".equalsIgnoreCase(gender)) {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
        } else {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }

        // TDEE estimate (assuming moderate activity)
        double tdee = bmr * 1.55;

        // Adjust based on goal
        int dailyCalories;
        double proteinMultiplier; // g/kg of weight
        double fatMultiplier = 0.8; // g/kg of weight

        switch (goal) {
            case "build_muscle" -> {
                dailyCalories = (int) (tdee + 300);
                proteinMultiplier = 2.0;
            }
            case "lose_fat" -> {
                dailyCalories = (int) (tdee - 500);
                proteinMultiplier = 2.2;
            }
            case "recomp" -> {
                dailyCalories = (int) tdee;
                proteinMultiplier = 2.2;
            }
            default -> { // maintain
                dailyCalories = (int) tdee;
                proteinMultiplier = 1.6;
            }
        }

        int proteinGrams = (int) (weight * proteinMultiplier);
        int fatGrams = (int) (weight * fatMultiplier);
        // Carbs are the remainder: (Calories - (Protein * 4 + Fat * 9)) / 4
        int carbsGrams = (dailyCalories - (proteinGrams * 4 + fatGrams * 9)) / 4;
        carbsGrams = Math.max(50, carbsGrams); // baseline carbs limit

        // Fluid intake goal (approx 35ml per kg of weight)
        int waterMl = (int) (weight * 35);
        waterMl = Math.max(2000, waterMl); // baseline minimum 2L

        // Generate suggestions
        String mealSuggestions = """
                {
                  "breakfast": "Oatmeal with whey protein, banana, and natural almond butter.",
                  "lunch": "Grilled chicken breast, brown rice, broccoli with olive oil glaze.",
                  "snack": "Greek yogurt (0% fat) with mixed berries and honey.",
                  "dinner": "Baked salmon filet, sweet potato wedges, sautéed spinach."
                }
                """;

        NutritionPlan plan = planRepository.findByUserId(user.getId()).orElse(null);
        if (plan == null) {
            plan = NutritionPlan.builder().user(user).build();
        }

        plan.setDailyCalories(dailyCalories);
        plan.setProteinGrams(proteinGrams);
        plan.setCarbsGrams(carbsGrams);
        plan.setFatGrams(fatGrams);
        plan.setWaterMl(waterMl);
        plan.setActivityLevel("MODERATE");
        plan.setMealSuggestions(mealSuggestions);

        planRepository.save(plan);
        return toResponse(plan);
    }

    public NutritionPlanResponse getNutritionPlan(Long userId) {
        NutritionPlan plan = planRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Nutrition plan not found. Please onboarding first."));
        return toResponse(plan);
    }

    @Transactional
    public XpGainResponse logMeal(User user, MealLogRequest request) {
        LocalDate date = request.getLogDate() != null ? request.getLogDate() : LocalDate.now();

        MealLog log = MealLog.builder()
                .user(user)
                .mealName(request.getMealName())
                .calories(request.getCalories())
                .protein(request.getProtein())
                .carbs(request.getCarbs())
                .fat(request.getFat())
                .logDate(date)
                .build();

        logRepository.save(log);

        // Update hunter stats: Discipline, Recovery
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        profile.setDisciplineStat(Math.min(100, profile.getDisciplineStat() + 1));
        profile.setRecoveryStat(Math.min(100, profile.getRecoveryStat() + 1));

        // XP rewards: 25 XP per logged meal
        XpGainResponse response = rankingService.awardXp(profile, 25);
        profileRepository.save(profile);
        return response;
    }

    public List<MealLog> getMealHistory(Long userId, LocalDate date) {
        return logRepository.findByUserIdAndLogDate(userId, date);
    }

    public List<MealLog> getAllMealHistory(Long userId) {
        return logRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    private NutritionPlanResponse toResponse(NutritionPlan p) {
        return NutritionPlanResponse.builder()
                .id(p.getId())
                .dailyCalories(p.getDailyCalories())
                .proteinGrams(p.getProteinGrams())
                .carbsGrams(p.getCarbsGrams())
                .fatGrams(p.getFatGrams())
                .waterMl(p.getWaterMl())
                .activityLevel(p.getActivityLevel())
                .mealSuggestions(p.getMealSuggestions())
                .build();
    }
}
