import React from 'react';
import { useHunter } from '../hooks/useHunter';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { EVOLUTION_STAGES, RANKS } from '../lib/constants';
import { ShieldCheck, Dumbbell, Award, Flame, Check, TrendingUp } from 'lucide-react';

const Evolution = () => {
  const { data: profile, isLoading } = useHunter();

  if (isLoading || !profile) {
    return (
      <GameLayout>
        <div className="h-96 bg-white/5 animate-pulse rounded-2xl" />
      </GameLayout>
    );
  }

  const currentStageKey = profile.physiqueStage.toUpperCase();

  const stagesList = [
    { key: 'BEGINNER', title: 'Stage I: Awakened', requirements: 'Base entries calibrated', level: 'Level 1+', stat: 'Base 10 stats' },
    { key: 'AVERAGE', title: 'Stage II: Recruit', requirements: 'Balanced adaptation', level: 'Level 10+', stat: 'Average > 20 stats' },
    { key: 'ATHLETIC', title: 'Stage III: Commando', requirements: 'Sub-18% Body Fat & high performance', level: 'Level 25+', stat: 'Average > 40 stats' },
    { key: 'MUSCULAR', title: 'Stage IV: Warlord', requirements: 'Sub-14% Body Fat & extreme strength', level: 'Level 45+', stat: 'Average > 60 stats' },
    { key: 'ELITE', title: 'Stage V: Sovereign', requirements: 'Sub-10% Body Fat & supreme stamina', level: 'Level 70+', stat: 'Average > 80 stats' },
  ];

  const currentIdx = stagesList.findIndex((s) => s.key === currentStageKey);

  return (
    <GameLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-white">PHYSIQUE EVOLUTION</h1>
          <p className="text-sm text-hunter-light mt-1">
            Classify and monitor your physical evolution stage tiers as you approach peak physical condition.
          </p>
        </div>

        {/* Current Stage Card */}
        <GlassCard className="relative overflow-hidden border border-hunter-primary/20 bg-gradient-to-r from-hunter-dark to-[#161c26]/60 p-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-3">
            <span className="px-2.5 py-0.5 rounded bg-hunter-primary/10 border border-hunter-primary/30 text-[10px] font-display text-hunter-primary font-bold tracking-widest uppercase">
              CURRENT TIER STATE
            </span>
            <h2 className="font-display text-3xl font-black text-white uppercase tracking-wider">
              {profile.physiqueStage} Stage
            </h2>
            <p className="text-xs text-hunter-light">
              Your physical capacity matches: <span className="text-white font-semibold">{profile.physiqueStageDescription}</span>.
            </p>
          </div>

          <div className="flex gap-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6 shrink-0 w-full md:w-auto justify-around">
            <div className="text-center">
              <span className="text-[10px] text-hunter-light uppercase">BODY FAT %</span>
              <p className="font-display font-extrabold text-white text-lg">{profile.bodyFatPercentage}%</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-hunter-light uppercase">AVG ATTRIBUTE</span>
              <p className="font-display font-extrabold text-hunter-primary text-lg">
                {((profile.strengthStat + profile.enduranceStat + profile.disciplineStat + profile.recoveryStat + profile.consistencyStat) / 5).toFixed(0)}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Timeline of Evolution Stages */}
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold tracking-wider text-white">EVOLUTION PROGRESSION PATH</h3>
          
          <div className="flex flex-col gap-4">
            {stagesList.map((stage, idx) => {
              const isCurrent = idx === currentIdx;
              const isCompleted = idx < currentIdx;
              const isLocked = idx > currentIdx;

              return (
                <div 
                  key={stage.key}
                  className={`flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl border transition-all ${
                    isCurrent 
                      ? 'bg-hunter-primary/5 border-hunter-primary/40 shadow-glow-blue' 
                      : isCompleted 
                      ? 'bg-white/5 border-hunter-success/20 opacity-75' 
                      : 'bg-white/[0.02] border-white/5 opacity-40'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 font-bold font-display ${
                      isCompleted 
                        ? 'bg-hunter-success/10 border-hunter-success/30 text-hunter-success' 
                        : isCurrent 
                        ? 'bg-hunter-primary/10 border-hunter-primary/30 text-hunter-primary' 
                        : 'bg-black/30 border-white/5 text-hunter-light'
                    }`}>
                      {isCompleted ? <Check size={18} /> : <span>{idx + 1}</span>}
                    </div>

                    <div>
                      <h4 className="font-bold font-display tracking-wider text-white text-md uppercase">
                        {stage.title}
                      </h4>
                      <p className="text-xs text-hunter-light mt-0.5">{stage.requirements}</p>
                    </div>
                  </div>

                  <div className="flex gap-6 mt-4 md:mt-0 text-xs text-hunter-light border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                    <div>
                      <span className="uppercase text-[10px]">LVL REQUIRED</span>
                      <p className="font-display font-semibold text-white mt-0.5">{stage.level}</p>
                    </div>
                    <div>
                      <span className="uppercase text-[10px]">MIN STATS</span>
                      <p className="font-display font-semibold text-white mt-0.5">{stage.stat}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </GameLayout>
  );
};

export default Evolution;
