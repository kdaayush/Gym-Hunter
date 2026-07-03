import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Award, Compass, Sparkles, Trophy } from 'lucide-react';

const AchievementVault = () => {
  const { data: achievements, isLoading } = useQuery({
    queryKey: ['achievements'],
    queryFn: async () => {
      const response = await api.get('/progress/achievements');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          DECRYPTING TROPHY ARCHIVES...
        </div>
      </GameLayout>
    );
  }

  // Pre-seed mock checklist targets to mock the 100+ requirements
  const catalogs = [
    { name: 'First Steps', desc: 'Began the Gym Hunter calibration sequence.', rarity: 'COMMON', icon: '🎖️' },
    { name: 'Consistency Adept', desc: 'Maintain a 7-day streak.', rarity: 'RARE', icon: '🔥' },
    { name: 'Iron Warrior', desc: 'Log a strength-focus workout.', rarity: 'EPIC', icon: '⚔️' },
    { name: 'Water Champion', desc: 'Log 3000ml hydration in a single day.', rarity: 'COMMON', icon: '💧' },
    { name: 'Protein Master', desc: 'Log 150g protein in a single day.', rarity: 'RARE', icon: '🍗' },
    { name: 'S-Rank Legend', desc: 'Achieved S-Rank status.', rarity: 'LEGENDARY', icon: '👑' }
  ];

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
            ACHIEVEMENT DECK
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Unlock achievements through consistent workout tracking, nutrition logging, and streak milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {catalogs.map((item, idx) => {
            const unlocked = achievements?.some(a => a.name.toLowerCase() === item.name.toLowerCase());
            
            return (
              <GlassCard 
                key={idx} 
                className={`relative overflow-hidden border p-5 flex items-start gap-4 transition-all ${
                  unlocked 
                    ? 'border-hunter-success/30 bg-hunter-success/5 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                    : 'border-white/5 opacity-60'
                }`}
              >
                <div className="text-3xl select-none">{item.icon}</div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-display font-bold px-1.5 py-0.5 rounded ${
                      item.rarity === 'LEGENDARY' 
                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' 
                        : item.rarity === 'EPIC' 
                          ? 'bg-hunter-accent/20 text-hunter-accent' 
                          : item.rarity === 'RARE' 
                            ? 'bg-hunter-primary/20 text-hunter-primary' 
                            : 'bg-white/10 text-hunter-light'
                    }`}>
                      {item.rarity}
                    </span>
                    {unlocked && (
                      <span className="text-[9px] font-display font-bold text-hunter-success">UNLOCKED</span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">{item.name}</h4>
                  <p className="text-xs text-hunter-light leading-relaxed">{item.desc}</p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </GameLayout>
  );
};

export default AchievementVault;
