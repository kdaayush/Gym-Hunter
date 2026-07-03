import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { Activity, Droplet, Moon, Flame, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const RecoveryHub = () => {
  const queryClient = useQueryClient();
  const [sleep, setSleep] = useState(8.0);
  const [hydration, setHydration] = useState(2500);
  const [calories, setCalories] = useState(2000);
  const [volume, setVolume] = useState(100);
  const [restDay, setRestDay] = useState(false);

  const { data: rec, isLoading } = useQuery({
    queryKey: ['recoveryState'],
    queryFn: async () => {
      const response = await api.get('/recovery');
      return response.data;
    }
  });

  const logMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.post('/recovery/log', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recoveryState'] });
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      toast.success("Recovery data captured! Level calibration updated.");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    logMutation.mutate({
      sleepHours: parseFloat(sleep),
      hydrationMl: parseInt(hydration),
      caloriesConsumed: parseInt(calories),
      workoutVolume: parseInt(volume),
      restDay
    });
  };

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          COMPUTING RECOVERY COEFFICIENTS...
        </div>
      </GameLayout>
    );
  }

  const scoreColor = rec?.recoveryScore >= 70 ? 'text-hunter-success' : rec?.recoveryScore >= 40 ? 'text-hunter-warning' : 'text-red-500';

  return (
    <GameLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
            RECOVERY HUBS
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Log sleep, hydration, and training fatigue levels to calculate your daily readiness metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <GlassCard className="p-6 border border-hunter-primary/20 space-y-6">
              <h3 className="text-lg font-display font-bold text-white border-b border-white/5 pb-2">CALIBRATE RECOVERY</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs text-hunter-light font-display uppercase mb-1">SLEEP DURATION (HOURS)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={sleep}
                    onChange={(e) => setSleep(e.target.value)}
                    className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs text-hunter-light font-display uppercase mb-1">HYDRATION (ML)</label>
                  <input
                    type="number"
                    value={hydration}
                    onChange={(e) => setHydration(e.target.value)}
                    className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs text-hunter-light font-display uppercase mb-1">CALORIE INTAKE (KCAL)</label>
                  <input
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs text-hunter-light font-display uppercase mb-1">WORKOUT VOLUME (SETS * REPS)</label>
                  <input
                    type="number"
                    value={volume}
                    onChange={(e) => setVolume(e.target.value)}
                    className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={restDay}
                    onChange={(e) => setRestDay(e.target.checked)}
                    id="rest"
                    className="w-4 h-4 bg-[#121824]/80 border border-white/10 rounded text-hunter-primary focus:ring-0 focus:ring-offset-0"
                  />
                  <label htmlFor="rest" className="text-xs text-hunter-light font-display uppercase cursor-pointer">TODAY IS A REST DAY</label>
                </div>
                <button
                  type="submit"
                  disabled={logMutation.isPending}
                  className="md:col-span-2 py-2.5 bg-hunter-primary text-black font-display font-bold text-xs rounded-xl hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] transition-all"
                >
                  TRANSMIT METRICS
                </button>
              </form>
            </GlassCard>
          </div>

          <div className="space-y-6">
            <GlassCard className="p-6 border border-hunter-primary/20 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative flex items-center justify-center w-36 h-36">
                {/* SVG Circle Gauge */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="currentColor" 
                    strokeWidth="6" 
                    fill="none" 
                    className={scoreColor}
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * (rec?.recoveryScore || 100)) / 100}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-display font-black text-white">{rec?.recoveryScore}%</span>
                  <span className="text-[9px] text-hunter-light font-display uppercase">SCORE</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-display font-black text-white">{rec?.readinessState?.replace(/_/g, ' ')}</h3>
                <p className="text-xs text-hunter-light mt-1">
                  {rec?.readinessState === 'READY_TO_TRAIN' ? 'Optimal structural state. Push performance overload limits.' : 'Fatigue levels present. Perform dynamic warmups.'}
                </p>
              </div>
            </GlassCard>

            <GlassCard className="p-6 space-y-4">
              <h4 className="text-xs font-display font-bold text-white border-b border-white/5 pb-2">RECOVERY SNAPSHOTS</h4>
              <div className="space-y-3">
                {rec?.history?.map((h, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="text-hunter-light">{h.date}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{h.recoveryScore}%</span>
                      <span className={`w-2 h-2 rounded-full ${h.readinessState === 'READY_TO_TRAIN' ? 'bg-hunter-success' : h.readinessState === 'MODERATE_FATIGUE' ? 'bg-hunter-warning' : 'bg-red-500'}`} />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </GameLayout>
  );
};

export default RecoveryHub;
