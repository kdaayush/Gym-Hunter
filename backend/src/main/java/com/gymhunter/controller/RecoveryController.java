package com.gymhunter.controller;

import com.gymhunter.dto.RecoveryLogRequest;
import com.gymhunter.dto.RecoveryResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.RecoveryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recovery")
@RequiredArgsConstructor
public class RecoveryController {

    private final RecoveryService recoveryService;

    @GetMapping
    public ResponseEntity<RecoveryResponse> getRecoveryState(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recoveryService.getRecoveryState(user.getId()));
    }

    @PostMapping("/log")
    public ResponseEntity<RecoveryResponse> logRecovery(
            @AuthenticationPrincipal User user,
            @RequestBody RecoveryLogRequest request) {
        return ResponseEntity.ok(recoveryService.logRecovery(user, request));
    }
}
