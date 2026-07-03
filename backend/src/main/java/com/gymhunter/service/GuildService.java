package com.gymhunter.service;

import com.gymhunter.dto.GuildCreateRequest;
import com.gymhunter.dto.GuildResponse;
import com.gymhunter.entity.Guild;
import com.gymhunter.entity.GuildMember;
import com.gymhunter.entity.HunterProfile;
import com.gymhunter.entity.User;
import com.gymhunter.exception.ApiException;
import com.gymhunter.repository.GuildMemberRepository;
import com.gymhunter.repository.GuildRepository;
import com.gymhunter.repository.HunterProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GuildService {

    private final GuildRepository guildRepository;
    private final GuildMemberRepository memberRepository;
    private final HunterProfileRepository profileRepository;

    @Transactional
    public GuildResponse createGuild(User user, GuildCreateRequest request) {
        if (memberRepository.existsByUserId(user.getId())) {
            throw ApiException.badRequest("You are already in a guild");
        }
        if (guildRepository.existsByName(request.getName())) {
            throw ApiException.conflict("Guild name already taken");
        }

        Guild guild = Guild.builder()
                .name(request.getName())
                .description(request.getDescription())
                .emblem(request.getEmblem() != null ? request.getEmblem() : "shield")
                .createdBy(user)
                .level(1)
                .memberCount(1)
                .totalXp(0L)
                .build();

        guildRepository.save(guild);

        GuildMember leader = GuildMember.builder()
                .guild(guild)
                .user(user)
                .role("LEADER")
                .contributedXp(0L)
                .build();

        memberRepository.save(leader);

        // Link profile to Guild
        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
        profile.setGuild(guild);
        profileRepository.save(profile);

        return getGuildDetails(guild.getId());
    }

    @Transactional
    public GuildResponse joinGuild(User user, Long guildId) {
        if (memberRepository.existsByUserId(user.getId())) {
            throw ApiException.badRequest("You are already in a guild");
        }

        Guild guild = guildRepository.findById(guildId)
                .orElseThrow(() -> ApiException.notFound("Guild not found"));

        if (guild.getMemberCount() >= guild.getMaxMembers()) {
            throw ApiException.badRequest("Guild is full");
        }

        GuildMember member = GuildMember.builder()
                .guild(guild)
                .user(user)
                .role("MEMBER")
                .contributedXp(0L)
                .build();

        memberRepository.save(member);

        guild.setMemberCount(guild.getMemberCount() + 1);
        guildRepository.save(guild);

        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
        profile.setGuild(guild);
        profileRepository.save(profile);

        return getGuildDetails(guildId);
    }

    @Transactional
    public void leaveGuild(User user) {
        GuildMember member = memberRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("You are not in a guild"));

        Guild guild = member.getGuild();

        if ("LEADER".equals(member.getRole()) && guild.getMemberCount() > 1) {
            throw ApiException.badRequest("Leader cannot leave guild while other members remain. Delegate leadership first.");
        }

        memberRepository.delete(member);

        HunterProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
        profile.setGuild(null);
        profileRepository.save(profile);

        if (guild.getMemberCount() <= 1) {
            guildRepository.delete(guild);
        } else {
            guild.setMemberCount(guild.getMemberCount() - 1);
            guildRepository.save(guild);
        }
    }

    public List<Guild> getGuildsLeaderboard() {
        return guildRepository.findTop10ByOrderByTotalXpDesc();
    }

    public GuildResponse getGuildDetails(Long guildId) {
        Guild guild = guildRepository.findById(guildId)
                .orElseThrow(() -> ApiException.notFound("Guild not found"));

        List<GuildMember> members = memberRepository.findByGuildIdOrderByContributedXpDesc(guildId);

        List<GuildResponse.GuildMemberDto> memberDtos = members.stream().map(m -> {
            HunterProfile p = profileRepository.findByUserId(m.getUser().getId()).orElse(null);
            return GuildResponse.GuildMemberDto.builder()
                    .userId(m.getUser().getId())
                    .username(m.getUser().getUsername())
                    .role(m.getRole())
                    .contributedXp(m.getContributedXp())
                    .rank(p != null ? p.getRank().name() : "E_RANK")
                    .level(p != null ? p.getLevel() : 1)
                    .build();
        }).toList();

        return GuildResponse.builder()
                .id(guild.getId())
                .name(guild.getName())
                .description(guild.getDescription())
                .emblem(guild.getEmblem())
                .totalXp(guild.getTotalXp())
                .level(guild.getLevel())
                .memberCount(guild.getMemberCount())
                .maxMembers(guild.getMaxMembers())
                .createdByUsername(guild.getCreatedBy().getUsername())
                .members(memberDtos)
                .build();
    }

    public GuildResponse getGuildByUser(Long userId) {
        GuildMember member = memberRepository.findByUserId(userId).orElse(null);
        if (member == null) return null;
        return getGuildDetails(member.getGuild().getId());
    }

    @Transactional
    public void addGuildXp(Long userId, long xp) {
        memberRepository.findByUserId(userId).ifPresent(m -> {
            m.setContributedXp(m.getContributedXp() + xp);
            memberRepository.save(m);

            Guild g = m.getGuild();
            g.setTotalXp(g.getTotalXp() + xp);
            
            // Guild level up curve
            int newLvl = (int) (1 + Math.sqrt(g.getTotalXp() / 1000.0));
            if (newLvl > g.getLevel()) {
                g.setLevel(newLvl);
            }
            guildRepository.save(g);
        });
    }
}
