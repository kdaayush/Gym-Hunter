import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useHunter } from '../hooks/useHunter';
import { Trophy, Award, Lock, Play, ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const HunterExamCenter = () => {
  const queryClient = useQueryClient();
  const { data: profile } = useHunter();

  const { data: activeExam, isLoading: activeExamLoading } = useQuery({
    queryKey: ['activeExam'],
    queryFn: async () => {
      const response = await api.get('/exams/active');
      return response.data || null;
    }
  });

  const startExamMutation = useMutation({
    mutationFn: async (targetRank) => {
      const response = await api.post(`/exams/start?targetRank=${targetRank}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeExam'] });
      toast.success("Exam initiated! Meet the criteria to earn your promotion.");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to start exam");
    }
  });

  const checkCompletionMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/exams/check');
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['activeExam'] });
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      if (data.passed) {
        toast.success(`PROMOTED! You are now a ${data.targetRankDisplay}!`, { icon: '👑' });
      } else {
        toast.error("Requirements not fully completed yet.");
      }
    }
  });

  const ranksList = [
    { key: 'D_RANK', name: 'D Rank Hunter', reqLvl: 10, desc: 'Familiar with fitness foundations & basic routine compliance.' },
    { key: 'C_RANK', name: 'C Rank Hunter', reqLvl: 25, desc: 'Demonstrates intermediate capacity and active daily habits.' },
    { key: 'B_RANK', name: 'B Rank Hunter', reqLvl: 45, desc: 'Advanced performance threshold. Requires Squat milestones.' },
    { key: 'A_RANK', name: 'A Rank Hunter', reqLvl: 70, desc: 'Elite structural alignment, massive stamina reserve densities.' },
    { key: 'S_RANK', name: 'S Rank Hunter', reqLvl: 90, desc: 'The pinnacle tier. Supreme fitness capabilities.' }
  ];

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
            HUNTER EXAMS
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Prove your strength, consistency, and discipline. Advance your rank by passing exams.
          </p>
        </div>

        {activeExam ? (
          <GlassCard className="border border-hunter-primary/20 shadow-[0_0_20px_rgba(0,212,255,0.08)] p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <div>
                <span className="text-xs font-display text-hunter-primary font-bold tracking-widest uppercase">ACTIVE EXAMINATON</span>
                <h2 className="text-2xl font-display font-black text-white mt-1">
                  PROMOTION TO {activeExam.targetRankDisplay.toUpperCase()}
                </h2>
              </div>
              <div className="text-right">
                <span className="text-xs text-hunter-light font-display">TOTAL PROGRESS</span>
                <p className="text-xl font-display font-bold text-hunter-primary">{activeExam.overallProgress.toFixed(0)}%</p>
              </div>
            </div>

            <div className="space-y-4">
              {activeExam.requirements?.map((req) => (
                <div key={req.id} className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-white">{req.description}</span>
                    <span className="text-hunter-primary">{req.currentProgress} / {req.targetValue}</span>
                  </div>
                  <div className="h-2 bg-black/40 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${req.completed ? 'bg-hunter-success' : 'bg-hunter-primary'}`}
                      style={{ width: `${req.progressPercentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => checkCompletionMutation.mutate()}
                disabled={checkCompletionMutation.isPending}
                className="flex-1 py-3 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-black font-display font-black text-sm tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all uppercase"
              >
                SUBMIT FOR AUDIT
              </button>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {ranksList.map((rk) => {
              const isEligible = profile && profile.level >= rk.reqLvl;
              const isAlreadyOwned = profile && profile.rank.includes(rk.key.split('_')[0]);

              return (
                <GlassCard key={rk.key} className={`p-6 border flex flex-col justify-between ${isAlreadyOwned ? 'border-hunter-success/20 opacity-70' : 'border-white/5'}`}>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-display font-black text-white">{rk.name}</h3>
                      {isAlreadyOwned ? (
                        <span className="text-xs px-2.5 py-0.5 rounded bg-hunter-success/15 border border-hunter-success/30 text-hunter-success font-display font-bold">PASSED</span>
                      ) : (
                        <span className="text-xs px-2.5 py-0.5 rounded bg-white/5 border border-white/5 text-hunter-light font-display">LEVEL {rk.reqLvl}+</span>
                      )}
                    </div>
                    <p className="text-xs text-hunter-light leading-relaxed">{rk.desc}</p>
                  </div>

                  <div className="pt-6">
                    {isAlreadyOwned ? (
                      <div className="w-full text-center py-2 bg-hunter-success/5 border border-hunter-success/10 text-hunter-success text-xs font-display font-bold rounded-lg">
                        RANK HIERARCHY SECURED
                      </div>
                    ) : isEligible ? (
                      <button
                        onClick={() => startExamMutation.mutate(rk.key)}
                        disabled={startExamMutation.isPending}
                        className="w-full py-2 bg-hunter-primary/10 border border-hunter-primary/30 text-hunter-primary hover:bg-hunter-primary hover:text-black font-display font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all"
                      >
                        <Play size={12} />
                        <span>START EXAMINATION</span>
                      </button>
                    ) : (
                      <div className="w-full py-2 bg-white/5 border border-white/5 text-hunter-light text-xs font-display font-bold rounded-lg flex items-center justify-center gap-2 cursor-not-allowed">
                        <Lock size={12} />
                        <span>LOCKED — REQUIRES LEVEL {rk.reqLvl}</span>
                      </div>
                    )}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </GameLayout>
  );
};

export default HunterExamCenter;
