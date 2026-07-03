package com.gymhunter.controller;

import com.gymhunter.dto.MealLogRequest;
import com.gymhunter.dto.NutritionPlanResponse;
import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.MealLog;
import com.gymhunter.entity.User;
import com.gymhunter.service.NutritionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/nutrition")
@RequiredArgsConstructor
public class NutritionController {

    private final NutritionService nutritionService;

    @GetMapping("/plan")
    public ResponseEntity<NutritionPlanResponse> getNutritionPlan(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(nutritionService.getNutritionPlan(user.getId()));
    }

    @PostMapping("/plan/generate")
    public ResponseEntity<NutritionPlanResponse> generateNutritionPlan(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(nutritionService.generateNutritionPlan(user));
    }

    @PostMapping("/meal")
    public ResponseEntity<XpGainResponse> logMeal(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody MealLogRequest request) {
        return ResponseEntity.ok(nutritionService.logMeal(user, request));
    }

    @GetMapping("/meals")
    public ResponseEntity<List<MealLog>> getMealsLoggedToday(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate searchDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(nutritionService.getMealHistory(user.getId(), searchDate));
    }

    @GetMapping("/meals/history")
    public ResponseEntity<List<MealLog>> getMealLogsHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(nutritionService.getAllMealHistory(user.getId()));
    }
}
