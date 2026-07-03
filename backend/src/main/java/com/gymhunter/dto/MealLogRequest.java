package com.gymhunter.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class MealLogRequest {

    @NotBlank
    private String mealName;

    @NotNull @Min(0)
    private Integer calories;

    @Min(0)
    private Integer protein;

    @Min(0)
    private Integer carbs;

    @Min(0)
    private Integer fat;

    private LocalDate logDate;
}
