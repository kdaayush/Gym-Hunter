package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class GuildResponse {
    private Long id;
    private String name;
    private String description;
    private String emblem;
    private Long totalXp;
    private Integer level;
    private Integer memberCount;
    private Integer maxMembers;
    private String createdByUsername;
    private List<GuildMemberDto> members;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class GuildMemberDto {
        private Long userId;
        private String username;
        private String role;
        private Long contributedXp;
        private String rank;
        private Integer level;
    }
}
