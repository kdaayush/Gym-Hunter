package com.gymhunter.controller;

import com.gymhunter.dto.ExamResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.ExamService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
public class HunterExamController {

    private final ExamService examService;

    @GetMapping("/active")
    public ResponseEntity<ExamResponse> getActiveExam(@AuthenticationPrincipal User user) {
        return examService.getActiveExam(user.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping("/start")
    public ResponseEntity<ExamResponse> startExam(
            @AuthenticationPrincipal User user,
            @RequestParam String targetRank) {
        return ResponseEntity.ok(examService.startExam(user, targetRank));
    }

    @PostMapping("/check")
    public ResponseEntity<ExamResponse> checkCompletion(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(examService.checkExamCompletion(user));
    }
}
