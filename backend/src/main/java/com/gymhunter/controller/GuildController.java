package com.gymhunter.controller;

import com.gymhunter.dto.GuildCreateRequest;
import com.gymhunter.dto.GuildResponse;
import com.gymhunter.entity.Guild;
import com.gymhunter.entity.User;
import com.gymhunter.service.GuildService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/guilds")
@RequiredArgsConstructor
public class GuildController {

    private final GuildService guildService;

    @GetMapping("/my")
    public ResponseEntity<GuildResponse> getMyGuild(@AuthenticationPrincipal User user) {
        GuildResponse response = guildService.getGuildByUser(user.getId());
        if (response == null) return ResponseEntity.noContent().build();
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<GuildResponse> createGuild(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody GuildCreateRequest request) {
        return ResponseEntity.ok(guildService.createGuild(user, request));
    }

    @PostMapping("/{guildId}/join")
    public ResponseEntity<GuildResponse> joinGuild(
            @AuthenticationPrincipal User user,
            @PathVariable Long guildId) {
        return ResponseEntity.ok(guildService.joinGuild(user, guildId));
    }

    @PostMapping("/leave")
    public ResponseEntity<Void> leaveGuild(@AuthenticationPrincipal User user) {
        guildService.leaveGuild(user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<Guild>> getLeaderboard() {
        return ResponseEntity.ok(guildService.getGuildsLeaderboard());
    }
}
