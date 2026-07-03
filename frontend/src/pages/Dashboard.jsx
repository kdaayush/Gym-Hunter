import React from 'react';
import { useHunter } from '../hooks/useHunter';
import { useGame } from '../context/GameContext';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Trophy, 
  Flame, 
  Dumbbell, 
  CheckCircle2, 
  Circle, 
  Award,
  Sparkles,
  Zap,
  TrendingUp
} from 'lucide-react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { RANKS } from '../lib/constants';
import HunterAvatar from '../components/HunterAvatar';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const queryClient = useQueryClient();
  const { processXpGain } = useGame();
  const { data: profile, isLoading: profileLoading } = useHunter();

  // Fetch daily quests
  const { data: quests, isLoading: questsLoading } = useQuery({
    queryKey: ['dailyQuests'],
    queryFn: async () => {
      const response = await api.get('/quests/daily');
      return response.data;
    },
    refetchOnWindowFocus: false,
  });

  // Fetch achievements
  const { data: achievements } = useQuery({
    queryKey: ['achievements'],
    queryFn: async () => {
      const response = await api.get('/progress/achievements');
      return response.data;
    },
  });

  // Fetch AI Recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['coachRecommendations'],
    queryFn: async () => {
      const response = await api.get('/coach/recommendations');
      return response.data;
    },
  });

  // Fetch Recovery Score
  const { data: recoveryState } = useQuery({
    queryKey: ['recoveryState'],
    queryFn: async () => {
      const response = await api.get('/recovery');
      return response.data;
    },
  });

  // Complete quest mutation
  const completeQuestMutation = useMutation({
    mutationFn: async (questId) => {
      const response = await api.post(`/quests/${questId}/complete`);
      return response.data;
    },
    onSuccess: (data) => {
      processXpGain(data);
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      queryClient.invalidateQueries({ queryKey: ['dailyQuests'] });
      queryClient.invalidateQueries({ queryKey: ['achievements'] });
    }
  });

  if (profileLoading || questsLoading) {
    return (
      <GameLayout>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 bg-white/5 animate-pulse rounded-2xl" />
            <div className="h-96 bg-white/5 animate-pulse rounded-2xl" />
          </div>
          <div className="space-y-6">
            <div className="h-80 bg-white/5 animate-pulse rounded-2xl" />
            <div className="h-80 bg-white/5 animate-pulse rounded-2xl" />
          </div>
        </div>
      </GameLayout>
    );
  }

  if (!profile) return null;

  const rankInfo = RANKS[profile.rank] || RANKS.E_RANK;
  const xpPercent = Math.min(100, (profile.currentXp / profile.xpForNextLevel) * 100);

  // Radar Chart stats configuration
  const radarData = {
    labels: ['Strength', 'Endurance', 'Discipline', 'Recovery', 'Consistency'],
    datasets: [
      {
        label: 'Attribute Level',
        data: [
          profile.strengthStat,
          profile.enduranceStat,
          profile.disciplineStat,
          profile.recoveryStat,
          profile.consistencyStat,
        ],
        backgroundColor: 'rgba(0, 212, 255, 0.2)',
        borderColor: '#00d4ff',
        borderWidth: 2,
        pointBackgroundColor: '#00d4ff',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#00d4ff',
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.08)' },
        grid: { color: 'rgba(255, 255, 255, 0.08)' },
        pointLabels: {
          color: '#94a3b8',
          font: { family: 'Rajdhani', size: 14, weight: 'bold' },
        },
        ticks: { display: false },
        min: 0,
        max: 100,
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <GameLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Character Sheet */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Hero Card */}
          <GlassCard 
            className="relative overflow-hidden border border-white/5 flex flex-col md:flex-row gap-8 items-center p-8 bg-gradient-to-r from-hunter-dark to-[#161c26]/60"
            style={{ boxShadow: rankInfo.glow }}
          >
            {/* Hologram/Glass 3D avatar with current rank */}
            <div className="relative shrink-0 w-36 h-48 border border-white/5 rounded-2xl bg-black/20 overflow-hidden">
              <HunterAvatar rank={profile.rank} level={profile.level} />
            </div>

            {/* Hunter Information */}
            <div className="space-y-4 flex-1 w-full text-center md:text-left">
              <div>
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <h1 className="text-3xl font-display font-black tracking-wider text-white">
                    {profile.username.toUpperCase()}
                  </h1>
                  <span className="self-center px-3 py-1 rounded bg-white/5 border border-white/5 font-display text-xs text-hunter-light">
                    {profile.physiqueStage}
                  </span>
                </div>
                <p className="text-sm text-hunter-light mt-1 font-display tracking-widest">
                  LEVEL {profile.level} HUNTER
                </p>
              </div>

              {/* Progress pool */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-hunter-light font-display">
                  <span>SYSTEM CALIBRATION</span>
                  <span>{xpPercent.toFixed(0)}% TO LEVEL UP</span>
                </div>
                <div className="h-3 bg-black/40 border border-white/5 rounded-full overflow-hidden">
                  <div 
                    className="xp-progress-bar h-full bg-gradient-to-r from-hunter-primary to-hunter-secondary transition-all duration-500"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Attributes Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Stat sliders */}
            <GlassCard className="space-y-6">
              <h3 className="font-display text-lg font-bold tracking-wider text-white border-b border-white/5 pb-3">
                BASE ATTRIBUTES
              </h3>
              
              <div className="space-y-4">
                {[
                  { name: 'Strength (STR)', val: profile.strengthStat, desc: 'Heavy lift threshold & power output' },
                  { name: 'Endurance (END)', val: profile.enduranceStat, desc: 'Aerobic energy reserves & output speed' },
                  { name: 'Discipline (DIS)', val: profile.disciplineStat, desc: 'Calorie compliance & nutritional integrity' },
                  { name: 'Recovery (REC)', val: profile.recoveryStat, desc: 'Sleep cycle quality & structural repair' },
                  { name: 'Consistency (CON)', val: profile.consistencyStat, desc: 'Streak multiplier & check-in compliance' }
                ].map((st) => (
                  <div key={st.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-display font-semibold">
                      <span className="text-hunter-light">{st.name}</span>
                      <span className="text-hunter-primary">{st.val}/100</span>
                    </div>
                    <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-hunter-primary" 
                        style={{ width: `${st.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Radar Visualizer */}
            <GlassCard className="flex flex-col items-center justify-center p-6">
              <h3 className="font-display text-lg font-bold tracking-wider text-white border-b border-white/5 pb-3 w-full text-center">
                STAT PROFILE
              </h3>
              <div className="w-full max-w-[240px] mt-4">
                <Radar data={radarData} options={radarOptions} />
              </div>
            </GlassCard>

          </div>
        </div>

        {/* Right Column: Quests & Targets */}
        <div className="space-y-8">
          
          {/* Daily Quest Board */}
          <GlassCard className="space-y-5 border border-hunter-primary/10 shadow-[0_0_20px_rgba(0,212,255,0.05)]">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Trophy size={18} className="text-hunter-primary" />
                <h3 className="font-display text-lg font-bold tracking-wider text-white">
                  DAILY QUESTS
                </h3>
              </div>
              <span className="text-xs text-hunter-light font-display">ACTIVE BOARD</span>
            </div>

            <div className="space-y-3.5">
              {quests && quests.length > 0 ? (
                quests.map((q) => (
                  <div 
                    key={q.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      q.completed 
                        ? 'bg-hunter-success/5 border-hunter-success/20 opacity-60' 
                        : 'bg-white/5 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 mr-3">
                      {q.completed ? (
                        <CheckCircle2 size={18} className="text-hunter-success mt-0.5 shrink-0" />
                      ) : (
                        <Circle size={18} className="text-hunter-light mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p className={`text-sm font-semibold leading-tight ${q.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                          {q.title}
                        </p>
                        <p className="text-[10px] text-hunter-light mt-0.5">{q.description}</p>
                      </div>
                    </div>

                    {!q.completed && (
                      <button
                        onClick={() => completeQuestMutation.mutate(q.id)}
                        disabled={completeQuestMutation.isPending}
                        className="px-3 py-1.5 bg-hunter-primary/20 border border-hunter-primary/30 text-hunter-primary text-xs font-display font-bold rounded-lg hover:bg-hunter-primary hover:text-black transition-all"
                      >
                        CLAIM
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-hunter-light text-center py-4">No active daily quests.</p>
              )}
            </div>
          </GlassCard>

          {/* AI Coach Quick Panel */}
          {recommendations && recommendations.length > 0 && (
            <GlassCard className="space-y-4 border border-hunter-primary/10">
              <h3 className="font-display text-md font-bold tracking-wider text-white border-b border-white/5 pb-3">
                SYSTEM ADVISOR (AI COACH)
              </h3>
              <div className="space-y-2">
                {recommendations.slice(0, 2).map((rec, idx) => (
                  <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs space-y-1">
                    <span className="text-hunter-primary font-display font-semibold uppercase">{rec.category}</span>
                    <p className="font-bold text-white">{rec.title}</p>
                    <p className="text-hunter-light leading-relaxed">{rec.message}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Recovery Score Widget */}
          <GlassCard className="p-4 flex items-center justify-between border border-white/5">
            <div>
              <span className="text-[10px] font-display text-hunter-light uppercase">RECOVERY READINESS</span>
              <h4 className="text-lg font-display font-bold text-white mt-0.5">
                {recoveryState?.readinessState?.replace(/_/g, ' ') || 'READY TO TRAIN'}
              </h4>
            </div>
            <div className="w-12 h-12 rounded-xl bg-hunter-primary/10 border border-hunter-primary/30 flex items-center justify-center font-display font-black text-hunter-primary text-sm">
              {recoveryState?.recoveryScore || 100}%
            </div>
          </GlassCard>

          {/* Achievement collection showcase */}
          <GlassCard className="space-y-4">
            <h3 className="font-display text-md font-bold tracking-wider text-white border-b border-white/5 pb-3">
              ACHIEVEMENT DECK
            </h3>
            {achievements && achievements.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {achievements.slice(0, 8).map((ach) => (
                  <div 
                    key={ach.id}
                    title={`${ach.name}: ${ach.description}`}
                    className="aspect-square flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:bg-hunter-secondary/20 hover:border-hunter-secondary/40 transition-all cursor-help relative group"
                  >
                    <span className="text-xl">🎖️</span>
                    <div className="absolute bottom-full mb-2 hidden group-hover:block w-48 bg-hunter-dark text-white text-[10px] p-2 rounded-lg border border-white/10 shadow-2xl z-30">
                      <p className="font-bold">{ach.name}</p>
                      <p className="text-hunter-light mt-0.5">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-hunter-light text-center py-2">No achievements unlocked yet.</p>
            )}
          </GlassCard>

        </div>
      </div>
    </GameLayout>
  );
};

export default Dashboard;
