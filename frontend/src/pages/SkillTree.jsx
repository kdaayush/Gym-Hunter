import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Zap, Unlock, Award, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const SkillTree = () => {
  const queryClient = useQueryClient();

  const { data: tree, isLoading } = useQuery({
    queryKey: ['skillTree'],
    queryFn: async () => {
      const response = await api.get('/skills');
      return response.data;
    }
  });

  const unlockMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.post(`/skills/${id}/unlock`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skillTree'] });
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      toast.success("Skill unlocked successfully!");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to unlock skill");
    }
  });

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          INITIALIZING NEURAL SKILL NODE CONNECTIONS...
        </div>
      </GameLayout>
    );
  }

  return (
    <GameLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
              RPG SKILL TREE
            </h1>
            <p className="text-sm text-hunter-light mt-1">
              Unlock specialized boosts and protocols using skill points accumulated on leveling up.
            </p>
          </div>
          <GlassCard className="px-4 py-2 border border-hunter-primary/20 flex items-center gap-2">
            <Zap size={16} className="text-hunter-primary animate-pulse" />
            <span className="font-display font-bold text-white text-sm">
              {tree?.availableSkillPoints} POINTS AVAILABLE
            </span>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tree?.nodes?.map((node) => (
            <GlassCard 
              key={node.id} 
              className={`p-6 border flex flex-col justify-between transition-all ${
                node.unlocked 
                  ? 'border-hunter-success/30 bg-hunter-success/5 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                  : node.available 
                    ? 'border-hunter-primary/20 hover:border-hunter-primary/40' 
                    : 'border-white/5 opacity-60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-display text-hunter-light tracking-widest uppercase">
                    TIER {node.tier} • {node.category}
                  </span>
                  <span className="text-xs font-display font-bold text-hunter-primary">
                    {node.cost} SP REQUIRED
                  </span>
                </div>

                <h3 className="text-lg font-display font-bold text-white tracking-wide">
                  {node.name}
                </h3>

                <p className="text-xs text-hunter-light leading-relaxed">
                  {node.description}
                </p>

                {node.prerequisiteSkill && (
                  <p className="text-[10px] text-hunter-accent font-semibold">
                    Requires: {node.prerequisiteSkill}
                  </p>
                )}
              </div>

              <div className="pt-6">
                {node.unlocked ? (
                  <div className="w-full py-2 bg-hunter-success/15 border border-hunter-success/30 text-hunter-success text-xs font-display font-bold rounded-lg text-center flex items-center justify-center gap-1.5">
                    <Award size={12} />
                    <span>UNLOCKED</span>
                  </div>
                ) : node.available ? (
                  <button
                    onClick={() => unlockMutation.mutate(node.id)}
                    disabled={unlockMutation.isPending}
                    className="w-full py-2 bg-hunter-primary text-black hover:bg-white hover:text-black font-display font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-glow-blue"
                  >
                    <Unlock size={12} />
                    <span>ACTIVATE SKILL</span>
                  </button>
                ) : (
                  <div className="w-full py-2 bg-white/5 border border-white/5 text-hunter-light text-xs font-display font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-not-allowed">
                    <Lock size={12} />
                    <span>LOCKED</span>
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </GameLayout>
  );
};

export default SkillTree;
