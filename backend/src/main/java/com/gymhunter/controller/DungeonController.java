package com.gymhunter.controller;

import com.gymhunter.dto.DungeonResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.DungeonService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dungeons")
@RequiredArgsConstructor
public class DungeonController {

    private final DungeonService dungeonService;

    @GetMapping
    public ResponseEntity<List<DungeonResponse>> getDungeons(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(dungeonService.getDungeonsForUser(user.getId()));
    }

    @PostMapping("/{dungeonId}/enter")
    public ResponseEntity<DungeonResponse> enterDungeon(
            @AuthenticationPrincipal User user,
            @PathVariable Long dungeonId) {
        return ResponseEntity.ok(dungeonService.enterDungeon(user, dungeonId));
    }
}
