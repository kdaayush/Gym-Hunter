package com.gymhunter.service;

import com.gymhunter.dto.SkillTreeResponse;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.SkillNode;
import com.gymhunter.entity.User;
import com.gymhunter.entity.UserSkill;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.HunterProfileRepository;
import com.gymhunter.repository.SkillNodeRepository;
import com.gymhunter.repository.UserSkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SkillTreeService {

    private final SkillNodeRepository nodeRepository;
    private final UserSkillRepository userSkillRepository;
    private final HunterProfileRepository profileRepository;

    public void seedSkills() {
        if (nodeRepository.count() > 0) return;

        nodeRepository.save(SkillNode.builder().name("XP Catalyst").description("XP gains boosted by 10%").category("COMBAT").tier(1).cost(1).effect("{\"type\":\"XP_BOOST\",\"value\":10}").icon("zap").positionX(100).positionY(100).build());
        nodeRepository.save(SkillNode.builder().name("Rapid Repair").description("Fatigue buildup reduced by 15%").category("RECOVERY").tier(1).cost(1).effect("{\"type\":\"FATIGUE_REDUCTION\",\"value\":15}").icon("activity").positionX(300).positionY(100).build());
        nodeRepository.save(SkillNode.builder().name("Nutrition Matrix").description("Adds protein points faster").category("NUTRITION").tier(1).cost(1).effect("{\"type\":\"PROTEIN_MULTIPLIER\",\"value\":1}").icon("apple").positionX(500).positionY(100).build());
        nodeRepository.save(SkillNode.builder().name("Overdrive Protocol").description("Unlock legendary high-tier workouts").category("COMBAT").tier(2).cost(2).prerequisiteSkill("XP Catalyst").effect("{\"type\":\"UNLOCK_DIFFICULTY\",\"value\":\"ADVANCED\"}").icon("shield").positionX(100).positionY(300).build());
    }

    public SkillTreeResponse getSkillTree(Long userId) {
        HunterProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        List<SkillNode> allNodes = nodeRepository.findAll();
        List<UserSkill> unlocked = userSkillRepository.findByUserId(userId);
        List<String> unlockedNames = unlocked.stream().map(u -> u.getSkillNode().getName()).toList();

        List<SkillTreeResponse.SkillNodeDto> nodeDtos = allNodes.stream().map(node -> {
            boolean isUnlocked = unlockedNames.contains(node.getName());
            boolean prereqMet = node.getPrerequisiteSkill() == null || unlockedNames.contains(node.getPrerequisiteSkill());
            boolean available = !isUnlocked && prereqMet && profile.getSkillPoints() >= node.getCost();

            return SkillTreeResponse.SkillNodeDto.builder()
                    .id(node.getId())
                    .name(node.getName())
                    .description(node.getDescription())
                    .category(node.getCategory())
                    .tier(node.getTier())
                    .cost(node.getCost())
                    .effect(node.getEffect())
                    .icon(node.getIcon())
                    .prerequisiteSkill(node.getPrerequisiteSkill())
                    .positionX(node.getPositionX())
                    .positionY(node.getPositionY())
                    .unlocked(isUnlocked)
                    .available(available)
                    .build();
        }).toList();

        return SkillTreeResponse.builder()
                .availableSkillPoints(profile.getSkillPoints())
                .nodes(nodeDtos)
                .unlockedSkillNames(unlockedNames)
                .build();
    }

    @Transactional
    public SkillTreeResponse unlockSkill(User user, Long skillId) {
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));

        SkillNode node = nodeRepository.findById(skillId)
                .orElseThrow(() -> ApiException.notFound("Skill not found"));

        if (userSkillRepository.existsByUserIdAndSkillNodeId(user.getId(), skillId)) {
            throw ApiException.badRequest("Skill already unlocked");
        }

        if (node.getPrerequisiteSkill() != null && !userSkillRepository.existsByUserIdAndSkillNodeName(user.getId(), node.getPrerequisiteSkill())) {
            throw ApiException.badRequest("Prerequisite skill not unlocked: " + node.getPrerequisiteSkill());
        }

        if (profile.getSkillPoints() < node.getCost()) {
            throw ApiException.badRequest("Insufficient skill points");
        }

        profile.setSkillPoints(profile.getSkillPoints() - node.getCost());
        profileRepository.save(profile);

        UserSkill userSkill = UserSkill.builder()
                .user(user)
                .skillNode(node)
                .unlockedAt(LocalDateTime.now())
                .build();
        userSkillRepository.save(userSkill);

        return getSkillTree(user.getId());
    }
}
