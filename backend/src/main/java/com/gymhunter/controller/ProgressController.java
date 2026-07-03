package com.gymhunter.controller;

import com.gymhunter.dto.ProgressResponse;
import com.gymhunter.entity.Achievement;
import com.gymhunter.entity.User;
import com.gymhunter.service.ProgressService;
import com.gymhunter.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final ProgressService progressService;
    private final StorageService storageService;

    @PostMapping("/log")
    public ResponseEntity<ProgressResponse> logProgress(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) Double weight,
            @RequestParam(required = false) Double bodyFatPercentage,
            @RequestParam(required = false) String notes,
            @RequestParam(required = false) MultipartFile photo) {

        String photoUrl = null;
        if (photo != null && !photo.isEmpty()) {
            photoUrl = storageService.store(photo);
        }

        ProgressResponse response = progressService.logProgress(user, weight, bodyFatPercentage, photoUrl, notes);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<ProgressResponse>> getProgressHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(progressService.getProgressHistory(user.getId()));
    }

    @GetMapping("/achievements")
    public ResponseEntity<List<Achievement>> getAchievements(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(progressService.getAchievements(user.getId()));
    }
}
