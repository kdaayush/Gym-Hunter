package com.gymhunter.dto;

import lombok.*;
import java.time.LocalDate;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class ProgressResponse {
    private Long id;
    private Double weight;
    private Double bodyFatPercentage;
    private String photoUrl;
    private String notes;
    private LocalDate entryDate;
}
