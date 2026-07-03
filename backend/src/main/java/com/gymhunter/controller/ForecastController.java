package com.gymhunter.controller;

import com.gymhunter.dto.ForecastResponse;
import com.gymhunter.entity.User;
import com.gymhunter.service.ForecastService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/forecast")
@RequiredArgsConstructor
public class ForecastController {

    private final ForecastService forecastService;

    @GetMapping
    public ResponseEntity<ForecastResponse> getForecast(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(forecastService.generateForecast(user.getId()));
    }
}
