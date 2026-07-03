package com.gymhunter.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class HunterProfileRequest {

    @NotNull @Min(13) @Max(100)
    private Integer age;

    @NotBlank
    private String gender;

    @NotNull @Min(100) @Max(250)
    private Double height;

    @NotNull @Min(30) @Max(300)
    private Double weight;

    @Min(3) @Max(60)
    private Double bodyFatPercentage;

    @NotBlank
    private String fitnessExperience; // beginner, intermediate, advanced

    @NotBlank
    private String availableEquipment; // home, gym, minimal

    @NotBlank
    private String fitnessGoal; // lose_fat, build_muscle, maintain, recomp
}
