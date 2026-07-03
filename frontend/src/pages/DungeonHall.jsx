import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Shield, Swords, Zap, Hourglass, Trophy, Lock } from 'lucide-react';
import { useGame } from '../context/GameContext';

const DungeonHall = () => {
  const queryClient = useQueryClient();
  const { processXpGain } = useGame();

  const { data: dungeons, isLoading } = useQuery({
    queryKey: ['dungeons'],
    queryFn: async () => {
      const response = await api.get('/dungeons');
      return response.data;
    }
  });

  const enterDungeonMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.post(`/dungeons/${id}/enter`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['dungeons'] });
      // Create a temporary mock complete for user testing convenience
      alert(`Entered Dungeon: ${data.name}! Complete the workout exercises to conquer it.`);
    }
  });

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          LOADING DUNGEON PROTOCOLS...
        </div>
      </GameLayout>
    );
  }

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-hunter-accent">
            FITNESS DUNGEONS
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Conquer heavy fitness challenges, defeat boss milestones, and earn legendary XP rewards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dungeons?.map((d) => (
            <GlassCard 
              key={d.id} 
              className={`relative overflow-hidden border transition-all ${
                d.locked 
                  ? 'border-white/5 opacity-60' 
                  : d.isBoss 
                    ? 'border-red-500/30 hover:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.15)]' 
                    : 'border-hunter-primary/10 hover:border-hunter-primary/30'
              }`}
            >
              {d.isBoss && (
                <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-display font-black tracking-widest px-3 py-1 uppercase rounded-bl-lg">
                  BOSS DUNGEON
                </div>
              )}

              <div className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-display font-bold text-white tracking-wide">
                      {d.name}
                    </h3>
                    <span className="text-[10px] font-display text-hunter-primary font-bold tracking-widest uppercase">
                      {d.dungeonType} DUNGEON
                    </span>
                  </div>
                </div>

                <p className="text-xs text-hunter-light line-clamp-2 h-8">
                  {d.description}
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="flex items-center gap-1.5 text-hunter-light">
                    <Hourglass size={14} className="text-hunter-primary" />
                    <span>{d.estimatedDuration} MINS</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-hunter-light">
                    <Zap size={14} className="text-hunter-accent" />
                    <span>+{d.xpReward} XP</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-hunter-light">
                    <Shield size={14} className="text-hunter-success" />
                    <span className="uppercase">{d.difficulty}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-hunter-light">
                    <Trophy size={14} className="text-yellow-500" />
                    <span>{d.attempts} ATTEMPTS</span>
                  </div>
                </div>

                {d.completionPercentage > 0 && (
                  <div className="space-y-1 pt-2">
                    <div className="flex justify-between text-[10px] font-display text-hunter-light">
                      <span>COMPLETION RATE</span>
                      <span>{d.completionPercentage}%</span>
                    </div>
                    <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${d.completed ? 'bg-hunter-success' : 'bg-hunter-primary'}`} 
                        style={{ width: `${d.completionPercentage}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  {d.locked ? (
                    <div className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 border border-white/5 text-hunter-light text-xs font-display font-bold rounded-lg cursor-not-allowed">
                      <Lock size={12} />
                      <span>REQUIRES RANK {d.requiredRank.replace('_', ' ')} (LVL {d.requiredLevel})</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => enterDungeonMutation.mutate(d.id)}
                      disabled={enterDungeonMutation.isPending}
                      className={`w-full py-2 flex items-center justify-center gap-2 font-display font-bold text-xs rounded-lg transition-all ${
                        d.isBoss 
                          ? 'bg-red-950/40 border border-red-500/40 text-red-400 hover:bg-red-500 hover:text-white' 
                          : 'bg-hunter-primary/10 border border-hunter-primary/30 text-hunter-primary hover:bg-hunter-primary hover:text-black'
                      }`}
                    >
                      <Swords size={12} />
                      <span>{d.completed ? 'RE-CONQUER' : 'ENTER DUNGEON'}</span>
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </GameLayout>
  );
};

export default DungeonHall;
