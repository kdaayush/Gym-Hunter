package com.gymhunter.service;

import com.gymhunter.dto.ExamResponse;
import com.gymhunter.entity.*;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterExamRepository;
import com.gymhunter.repository.HunterProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final HunterExamRepository examRepository;
    private final HunterProfileRepository profileRepository;

    public Optional<ExamResponse> getActiveExam(Long userId) {
        return examRepository.findByUserIdAndActiveTrue(userId).map(this::toResponse);
    }

    @Transactional
    public ExamResponse startExam(User user, String targetRankStr) {
        HunterRank targetRank = HunterRank.valueOf(targetRankStr);
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        if (profile.getRank().ordinal() >= targetRank.ordinal()) {
            throw ApiException.badRequest("You are already at or above this rank");
        }

        // Check level requirement
        if (profile.getLevel() < targetRank.getRequiredLevel()) {
            throw ApiException.badRequest("Level requirement not met: " + targetRank.getRequiredLevel());
        }

        // Deactivate previous active exams
        examRepository.findByUserIdAndActiveTrue(user.getId()).ifPresent(exam -> {
            exam.setActive(false);
            examRepository.save(exam);
        });

        HunterExam exam = HunterExam.builder()
                .user(user)
                .targetRank(targetRank)
                .active(true)
                .passed(false)
                .build();

        // Seed specific requirements
        if (targetRank == HunterRank.D_RANK) {
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Complete 20 workouts").requirementType("WORKOUT_COUNT").targetValue(20).currentProgress(profile.getTotalWorkouts()).build());
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Maintain a 7-day streak").requirementType("STREAK").targetValue(7).currentProgress(profile.getCurrentStreak()).build());
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Hit protein goal for 10 days").requirementType("PROTEIN_DAYS").targetValue(10).currentProgress(profile.getTotalProteinDays()).build());
        } else if (targetRank == HunterRank.C_RANK) {
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Complete 50 workouts").requirementType("WORKOUT_COUNT").targetValue(50).currentProgress(profile.getTotalWorkouts()).build());
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Maintain a 14-day streak").requirementType("STREAK").targetValue(14).currentProgress(profile.getCurrentStreak()).build());
        } else {
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Complete 100 workouts").requirementType("WORKOUT_COUNT").targetValue(100).currentProgress(profile.getTotalWorkouts()).build());
            exam.getRequirements().add(ExamRequirement.builder().exam(exam).description("Maintain a 30-day streak").requirementType("STREAK").targetValue(30).currentProgress(profile.getCurrentStreak()).build());
        }

        examRepository.save(exam);
        return toResponse(exam);
    }

    @Transactional
    public ExamResponse checkExamCompletion(User user) {
        HunterExam exam = examRepository.findByUserIdAndActiveTrue(user.getId())
                .orElseThrow(() -> ApiException.notFound("No active promotion exam found."));

        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        // Update progress dynamically before evaluating
        boolean allPassed = true;
        for (ExamRequirement req : exam.getRequirements()) {
            if ("WORKOUT_COUNT".equals(req.getRequirementType())) {
                req.setCurrentProgress(profile.getTotalWorkouts());
            } else if ("STREAK".equals(req.getRequirementType())) {
                req.setCurrentProgress(profile.getCurrentStreak());
            } else if ("PROTEIN_DAYS".equals(req.getRequirementType())) {
                req.setCurrentProgress(profile.getTotalProteinDays());
            }

            if (req.getCurrentProgress() >= req.getTargetValue()) {
                req.setCompleted(true);
            } else {
                req.setCompleted(false);
                allPassed = false;
            }
        }

        if (allPassed) {
            exam.setPassed(true);
            exam.setActive(false);
            exam.setCompletedAt(LocalDateTime.now());
            profile.setRank(exam.getTargetRank());
            profileRepository.save(profile);
        }

        examRepository.save(exam);
        return toResponse(exam);
    }

    private ExamResponse toResponse(HunterExam exam) {
        double finished = exam.getRequirements().stream().filter(ExamRequirement::getCompleted).count();
        double total = exam.getRequirements().size();
        double percentage = total > 0 ? (finished / total) * 100 : 0.0;

        List<ExamResponse.ExamRequirementDto> reqDtos = exam.getRequirements().stream().map(r -> {
            double reqPct = r.getTargetValue() > 0 ? ((double) r.getCurrentProgress() / r.getTargetValue()) * 100 : 0.0;
            return ExamResponse.ExamRequirementDto.builder()
                    .id(r.getId())
                    .description(r.getDescription())
                    .requirementType(r.getRequirementType())
                    .targetValue(r.getTargetValue())
                    .currentProgress(r.getCurrentProgress())
                    .completed(r.getCompleted())
                    .progressPercentage(Math.min(100.0, reqPct))
                    .build();
        }).toList();

        return ExamResponse.builder()
                .id(exam.getId())
                .targetRank(exam.getTargetRank().name())
                .targetRankDisplay(exam.getTargetRank().getDisplayName())
                .passed(exam.getPassed())
                .active(exam.getActive())
                .requirements(reqDtos)
                .startedAt(exam.getStartedAt() != null ? exam.getStartedAt().toString() : null)
                .completedAt(exam.getCompletedAt() != null ? exam.getCompletedAt().toString() : null)
                .overallProgress(percentage)
                .build();
    }
}
