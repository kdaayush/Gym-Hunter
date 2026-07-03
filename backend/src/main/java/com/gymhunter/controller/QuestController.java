package com.gymhunter.controller;

import com.gymhunter.dto.QuestResponse;
import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.QuestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/quests")
@RequiredArgsConstructor
public class QuestController {

    private final QuestService questService;

    @GetMapping("/daily")
    public ResponseEntity<List<QuestResponse>> getDailyQuests(@AuthenticationPrincipal User user) {
        // Automatically generates if empty
        return ResponseEntity.ok(questService.generateDailyQuests(user));
    }

    @GetMapping("/weekly")
    public ResponseEntity<List<QuestResponse>> getWeeklyQuests(@AuthenticationPrincipal User user) {
        // Automatically generates if empty
        return ResponseEntity.ok(questService.generateWeeklyQuests(user));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<XpGainResponse> completeQuest(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(questService.completeQuest(user, id));
    }

    @PutMapping("/{id}/progress")
    public ResponseEntity<QuestResponse> updateProgress(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestParam int progress) {
        return ResponseEntity.ok(questService.updateProgress(user, id, progress));
    }
}
