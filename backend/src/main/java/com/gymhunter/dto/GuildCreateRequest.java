package com.gymhunter.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class GuildCreateRequest {
    @NotBlank(message = "Guild name is required")
    @Size(min = 3, max = 30, message = "Guild name must be 3-30 characters")
    private String name;
    
    @Size(max = 200, message = "Description must be under 200 characters")
    private String description;
    
    private String emblem;
}
