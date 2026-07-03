package com.gymhunter;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;
import com.gymhunter.service.DungeonService;
import com.gymhunter.service.SkillTreeService;
import com.gymhunter.service.BattlePassService;

@SpringBootApplication
@EnableScheduling
public class GymHunterApplication {
    public static void main(String[] args) {
        SpringApplication.run(GymHunterApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedDatabase(DungeonService ds, SkillTreeService sts, BattlePassService bps) {
        return args -> {
            ds.seedDungeons();
            sts.seedSkills();
            bps.seedBattlePass();
        };
    }
}
