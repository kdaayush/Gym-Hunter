import React from 'react';
import { useGame } from '../context/GameContext';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Circle, Trophy, Zap, Calendar, Award } from 'lucide-react';
import toast from 'react-hot-toast';

const QuestBoard = () => {
  const queryClient = useQueryClient();
  const { processXpGain } = useGame();

  // Fetch dailies
  const { data: dailies, isLoading: dailiesLoading } = useQuery({
    queryKey: ['dailyQuests'],
    queryFn: async () => {
      const response = await api.get('/quests/daily');
      return response.data;
    },
    refetchOnWindowFocus: false,
  });

  // Fetch weeklies
  const { data: weeklies, isLoading: weekliesLoading } = useQuery({
    queryKey: ['weeklyQuests'],
    queryFn: async () => {
      const response = await api.get('/quests/weekly');
      return response.data;
    },
    refetchOnWindowFocus: false,
  });

  // Complete quest mutation
  const completeQuestMutation = useMutation({
    mutationFn: async (questId) => {
      const response = await api.post(`/quests/${questId}/complete`);
      return response.data;
    },
    onSuccess: (data) => {
      processXpGain(data);
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      queryClient.invalidateQueries({ queryKey: ['dailyQuests'] });
      queryClient.invalidateQueries({ queryKey: ['weeklyQuests'] });
    }
  });

  if (dailiesLoading || weekliesLoading) {
    return (
      <GameLayout>
        <div className="space-y-8 animate-pulse">
          <div className="h-64 bg-white/5 rounded-2xl" />
          <div className="h-64 bg-white/5 rounded-2xl" />
        </div>
      </GameLayout>
    );
  }

  const RenderQuests = (questList, typeTitle, iconColor) => {
    return (
      <GlassCard className="space-y-6">
        <div className="flex justify-between items-center border-b border-white/5 pb-3">
          <div className="flex items-center gap-3">
            <Trophy className={iconColor} size={22} />
            <h3 className="font-display text-xl font-bold tracking-wider text-white">
              {typeTitle}
            </h3>
          </div>
          <span className="text-xs text-hunter-light font-display">CALIBRATION PROTOCOL</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {questList && questList.length > 0 ? (
            questList.map((q) => (
              <div 
                key={q.id}
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  q.completed 
                    ? 'bg-hunter-success/5 border-hunter-success/20 opacity-60' 
                    : 'bg-white/5 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {q.completed ? (
                      <CheckCircle2 size={20} className="text-hunter-success shrink-0" />
                    ) : (
                      <Circle size={20} className="text-hunter-light shrink-0" />
                    )}
                  </div>
                  <div>
                    <h4 className={`font-semibold text-sm ${q.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                      {q.title}
                    </h4>
                    <p className="text-xs text-hunter-light mt-1">{q.description}</p>
                    
                    <div className="flex gap-4 mt-3">
                      <span className="flex items-center gap-1 text-[10px] font-display font-semibold text-hunter-primary">
                        <Zap size={12} />
                        {q.xpReward} XP REWARD
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-display font-semibold text-hunter-light uppercase">
                        <Calendar size={12} />
                        {q.category}
                      </span>
                    </div>
                  </div>
                </div>

                {!q.completed && (
                  <button
                    onClick={() => completeQuestMutation.mutate(q.id)}
                    disabled={completeQuestMutation.isPending}
                    className="shrink-0 px-4 py-2 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-white font-display font-bold text-xs rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-glow-blue ml-4"
                  >
                    COMPLETE
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-hunter-light text-center py-6 col-span-2">No active quests generated.</p>
          )}
        </div>
      </GlassCard>
    );
  };

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-white">QUEST BOARD</h1>
          <p className="text-sm text-hunter-light mt-1">Complete calibrations to earn XP rewards and progression multipliers.</p>
        </div>

        {RenderQuests(dailies, "DAILY QUEST TARGETS", "text-hunter-primary")}
        {RenderQuests(weeklies, "WEEKLY MILESTONES", "text-hunter-secondary")}
      </div>
    </GameLayout>
  );
};

export default QuestBoard;
