package com.gymhunter.service;

import com.gymhunter.dto.WorkoutPlanResponse;
import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.*;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Workout service — generates personalized plans and tracks completions.
 */
@Service
@RequiredArgsConstructor
public class WorkoutService {

    private final WorkoutPlanRepository planRepository;
    private final WorkoutLogRepository logRepository;
    private final HunterProfileRepository profileRepository;
    private final RankingService rankingService;

    /**
     * Generate a personalized workout plan based on user profile.
     */
    @Transactional
    public WorkoutPlanResponse generatePlan(User user) {
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
        return createPlanWithFocus(user, profile, profile.getFitnessGoal());
    }

    /**
     * Dynamically switch workout focus for today.
     */
    @Transactional
    public WorkoutPlanResponse switchPlan(User user, String focus) {
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
        return createPlanWithFocus(user, profile, focus);
    }

    private WorkoutPlanResponse createPlanWithFocus(User user, HunterProfile profile, String focus) {
        String equipment = profile.getAvailableEquipment();
        String experience = profile.getFitnessExperience();

        boolean isBoss = "advanced".equals(experience) && new Random().nextInt(10) > 7;
        String dungeonType = focus.toUpperCase() + "_DUNGEON";

        WorkoutPlan plan = WorkoutPlan.builder()
                .user(user)
                .name(isBoss ? "Boss: " + generatePlanName(focus) : generatePlanName(focus))
                .description("Personalized " + focus.replace("_", " ") + " workout")
                .targetMuscleGroup("FULL_BODY")
                .difficulty(experience.toUpperCase())
                .estimatedDuration(calculateDuration(experience))
                .xpReward(calculateWorkoutXp(experience) * (isBoss ? 2 : 1))
                .isBossDungeon(isBoss)
                .dungeonType(dungeonType)
                .build();

        List<Exercise> exercises = generateExercises(focus, equipment, experience, plan);
        plan.setExercises(exercises);

        planRepository.save(plan);
        return toResponse(plan);
    }

    /**
     * Get all workout plans for a user.
     */
    public List<WorkoutPlanResponse> getPlans(Long userId) {
        return planRepository.findByUserId(userId).stream().map(this::toResponse).toList();
    }

    private GuildService guildService;
    private BattlePassService battlePassService;

    @org.springframework.beans.factory.annotation.Autowired
    public void setGuildService(@org.springframework.context.annotation.Lazy GuildService guildService) {
        this.guildService = guildService;
    }

    @org.springframework.beans.factory.annotation.Autowired
    public void setBattlePassService(@org.springframework.context.annotation.Lazy BattlePassService battlePassService) {
        this.battlePassService = battlePassService;
    }
    /**
     * Complete a workout and earn XP.
     */
    @Transactional
    public XpGainResponse completeWorkout(User user, Long planId, Integer durationMinutes) {
        WorkoutPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> ApiException.notFound("Workout plan not found"));

        WorkoutLog log = WorkoutLog.builder()
                .user(user)
                .workoutPlan(plan)
                .workoutName(plan.getName())
                .durationMinutes(durationMinutes != null ? durationMinutes : plan.getEstimatedDuration())
                .xpEarned(plan.getXpReward())
                .build();
        logRepository.save(log);

        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        // Boost strength and agility stats on workout completion
        profile.setStrengthStat(Math.min(100, profile.getStrengthStat() + 1));
        profile.setEnduranceStat(Math.min(100, profile.getEnduranceStat() + 1));
        profile.setAgilityStat(Math.min(100, profile.getAgilityStat() + 1));
        profile.setTotalWorkouts(profile.getTotalWorkouts() + 1); // increment for exams
        
        // Update Recovery System stats
        int fatigueIncrease = durationMinutes != null ? durationMinutes / 2 : plan.getEstimatedDuration() / 2;
        profile.setFatigueLevel(Math.min(100, profile.getFatigueLevel() + fatigueIncrease));
        profile.setReadinessScore(Math.max(0, 100 - profile.getFatigueLevel()));

        XpGainResponse response = rankingService.awardXp(profile, plan.getXpReward());
        
        // Distribute to guild
        if (guildService != null) {
            try {
                guildService.addGuildXp(user.getId(), plan.getXpReward());
            } catch (Exception ignored) {}
        }

        // Distribute to battle pass
        if (battlePassService != null) {
            try {
                battlePassService.addSeasonXp(user, plan.getXpReward());
            } catch (Exception ignored) {}
        }

