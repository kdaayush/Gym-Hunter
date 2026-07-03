package com.gymhunter.controller;

import com.gymhunter.dto.HunterProfileRequest;
import com.gymhunter.dto.HunterProfileResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.HunterService;
import com.gymhunter.service.NutritionService;
import com.gymhunter.service.QuestService;
import com.gymhunter.service.WorkoutService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hunter")
@RequiredArgsConstructor
public class HunterController {

    private final HunterService hunterService;
    private final WorkoutService workoutService;
    private final NutritionService nutritionService;
    private final QuestService questService;

    @PostMapping("/profile")
    public ResponseEntity<HunterProfileResponse> createProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody HunterProfileRequest request) {
        
        // 1. Create Hunter Profile
        HunterProfileResponse profile = hunterService.createProfile(user, request);
        
        // 2. Initialize default training plans and quests instantly
        workoutService.generatePlan(user);
        nutritionService.generateNutritionPlan(user);
        questService.generateDailyQuests(user);
        questService.generateWeeklyQuests(user);
        
        return ResponseEntity.ok(profile);
    }

    @GetMapping("/profile")
    public ResponseEntity<HunterProfileResponse> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(hunterService.getProfile(user.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<HunterProfileResponse> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody HunterProfileRequest request) {
        return ResponseEntity.ok(hunterService.updateProfile(user.getId(), request));
    }

    @PostMapping("/streak")
    public ResponseEntity<Void> triggerStreakUpdate(@AuthenticationPrincipal User user) {
        hunterService.updateStreak(user.getId());
        return ResponseEntity.ok().build();
    }
}
