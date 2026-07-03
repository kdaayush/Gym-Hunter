package com.gymhunter.service;

import com.gymhunter.dto.DungeonResponse;
import com.gymhunter.entity.Dungeon;
import com.gymhunter.entity.DungeonProgress;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.User;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.DungeonProgressRepository;
import com.gymhunter.repository.DungeonRepository;
import com.gymhunter.repository.HunterProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DungeonService {

    private final DungeonRepository dungeonRepository;
    private final DungeonProgressRepository progressRepository;
    private final HunterProfileRepository profileRepository;

    public void seedDungeons() {
        if (dungeonRepository.count() > 0) return;

        dungeonRepository.save(Dungeon.builder()
                .name("Beginner's Trial")
                .description("Calibrate your neural links and baseline physique.")
                .dungeonType("BEGINNER")
                .difficulty("EASY")
                .xpReward(150)
                .isBoss(false)
                .requiredRank(com.gymhunter.entity.HunterRank.E_RANK)
                .requiredLevel(1)
                .estimatedDuration(30)
                .unlockRequirements("Baseline level check")
                .exercises("[{\"name\":\"Push-ups\",\"sets\":3,\"reps\":10},{\"name\":\"Squats\",\"sets\":3,\"reps\":15}]")
                .build());

        dungeonRepository.save(Dungeon.builder()
                .name("Iron Core Citadel")
                .description("Heavy barbell resistance protocol for pure strength.")
                .dungeonType("STRENGTH")
                .difficulty("MEDIUM")
                .xpReward(300)
                .isBoss(false)
                .requiredRank(com.gymhunter.entity.HunterRank.D_RANK)
                .requiredLevel(10)
                .estimatedDuration(50)
                .unlockRequirements("Requires D Rank")
                .exercises("[{\"name\":\"Deadlift\",\"sets\":4,\"reps\":5},{\"name\":\"Bench Press\",\"sets\":4,\"reps\":6}]")
                .build());

        dungeonRepository.save(Dungeon.builder()
                .name("First 100kg Squat")
                .description("The legendary milestone of leg strength. Defeat the gravity boss.")
                .dungeonType("STRENGTH")
                .difficulty("HARD")
                .xpReward(600)
                .isBoss(true)
                .requiredRank(com.gymhunter.entity.HunterRank.C_RANK)
                .requiredLevel(25)
                .estimatedDuration(45)
                .unlockRequirements("Requires C Rank & 100kg attempt capability")
                .exercises("[{\"name\":\"Barbell Squat\",\"sets\":5,\"reps\":1}]")
                .build());
    }

    public List<DungeonResponse> getDungeonsForUser(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        List<Dungeon> dungeons = dungeonRepository.findAll();
        List<DungeonProgress> progressList = progressRepository.findByUserId(userId);

        return dungeons.stream().map(d -> {
            Optional<DungeonProgress> optProgress = progressList.stream()
                    .filter(p -> p.getDungeon().getId().equals(d.getId()))
                    .findFirst();

            boolean locked = profile.getLevel() < d.getRequiredLevel() || 
                    profile.getRank().ordinal() < d.getRequiredRank().ordinal();

            return DungeonResponse.builder()
                    .id(d.getId())
                    .name(d.getName())
                    .description(d.getDescription())
                    .dungeonType(d.getDungeonType())
                    .difficulty(d.getDifficulty())
                    .xpReward(d.getXpReward())
                    .isBoss(d.getIsBoss())
                    .requiredRank(d.getRequiredRank().name())
                    .requiredLevel(d.getRequiredLevel())
                    .unlockRequirements(d.getUnlockRequirements())
                    .estimatedDuration(d.getEstimatedDuration())
                    .completionPercentage(optProgress.map(DungeonProgress::getCompletionPercentage).orElse(0))
                    .completed(optProgress.map(DungeonProgress::getCompleted).orElse(false))
                    .attempts(optProgress.map(DungeonProgress::getAttempts).orElse(0))
                    .locked(locked)
                    .build();
        }).toList();
    }

    @Transactional
    public DungeonResponse enterDungeon(User user, Long dungeonId) {
        Dungeon dungeon = dungeonRepository.findById(dungeonId)
                .orElseThrow(() -> ApiException.notFound("Dungeon not found"));

        DungeonProgress progress = progressRepository.findByUserIdAndDungeonId(user.getId(), dungeonId)
                .orElseGet(() -> DungeonProgress.builder()
                        .user(user)
                        .dungeon(dungeon)
                        .attempts(0)
                        .completionPercentage(0)
                        .completed(false)
                        .build());

        progress.setAttempts(progress.getAttempts() + 1);
        progressRepository.save(progress);

        return getDungeonsForUser(user.getId()).stream()
                .filter(r -> r.getId().equals(dungeonId))
                .findFirst()
                .orElseThrow(() -> ApiException.badRequest("Mapping failed"));
    }
}
