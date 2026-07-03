package com.gymhunter.controller;

import com.gymhunter.dto.BattlePassResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.BattlePassService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/battlepass")
@RequiredArgsConstructor
public class BattlePassController {

    private final BattlePassService passService;

    @GetMapping
    public ResponseEntity<BattlePassResponse> getProgress(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(passService.getProgress(user.getId()));
    }

    @PostMapping("/premium")
    public ResponseEntity<BattlePassResponse> purchasePremium(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(passService.buyPremium(user));
    }
}
