import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Award, ShieldAlert, Sparkles, Zap, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const BattlePassPage = () => {
  const queryClient = useQueryClient();

  const { data: bp, isLoading } = useQuery({
    queryKey: ['battlepass'],
    queryFn: async () => {
      const response = await api.get('/battlepass');
      return response.data;
    }
  });

  const unlockPremiumMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/battlepass/premium');
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['battlepass'] });
      toast.success("Premium Track Unlocked! Welcome to Sovereign tier rewards.");
    }
  });

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          DOWNLOADING SEASON PROTOCOL PARAMETERS...
        </div>
      </GameLayout>
    );
  }

  const passPercent = bp ? (bp.currentXp / bp.xpPerTier) * 100 : 0;

  return (
    <GameLayout>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
              SEASONAL BATTLE PASS
            </h1>
            <p className="text-sm text-hunter-light mt-1">
              Gain seasonal XP from workouts and daily quests to unlock exclusive cosmetic rewards.
            </p>
          </div>

          {!bp?.premium && (
            <button
              onClick={() => unlockPremiumMutation.mutate()}
              disabled={unlockPremiumMutation.isPending}
              className="px-6 py-2.5 bg-gradient-to-r from-hunter-accent to-hunter-secondary text-white font-display font-black text-xs tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(255,0,127,0.4)] transition-all flex items-center gap-2"
            >
              <Sparkles size={14} />
              <span>UNLOCK PREMIUM TRACK</span>
            </button>
          )}
        </div>

        {bp && (
          <GlassCard className="p-6 border border-hunter-primary/20 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <span className="text-[10px] font-display text-hunter-primary font-bold tracking-widest uppercase">ACTIVE CAMPAIGN</span>
                <h2 className="text-xl font-display font-bold text-white mt-1">{bp.seasonName}</h2>
              </div>
              <div className="text-right">
                <span className="text-xs text-hunter-light font-display">CURRENT LEVEL</span>
                <p className="text-2xl font-display font-black text-hunter-primary">TIER {bp.currentTier}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-hunter-light font-display">
                <span>TIER XP: {bp.currentXp} / {bp.xpPerTier}</span>
                <span>{passPercent.toFixed(0)}% TO NEXT TIER</span>
              </div>
              <div className="h-3 bg-black/40 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-hunter-primary to-hunter-secondary"
                  style={{ width: `${passPercent}%` }}
                />
              </div>
            </div>
          </GlassCard>
        )}

        <div className="space-y-4">
          <h3 className="text-lg font-display font-bold text-white">REWARD MILESTONES</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Free Rewards Column */}
            <div className="space-y-4">
              <h4 className="text-sm font-display font-bold text-hunter-primary tracking-wider border-b border-white/5 pb-2">FREE TRACK</h4>
              {bp?.freeTrack?.map((reward) => (
                <div key={reward.tier} className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-display text-hunter-primary font-bold">TIER {reward.tier}</span>
                    <p className="text-sm font-bold text-white mt-0.5">{reward.name}</p>
                    <p className="text-xs text-hunter-light">{reward.description}</p>
                  </div>
                  {bp.currentTier >= reward.tier ? (
                    <span className="text-xs px-2.5 py-0.5 rounded bg-hunter-success/15 border border-hunter-success/30 text-hunter-success font-display font-bold">UNLOCKED</span>
                  ) : (
                    <span className="text-xs text-hunter-light font-display">LOCKED</span>
                  )}
                </div>
              ))}
            </div>

            {/* Premium Rewards Column */}
            <div className="space-y-4">
              <h4 className="text-sm font-display font-bold text-hunter-accent tracking-wider border-b border-white/5 pb-2">PREMIUM TRACK</h4>
              {bp?.premiumTrack?.map((reward) => (
                <div key={reward.tier} className={`p-4 rounded-xl flex items-center justify-between border ${bp.premium ? 'bg-white/5 border-white/5' : 'bg-black/20 border-white/5 opacity-60'}`}>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-display text-hunter-accent font-bold">TIER {reward.tier}</span>
                      {!bp.premium && <Lock size={10} className="text-hunter-accent" />}
                    </div>
                    <p className="text-sm font-bold text-white mt-0.5">{reward.name}</p>
                    <p className="text-xs text-hunter-light">{reward.description}</p>
                  </div>
                  {bp.premium && bp.currentTier >= reward.tier ? (
                    <span className="text-xs px-2.5 py-0.5 rounded bg-hunter-success/15 border border-hunter-success/30 text-hunter-success font-display font-bold">UNLOCKED</span>
                  ) : (
                    <span className="text-xs text-hunter-light font-display">LOCKED</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </GameLayout>
  );
};

export default BattlePassPage;
