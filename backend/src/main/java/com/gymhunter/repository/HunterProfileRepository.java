package com.gymhunter.repository;

import com.gymhunter.entity.HunterProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface HunterProfileRepository extends JpaRepository<HunterProfile, Long> {
    Optional<HunterProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
}
