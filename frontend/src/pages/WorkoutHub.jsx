import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dumbbell, Play, Timer, Sparkles, Check, RefreshCw, Volume2 } from 'lucide-react';
import toast from 'react-hot-toast';

const WorkoutHub = () => {
  const queryClient = useQueryClient();
  const { processXpGain } = useGame();
  
  // Timer States
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [selectedRest, setSelectedRest] = useState(90);

  // Fetch workout plans
  const { data: plans, isLoading, isError } = useQuery({
    queryKey: ['workoutPlans'],
    queryFn: async () => {
      const response = await api.get('/workouts/plans');
      return response.data;
    },
    refetchOnWindowFocus: false,
  });

  // Generate new plan mutation
  const generatePlanMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/workouts/plans/generate');
      return response.data;
    },
    onSuccess: () => {
      toast.success("New training blueprint generated!");
      queryClient.invalidateQueries({ queryKey: ['workoutPlans'] });
    }
  });

  // Log workout completion mutation
  const logWorkoutMutation = useMutation({
    mutationFn: async (planId) => {
      const response = await api.post(`/workouts/log?planId=${planId}`);
      return response.data;
    },
    onSuccess: (data) => {
      processXpGain(data);
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      queryClient.invalidateQueries({ queryKey: ['workoutPlans'] });
    }
  });

  // Countdown timer logic
  useEffect(() => {
    let interval = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      // Play a short synth alert sound
      playRestAlertSound();
      toast.success("REST OVER: ENGAGE NEXT SET!", { icon: '⚔️' });
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  const startRestTimer = (seconds) => {
    setSelectedRest(seconds);
    setTimerSeconds(seconds);
    setTimerActive(true);
  };

  const playRestAlertSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioContext.currentTime); // A5 note
      osc.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.1, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start();
      osc.stop(audioContext.currentTime + 0.35);
    } catch (e) {
      // Audio fallback silent
    }
  };

  if (isLoading) {
    return (
      <GameLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-40 bg-white/5 rounded-2xl" />
          <div className="h-96 bg-white/5 rounded-2xl" />
        </div>
      </GameLayout>
    );
  }

  const activePlan = plans && plans.length > 0 ? plans[plans.length - 1] : null;

  return (
    <GameLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Workout Plan & Exercises */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Workout Header Info */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-black tracking-wider text-white">WORKOUT HUB</h1>
              <p className="text-sm text-hunter-light mt-1">Execute training schemas to increase Strength and unlock Level caps.</p>
            </div>
            
            <button
              onClick={() => generatePlanMutation.mutate()}
              disabled={generatePlanMutation.isPending}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/8 text-white font-display font-bold text-xs rounded-xl hover:bg-white/10 active:scale-95 transition-all shrink-0"
            >
              <RefreshCw size={14} className={generatePlanMutation.isPending ? 'animate-spin' : ''} />
              RE-GENERATE BLUEPRINT
            </button>
          </div>

          {activePlan ? (
            <GlassCard className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 gap-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded bg-hunter-primary/10 border border-hunter-primary/30 text-[10px] font-display text-hunter-primary font-bold tracking-widest uppercase">
                    ACTIVE PROTOCOL
                  </span>
                  <h2 className="font-display text-2xl font-black text-white mt-1.5 uppercase">
                    {activePlan.name}
                  </h2>
                  <p className="text-xs text-hunter-light mt-0.5">{activePlan.description}</p>
                </div>

                <div className="flex gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-hunter-light uppercase">EST DURATION</span>
                    <p className="font-display font-bold text-white text-md">{activePlan.estimatedDuration} MINS</p>
                  </div>
                  <div className="text-right border-l border-white/5 pl-4">
                    <span className="text-[10px] text-hunter-light uppercase">REWARD POOL</span>
                    <p className="font-display font-bold text-hunter-primary text-md">+{activePlan.xpReward} XP</p>
                  </div>
                </div>
              </div>

              {/* Exercises List */}
              <div className="space-y-4">
                {activePlan.exercises.map((e, index) => (
                  <div 
                    key={e.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-hunter-primary/20 hover:bg-hunter-primary/[0.02] transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center font-display font-black text-sm text-hunter-primary">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white">{e.name}</h4>
                        <div className="flex gap-3 text-xs text-hunter-light mt-1">
                          <span className="font-display font-semibold">{e.sets} SETS</span>
                          <span>•</span>
                          <span className="font-display font-semibold">{e.reps} REPS</span>
                          {e.restSeconds && (
                            <>
                              <span>•</span>
                              <span className="font-display font-semibold text-hunter-primary">{e.restSeconds}S REST</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {e.restSeconds && (
                      <button
                        onClick={() => startRestTimer(e.restSeconds)}
                        className="p-2.5 rounded-xl bg-black/40 border border-white/5 hover:border-hunter-primary/30 text-hunter-light hover:text-hunter-primary transition-all cursor-pointer"
                        title="Start exercise rest countdown"
                      >
                        <Timer size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Complete workout button */}
              <button
                onClick={() => logWorkoutMutation.mutate(activePlan.id)}
                disabled={logWorkoutMutation.isPending}
                className="w-full mt-4 py-4 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-white font-display font-bold tracking-widest text-sm rounded-2xl shadow-glow-blue hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {logWorkoutMutation.isPending ? (
                  <span>RECORDING TRAINING SESSION...</span>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" />
                    <span>TRANSMIT WORKOUT LOG SUCCESS</span>
                  </>
                )}
              </button>
            </GlassCard>
          ) : (
            <GlassCard className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <Dumbbell size={48} className="text-hunter-light animate-bounce" />
              <div>
                <h3 className="font-display text-xl font-bold text-white">No Active Blueprint Detected</h3>
                <p className="text-xs text-hunter-light mt-1">Initialize onboarding to start generating personalized RPG schedules.</p>
              </div>
              <button
                onClick={() => generatePlanMutation.mutate()}
                className="px-6 py-2.5 bg-hunter-primary text-black font-display font-bold rounded-xl shadow-glow-blue hover:brightness-110 transition-all"
              >
                GENERATE BLUEPRINT
              </button>
            </GlassCard>
          )}

        </div>

        {/* Right Column: Rest Timer widget */}
        <div>
          <GlassCard className="space-y-6 flex flex-col items-center justify-center py-8 text-center relative overflow-hidden border border-hunter-primary/10">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-hunter-primary/5 blur-2xl rounded-full" />
            
            <div className="flex items-center gap-2 text-hunter-primary">
              <Timer size={20} />
              <h3 className="font-display text-md font-bold tracking-widest">CHRONO REST MODULE</h3>
            </div>

            {/* Huge timer display */}
            <div className="relative w-40 h-40 rounded-full border-4 border-white/5 flex flex-col items-center justify-center bg-black/40">
              {timerActive && (
                <div 
                  className="absolute inset-0 rounded-full border-4 border-hunter-primary border-t-transparent animate-spin" 
                  style={{ animationDuration: '3s' }}
                />
              )}
              <span className="font-display text-4xl font-black text-white glow-text-blue">
                {timerSeconds}s
              </span>
              <span className="text-[10px] text-hunter-light uppercase tracking-wider mt-1">
                RECOVERY TIMER
              </span>
            </div>

            <div className="flex gap-2 w-full">
              <button
                onClick={() => setTimerActive((prev) => !prev)}
                className={`flex-1 py-2.5 rounded-xl font-display font-bold text-xs transition-all ${
                  timerActive 
                    ? 'bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30' 
                    : 'bg-hunter-primary text-black hover:brightness-110 shadow-glow-blue'
                }`}
              >
                {timerActive ? 'PAUSE CYCLE' : 'START REST'}
              </button>
              <button
                onClick={() => { setTimerActive(false); setTimerSeconds(selectedRest); }}
                className="px-4 py-2.5 bg-white/5 border border-white/5 text-white font-display font-bold text-xs rounded-xl hover:bg-white/10"
              >
                RESET
              </button>
            </div>

            {/* Quick selectors */}
            <div className="grid grid-cols-3 gap-2 w-full pt-4 border-t border-white/5">
              {[45, 60, 90].map((s) => (
                <button
                  key={s}
                  onClick={() => { setTimerSeconds(s); setTimerActive(false); setSelectedRest(s); }}
                  className={`py-1.5 rounded-lg border text-xs font-display font-bold ${
                    selectedRest === s 
                      ? 'border-hunter-primary bg-hunter-primary/10 text-white' 
                      : 'border-white/5 text-hunter-light hover:text-white'
                  }`}
                >
                  {s}s
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

      </div>
    </GameLayout>
  );
};

export default WorkoutHub;
