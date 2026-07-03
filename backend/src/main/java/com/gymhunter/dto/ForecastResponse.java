package com.gymhunter.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ForecastResponse {
    private List<ForecastPoint> weightForecast;
    private List<ForecastPoint> bodyFatForecast;
    private List<ForecastPoint> strengthForecast;
    private String estimatedRankPromotionDate;
    private String estimatedNextLevel;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ForecastPoint {
        private String date;
        private Double value;
        private Double lowerBound;
        private Double upperBound;
    }
}
