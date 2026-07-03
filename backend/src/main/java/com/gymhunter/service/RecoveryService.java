package com.gymhunter.service;

import com.gymhunter.dto.RecoveryLogRequest;
import com.gymhunter.dto.RecoveryResponse;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.RecoveryLog;
import com.gymhunter.entity.User;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import com.gymhunter.repository.RecoveryLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecoveryService {

    private final RecoveryLogRepository logRepository;
    private final HunterProfileRepository profileRepository;

    @Transactional
    public RecoveryResponse logRecovery(User user, RecoveryLogRequest request) {
        LocalDate today = LocalDate.now();

        RecoveryLog log = logRepository.findByUserIdAndLogDate(user.getId(), today)
                .orElseGet(() -> RecoveryLog.builder().user(user).logDate(today).build());

        log.setSleepHours(request.getSleepHours());
        log.setHydrationMl(request.getHydrationMl());
        log.setCaloriesConsumed(request.getCaloriesConsumed());
        log.setWorkoutVolume(request.getWorkoutVolume() != null ? request.getWorkoutVolume() : 0);
        log.setRestDay(request.getRestDay() != null ? request.getRestDay() : false);

        // Score Algorithm: sleep (50%), hydration (30%), rest day vs volume offset (20%)
        double sleepScore = Math.min(100.0, (request.getSleepHours() / 8.0) * 100) * 0.5;
        double hydrScore = Math.min(100.0, (request.getHydrationMl() / 3000.0) * 100) * 0.3;
        double volumeOffset = log.getRestDay() ? 20.0 : Math.max(0.0, 20.0 - (request.getWorkoutVolume() / 100.0));
        
        int score = (int) (sleepScore + hydrScore + volumeOffset);
        log.setRecoveryScore(Math.min(100, Math.max(0, score)));

        String state = "READY_TO_TRAIN";
        if (score < 40) {
            state = "RECOVERY_NEEDED";
        } else if (score < 70) {
            state = "MODERATE_FATIGUE";
        }
        log.setReadinessState(state);
        logRepository.save(log);

        // Update profile parameters
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
        profile.setReadinessScore(log.getRecoveryScore());
        profile.setFatigueLevel(100 - log.getRecoveryScore());
        profile.setRecoveryStat(Math.min(100, profile.getRecoveryStat() + 1));
        profileRepository.save(profile);

        return getRecoveryState(user.getId());
    }

    public RecoveryResponse getRecoveryState(Long userId) {
        LocalDate today = LocalDate.now();
        RecoveryLog log = logRepository.findByUserIdAndLogDate(userId, today).orElse(null);
        List<RecoveryLog> history = logRepository.findTop7ByUserIdOrderByLogDateDesc(userId);

        List<RecoveryResponse.RecoveryHistoryEntry> historyEntries = history.stream().map(h -> 
                RecoveryResponse.RecoveryHistoryEntry.builder()
                        .recoveryScore(h.getRecoveryScore())
                        .readinessState(h.getReadinessState())
                        .date(h.getLogDate().toString())
                        .build()
        ).toList();

        return RecoveryResponse.builder()
                .recoveryScore(log != null ? log.getRecoveryScore() : 100)
                .readinessState(log != null ? log.getReadinessState() : "READY_TO_TRAIN")
                .sleepHours(log != null ? log.getSleepHours() : 8.0)
                .hydrationMl(log != null ? log.getHydrationMl() : 0)
                .caloriesConsumed(log != null ? log.getCaloriesConsumed() : 0)
                .workoutVolume(log != null ? log.getWorkoutVolume() : 0)
                .restDay(log != null ? log.getRestDay() : false)
                .logDate(today.toString())
                .history(historyEntries)
                .build();
    }
}
