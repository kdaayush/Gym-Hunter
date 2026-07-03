package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SkillTreeResponse {
    private Integer availableSkillPoints;
    private List<SkillNodeDto> nodes;
    private List<String> unlockedSkillNames;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SkillNodeDto {
        private Long id;
        private String name;
        private String description;
        private String category;
        private Integer tier;
        private Integer cost;
        private String effect;
        private String icon;
        private String prerequisiteSkill;
        private Integer positionX;
        private Integer positionY;
        private Boolean unlocked;
        private Boolean available; // can user unlock this now?
    }
}