        profileRepository.save(profile);
        return response;
    }

    /**
     * Get workout history.
     */
    public List<Map<String, Object>> getWorkoutHistory(Long userId) {
        return logRepository.findByUserIdOrderByCompletedAtDesc(userId).stream().map(log -> {
            Map<String, Object> entry = new HashMap<>();
            entry.put("id", log.getId());
            entry.put("workoutName", log.getWorkoutName());
            entry.put("durationMinutes", log.getDurationMinutes());
            entry.put("xpEarned", log.getXpEarned());
            entry.put("completedAt", log.getCompletedAt());
            return entry;
        }).toList();
    }

    private String generatePlanName(String goal) {
        return switch (goal) {
            case "build_muscle" -> "Muscle Forge Protocol";
            case "lose_fat" -> "Fat Burn Assault";
            case "maintain" -> "Maintenance Circuit";
            case "recomp" -> "Recomposition Strategy";
            default -> "Hunter's Training";
        };
    }

    private int calculateDuration(String experience) {
        return switch (experience) {
            case "beginner" -> 35;
            case "intermediate" -> 50;
            case "advanced" -> 65;
            default -> 45;
        };
    }

    private int calculateWorkoutXp(String experience) {
        return switch (experience) {
            case "beginner" -> 100;
            case "intermediate" -> 150;
            case "advanced" -> 200;
            default -> 100;
        };
    }

    private List<Exercise> generateExercises(String goal, String equipment, String experience, WorkoutPlan plan) {
        List<Exercise> exercises = new ArrayList<>();
        boolean isGym = "gym".equals(equipment);
        int sets = "beginner".equals(experience) ? 3 : "intermediate".equals(experience) ? 4 : 5;

        if ("build_muscle".equals(goal) || "recomp".equals(goal)) {
            exercises.add(exercise(plan, "Bench Press", sets, 8, 90, 1, isGym));
            exercises.add(exercise(plan, isGym ? "Barbell Squat" : "Goblet Squat", sets, 8, 120, 2, true));
            exercises.add(exercise(plan, isGym ? "Barbell Row" : "Dumbbell Row", sets, 10, 90, 3, true));
            exercises.add(exercise(plan, "Overhead Press", sets, 8, 90, 4, true));
            exercises.add(exercise(plan, isGym ? "Romanian Deadlift" : "Single-Leg Deadlift", sets, 10, 90, 5, true));
            exercises.add(exercise(plan, "Lateral Raises", 3, 15, 60, 6, true));
        } else if ("lose_fat".equals(goal)) {
            exercises.add(exercise(plan, "Burpees", 4, 12, 45, 1, true));
            exercises.add(exercise(plan, "Mountain Climbers", 4, 20, 30, 2, true));
            exercises.add(exercise(plan, isGym ? "Kettlebell Swings" : "Jump Squats", 4, 15, 45, 3, true));
            exercises.add(exercise(plan, "Push-ups", 4, 15, 30, 4, true));
            exercises.add(exercise(plan, "Plank Hold", 3, 45, 30, 5, true));
            exercises.add(exercise(plan, "High Knees", 4, 30, 30, 6, true));
        } else {
            exercises.add(exercise(plan, isGym ? "Dumbbell Press" : "Push-ups", sets, 12, 60, 1, true));
            exercises.add(exercise(plan, isGym ? "Leg Press" : "Lunges", sets, 12, 60, 2, true));
            exercises.add(exercise(plan, isGym ? "Lat Pulldown" : "Inverted Row", sets, 12, 60, 3, true));
            exercises.add(exercise(plan, "Plank", 3, 30, 30, 4, true));
            exercises.add(exercise(plan, "Dumbbell Curls", 3, 12, 45, 5, true));
        }

        return exercises;
    }

    private Exercise exercise(WorkoutPlan plan, String name, int sets, int reps, int rest, int order, boolean available) {
        return Exercise.builder()
                .workoutPlan(plan)
                .name(name)
                .sets(sets)
                .reps(reps)
                .restSeconds(rest)
                .orderIndex(order)
                .build();
    }

    private WorkoutPlanResponse toResponse(WorkoutPlan p) {
        return WorkoutPlanResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .targetMuscleGroup(p.getTargetMuscleGroup())
                .difficulty(p.getDifficulty())
                .estimatedDuration(p.getEstimatedDuration())
                .xpReward(p.getXpReward())
                .isBossDungeon(p.getIsBossDungeon())
                .dungeonType(p.getDungeonType())
                .exercises(p.getExercises().stream().map(e -> WorkoutPlanResponse.ExerciseDto.builder()
                        .id(e.getId())
                        .name(e.getName())
                        .sets(e.getSets())
                        .reps(e.getReps())
                        .restSeconds(e.getRestSeconds())
                        .notes(e.getNotes())
                        .orderIndex(e.getOrderIndex())
                        .build()).toList())
                .build();
    }
}
