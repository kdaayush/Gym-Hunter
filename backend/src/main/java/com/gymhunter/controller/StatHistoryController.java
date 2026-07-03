package com.gymhunter.controller;

import com.gymhunter.entity.StatHistory;
import com.gymhunter.entity.User;
import com.gymhunter.service.StatHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatHistoryController {

    private final StatHistoryService statHistoryService;

    @GetMapping("/history")
    public ResponseEntity<List<StatHistory>> getHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(statHistoryService.getHistory(user.getId()));
    }

    @PostMapping("/snapshot")
    public ResponseEntity<Void> makeSnapshot(@AuthenticationPrincipal User user) {
        statHistoryService.recordDailyStats(user.getId());
        return ResponseEntity.ok().build();
    }
}
