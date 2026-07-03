package com.gymhunter.repository;

import com.gymhunter.entity.GuildMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GuildMemberRepository extends JpaRepository<GuildMember, Long> {
    List<GuildMember> findByGuildIdOrderByContributedXpDesc(Long guildId);
    Optional<GuildMember> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
    long countByGuildId(Long guildId);
}
