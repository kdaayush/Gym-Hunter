package com.gymhunter.controller;

import com.gymhunter.dto.WorkoutPlanResponse;
import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.WorkoutService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workouts")
@RequiredArgsConstructor
public class WorkoutController {

    private final WorkoutService workoutService;

    @GetMapping("/plans")
    public ResponseEntity<List<WorkoutPlanResponse>> getWorkoutPlans(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(workoutService.getPlans(user.getId()));
    }

    @PostMapping("/plans/generate")
    public ResponseEntity<WorkoutPlanResponse> generatePlan(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(workoutService.generatePlan(user));
    }

    @PostMapping("/plans/switch")
    public ResponseEntity<WorkoutPlanResponse> switchPlan(
            @AuthenticationPrincipal User user,
            @RequestParam String focus) {
        return ResponseEntity.ok(workoutService.switchPlan(user, focus));
    }

    @PostMapping("/log")
    public ResponseEntity<XpGainResponse> logWorkout(
            @AuthenticationPrincipal User user,
            @RequestParam Long planId,
            @RequestParam(required = false) Integer durationMinutes) {
        return ResponseEntity.ok(workoutService.completeWorkout(user, planId, durationMinutes));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Map<String, Object>>> getWorkoutHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(workoutService.getWorkoutHistory(user.getId()));
    }
}
