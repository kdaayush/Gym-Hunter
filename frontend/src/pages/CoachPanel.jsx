import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Bot, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';

const CoachPanel = () => {
  const { data: recs, isLoading } = useQuery({
    queryKey: ['coachRecommendations'],
    queryFn: async () => {
      const response = await api.get('/coach/recommendations');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          AI SYSTEM GENERATING PHYSICO-ANALYSIS REPORT...
        </div>
      </GameLayout>
    );
  }

  return (
    <GameLayout>
      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-hunter-primary/10 border border-hunter-primary/30 flex items-center justify-center text-2xl">
            🤖
          </div>
          <div>
            <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
              AI GYM COACH
            </h1>
            <p className="text-sm text-hunter-light mt-1">
              Autonomous fitness analysis advisor identifying plateaus, training thresholds, and recommendations.
            </p>
          </div>
        </div>

        <GlassCard className="p-6 border border-hunter-primary/20 space-y-6">
          <div className="flex items-start gap-4">
            <Bot size={24} className="text-hunter-primary mt-1 shrink-0" />
            <div className="space-y-2">
              <h2 className="text-lg font-display font-bold text-white">SYSTEM SCAN REPORT</h2>
              <p className="text-xs text-hunter-light leading-relaxed">
                Telemetry links operational. I have processed your workout completions, calorie intake matrices, and sleep logs to generate recommendations.
              </p>
            </div>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <h3 className="text-lg font-display font-bold text-white">REAL-TIME INSTRUCTIONS</h3>

          <div className="space-y-4">
            {recs && recs.length > 0 ? (
              recs.map((rec, idx) => (
                <GlassCard 
                  key={idx} 
                  className={`p-5 border flex items-start gap-4 ${
                    rec.priority === 'HIGH' 
                      ? 'border-red-500/20 bg-red-500/5' 
                      : 'border-white/5'
                  }`}
                >
                  <AlertCircle size={20} className={rec.priority === 'HIGH' ? 'text-red-500' : 'text-hunter-primary'} />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-display text-hunter-light uppercase tracking-wider">{rec.category}</span>
                      {rec.priority === 'HIGH' && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-bold font-display">CRITICAL</span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white">{rec.title}</h4>
                    <p className="text-xs text-hunter-light leading-relaxed">{rec.message}</p>
                  </div>
                </GlassCard>
              ))
            ) : (
              <p className="text-xs text-hunter-light text-center py-6">No recommendations required. Maintain your consistency logs.</p>
            )}
          </div>
        </div>
      </div>
    </GameLayout>
  );
};

export default CoachPanel;
