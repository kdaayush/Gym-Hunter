package com.gymhunter.controller;

import com.gymhunter.dto.SkillTreeResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.SkillTreeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillTreeController {

    private final SkillTreeService skillTreeService;

    @GetMapping
    public ResponseEntity<SkillTreeResponse> getSkillTree(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(skillTreeService.getSkillTree(user.getId()));
    }

    @PostMapping("/{skillId}/unlock")
    public ResponseEntity<SkillTreeResponse> unlockSkill(
            @AuthenticationPrincipal User user,
            @PathVariable Long skillId) {
        return ResponseEntity.ok(skillTreeService.unlockSkill(user, skillId));
    }
}
