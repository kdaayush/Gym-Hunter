package com.gymhunter.service;

import com.gymhunter.dto.QuestResponse;
import com.gymhunter.dto.XpGainResponse;
import com.gymhunter.entity.*;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import com.gymhunter.repository.QuestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Quest system service — generates daily/weekly quests and handles completion.
 */
@Service
@RequiredArgsConstructor
public class QuestService {

    private final QuestRepository questRepository;
    private final HunterProfileRepository profileRepository;
    private final RankingService rankingService;

    /**
     * Generate daily quests for a user if not already generated today.
     */
    @Transactional
    public List<QuestResponse> generateDailyQuests(User user) {
        LocalDate today = LocalDate.now();
        List<Quest> existing = questRepository.findByUserIdAndAssignedDateAndQuestType(user.getId(), today, "DAILY");

        if (!existing.isEmpty()) {
            return existing.stream().map(this::toResponse).toList();
        }

        List<Quest> quests = new ArrayList<>();
        quests.add(createQuest(user, "Complete Today's Workout", "Finish your planned workout session", "DAILY", "WORKOUT", 1, 75, today));
        quests.add(createQuest(user, "Hit Protein Target", "Reach your daily protein goal", "DAILY", "NUTRITION", 1, 50, today));
        quests.add(createQuest(user, "Stay Hydrated", "Drink at least 2.5L of water", "DAILY", "HYDRATION", 2500, 30, today));
        quests.add(createQuest(user, "Walk 8000 Steps", "Hit your daily step target", "DAILY", "STEPS", 8000, 40, today));
        quests.add(createQuest(user, "Sleep 7+ Hours", "Get adequate sleep for recovery", "DAILY", "SLEEP", 7, 35, today));

        questRepository.saveAll(quests);
        return quests.stream().map(this::toResponse).toList();
    }

    /**
     * Generate weekly quests for a user.
     */
    @Transactional
    public List<QuestResponse> generateWeeklyQuests(User user) {
        LocalDate monday = LocalDate.now().with(java.time.DayOfWeek.MONDAY);
        List<Quest> existing = questRepository.findByUserIdAndAssignedDateAndQuestType(user.getId(), monday, "WEEKLY");

        if (!existing.isEmpty()) {
            return existing.stream().map(this::toResponse).toList();
        }

        List<Quest> quests = new ArrayList<>();
        quests.add(createQuest(user, "Complete All Workouts", "Finish all planned workouts this week", "WEEKLY", "WORKOUT", 5, 200, monday));
        quests.add(createQuest(user, "Maintain Calorie Goals", "Stay within calorie targets for 5 days", "WEEKLY", "NUTRITION", 5, 150, monday));
        quests.add(createQuest(user, "Strength Benchmark", "Improve a lift by at least 2.5kg", "WEEKLY", "STRENGTH", 1, 250, monday));
        quests.add(createQuest(user, "Perfect Week", "Complete all daily quests for 7 days", "WEEKLY", "DISCIPLINE", 7, 500, monday));

        questRepository.saveAll(quests);
        return quests.stream().map(this::toResponse).toList();
    }

    /**
     * Get all quests for a user on a given date.
     */
    public List<QuestResponse> getQuestsForDate(Long userId, LocalDate date) {
        return questRepository.findByUserIdAndAssignedDate(userId, date)
                .stream().map(this::toResponse).toList();
    }

    /**
     * Complete a quest and award XP.
     */
    @Transactional
    public XpGainResponse completeQuest(User user, Long questId) {
        Quest quest = questRepository.findById(questId)
                .orElseThrow(() -> ApiException.notFound("Quest not found"));

        if (!quest.getUser().getId().equals(user.getId())) {
            throw ApiException.unauthorized("Not your quest");
        }

        if (quest.getCompleted()) {
            throw ApiException.badRequest("Quest already completed");
        }

        quest.setCompleted(true);
        quest.setCurrentProgress(quest.getTargetValue());
        quest.setCompletedAt(LocalDateTime.now());
        questRepository.save(quest);

        // Award XP
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        XpGainResponse response = rankingService.awardXp(profile, quest.getXpReward());
        profileRepository.save(profile);

        return response;
    }

    /**
     * Update quest progress.
     */
    @Transactional
    public QuestResponse updateProgress(User user, Long questId, int progress) {
        Quest quest = questRepository.findById(questId)
                .orElseThrow(() -> ApiException.notFound("Quest not found"));

        if (!quest.getUser().getId().equals(user.getId())) {
            throw ApiException.unauthorized("Not your quest");
        }

        quest.setCurrentProgress(Math.min(progress, quest.getTargetValue()));
        questRepository.save(quest);
        return toResponse(quest);
    }

    private Quest createQuest(User user, String title, String desc, String type, String category, int target, int xp, LocalDate date) {
        return Quest.builder()
                .user(user)
                .title(title)
                .description(desc)
                .questType(type)
                .category(category)
                .targetValue(target)
                .currentProgress(0)
                .xpReward(xp)
                .completed(false)
                .assignedDate(date)
                .build();
    }

    private QuestResponse toResponse(Quest q) {
        return QuestResponse.builder()
                .id(q.getId())
                .title(q.getTitle())
                .description(q.getDescription())
                .questType(q.getQuestType())
                .category(q.getCategory())
                .targetValue(q.getTargetValue())
                .currentProgress(q.getCurrentProgress())
                .xpReward(q.getXpReward())
                .completed(q.getCompleted())
                .assignedDate(q.getAssignedDate())
                .completedAt(q.getCompletedAt())
                .build();
    }
}
