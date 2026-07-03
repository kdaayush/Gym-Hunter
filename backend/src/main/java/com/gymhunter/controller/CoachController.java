package com.gymhunter.controller;

import com.gymhunter.dto.CoachRecommendation;
import com.gymhunter.entity.User;
import com.gymhunter.service.CoachService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coach")
@RequiredArgsConstructor
public class CoachController {

    private final CoachService coachService;

    @GetMapping("/recommendations")
    public ResponseEntity<List<CoachRecommendation>> getRecommendations(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(coachService.getRecommendations(user.getId()));
    }
}
