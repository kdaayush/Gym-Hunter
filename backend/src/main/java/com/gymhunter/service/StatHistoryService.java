package com.gymhunter.service;

import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.StatHistory;
import com.gymhunter.repository.HunterProfileRepository;
import com.gymhunter.repository.StatHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StatHistoryService {

    private final StatHistoryRepository historyRepository;
    private final HunterProfileRepository profileRepository;

    @Transactional
    public void recordDailyStats(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId).orElse(null);
        if (profile == null) return;

        LocalDate today = LocalDate.now();
        StatHistory history = historyRepository.findByUserIdAndSnapshotDate(userId, today)
                .orElseGet(() -> StatHistory.builder().user(profile.getUser()).snapshotDate(today).build());

        history.setStrengthStat(profile.getStrengthStat());
        history.setEnduranceStat(profile.getEnduranceStat());
        history.setDisciplineStat(profile.getDisciplineStat());
        history.setRecoveryStat(profile.getRecoveryStat());
        history.setConsistencyStat(profile.getConsistencyStat());
        history.setAgilityStat(profile.getAgilityStat());
        history.setLevel(profile.getLevel());

        historyRepository.save(history);
    }

    public List<StatHistory> getHistory(Long userId) {
        return historyRepository.findTop30ByUserIdOrderBySnapshotDateDesc(userId);
    }
}
