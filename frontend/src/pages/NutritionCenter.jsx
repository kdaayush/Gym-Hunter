import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Apple, PlusCircle, Check, Loader2, Sparkles, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const NutritionCenter = () => {
  const queryClient = useQueryClient();
  const { processXpGain } = useGame();

  // Logging Form states
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState(450);
  const [protein, setProtein] = useState(30);
  const [carbs, setCarbs] = useState(40);
  const [fat, setFat] = useState(12);
  const [showLogModal, setShowLogModal] = useState(false);

  // Fetch plan
  const { data: plan, isLoading: planLoading } = useQuery({
    queryKey: ['nutritionPlan'],
    queryFn: async () => {
      const response = await api.get('/nutrition/plan');
      return response.data;
    },
    refetchOnWindowFocus: false,
  });

  // Fetch meals today
  const { data: meals, isLoading: mealsLoading } = useQuery({
    queryKey: ['mealsToday'],
    queryFn: async () => {
      const response = await api.get('/nutrition/meals');
      return response.data;
    },
  });

  // Log meal mutation
  const logMealMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.post('/nutrition/meal', payload);
      return response.data;
    },
    onSuccess: (data) => {
      processXpGain(data);
      setShowLogModal(false);
      setMealName('');
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      queryClient.invalidateQueries({ queryKey: ['mealsToday'] });
    }
  });

  if (planLoading || mealsLoading) {
    return (
      <GameLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-44 bg-white/5 rounded-2xl" />
          <div className="h-96 bg-white/5 rounded-2xl" />
        </div>
      </GameLayout>
    );
  }

  // Calculate daily totals
  const totalCalories = meals ? meals.reduce((sum, m) => sum + m.calories, 0) : 0;
  const totalProtein = meals ? meals.reduce((sum, m) => sum + m.protein, 0) : 0;
  const totalCarbs = meals ? meals.reduce((sum, m) => sum + m.carbs, 0) : 0;
  const totalFat = meals ? meals.reduce((sum, m) => sum + m.fat, 0) : 0;

  const targetCal = plan ? plan.dailyCalories : 2000;
  const targetProt = plan ? plan.proteinGrams : 150;
  const targetCarb = plan ? plan.carbsGrams : 200;
  const targetFat = plan ? plan.fatGrams : 65;

  const calPercent = Math.min(100, (totalCalories / targetCal) * 100);
  const protPercent = Math.min(100, (totalProtein / targetProt) * 100);
  const carbPercent = Math.min(100, (totalCarbs / targetCarb) * 100);
  const fatPercent = Math.min(100, (totalFat / targetFat) * 100);

  // Suggestions parse helper
  let suggestions = {};
  if (plan && plan.mealSuggestions) {
    try {
      suggestions = JSON.parse(plan.mealSuggestions);
    } catch (e) {
      // Suggestion parse error
    }
  }

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!mealName) return toast.error("Please assign a meal name.");
    logMealMutation.mutate({
      mealName,
      calories: parseInt(calories),
      protein: parseInt(protein),
      carbs: parseInt(carbs),
      fat: parseInt(fat)
    });
  };

  return (
    <GameLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-black tracking-wider text-white">NUTRITION CENTER</h1>
            <p className="text-sm text-hunter-light mt-1">Synchronize caloric logs to fuel Recovery, strength gains, and consistency streaks.</p>
          </div>
          
          <button
            onClick={() => setShowLogModal(true)}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-white font-display font-bold text-xs rounded-xl shadow-glow-blue hover:brightness-110 active:scale-95 transition-all shrink-0"
          >
            <PlusCircle size={16} />
            LOG DIETARY MEAL
          </button>
        </div>

        {/* Plan stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Main Calorie Ring Card */}
          <GlassCard className="md:col-span-2 flex flex-col justify-between p-6">
            <div>
              <span className="text-[10px] text-hunter-light uppercase">DAILY TDEE TARGET</span>
              <h3 className="font-display text-4xl font-extrabold text-white mt-1">
                {totalCalories} <span className="text-sm font-normal text-hunter-light">/ {targetCal} kcal</span>
              </h3>
            </div>

            <div className="space-y-2 mt-6">
              <div className="flex justify-between text-xs text-hunter-light font-display font-semibold">
                <span>DAILY ENERGY QUOTA</span>
                <span>{calPercent.toFixed(0)}% REACHED</span>
              </div>
              <div className="h-3.5 bg-black/40 border border-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-hunter-primary to-hunter-secondary transition-all duration-500" 
                  style={{ width: `${calPercent}%` }}
                />
              </div>
            </div>
          </GlassCard>

          {/* Macro Progress Bars */}
          <GlassCard className="md:col-span-2 space-y-4">
            <h4 className="font-display text-xs font-bold text-hunter-light uppercase tracking-wider">MACRONUTRIENT BALANCE</h4>
            <div className="space-y-3.5">
              {[
                { name: 'Protein (PRO)', val: totalProtein, target: targetProt, pct: protPercent, col: 'bg-emerald-500' },
                { name: 'Carbohydrates (CHO)', val: totalCarbs, target: targetCarb, pct: carbPercent, col: 'bg-cyan-500' },
                { name: 'Lipids (FAT)', val: totalFat, target: targetFat, pct: fatPercent, col: 'bg-purple-500' },
              ].map((m) => (
                <div key={m.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-display font-semibold">
                    <span className="text-hunter-light">{m.name}</span>
                    <span className="text-white">{m.val}g / {m.target}g</span>
                  </div>
                  <div className="h-2 bg-black/40 border border-white/5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${m.col}`} 
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Lower section splits */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Daily logs list */}
          <GlassCard className="lg:col-span-2 space-y-5">
            <h3 className="font-display text-lg font-bold tracking-wider text-white border-b border-white/5 pb-3">
              MEALS CONSUMED TODAY
            </h3>

            <div className="space-y-3">
              {meals && meals.length > 0 ? (
                meals.map((m) => (
                  <div 
                    key={m.id}
                    className="flex justify-between items-center p-4 rounded-xl bg-white/5 border border-white/5"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-white">{m.mealName}</h4>
                      <p className="text-[10px] text-hunter-light mt-1 uppercase font-display">
                        P: {m.protein}g • C: {m.carbs}g • F: {m.fat}g
                      </p>
                    </div>
                    <span className="font-display font-bold text-hunter-primary text-sm">
                      {m.calories} kcal
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-hunter-light text-center py-8">No meal entries logged today.</p>
              )}
            </div>
          </GlassCard>

          {/* Suggestions block */}
          <GlassCard className="space-y-4">
            <h3 className="font-display text-lg font-bold tracking-wider text-white border-b border-white/5 pb-3">
              MEAL SUGGESTIONS
            </h3>
            
            <div className="space-y-4 text-xs">
              {suggestions.breakfast && (
                <div className="space-y-1">
                  <span className="font-display font-bold text-hunter-primary uppercase">Breakfast</span>
                  <p className="text-hunter-light leading-relaxed">{suggestions.breakfast}</p>
                </div>
              )}
              {suggestions.lunch && (
                <div className="space-y-1 border-t border-white/5 pt-3">
                  <span className="font-display font-bold text-hunter-secondary uppercase">Lunch</span>
                  <p className="text-hunter-light leading-relaxed">{suggestions.lunch}</p>
                </div>
              )}
              {suggestions.dinner && (
                <div className="space-y-1 border-t border-white/5 pt-3">
                  <span className="font-display font-bold text-hunter-accent uppercase">Dinner</span>
                  <p className="text-hunter-light leading-relaxed">{suggestions.dinner}</p>
                </div>
              )}
            </div>
          </GlassCard>

        </div>
      </div>

      {/* Log Meal Overlay Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#07090E]/80 backdrop-blur-sm" onClick={() => setShowLogModal(false)} />
          
          <GlassCard className="w-full max-w-md border border-hunter-primary/20 p-6 z-10 relative">
            <h3 className="font-display text-xl font-bold tracking-wider text-white mb-4">LOG MEAL INTAKE</h3>
            
            <form onSubmit={handleLogSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-hunter-light uppercase">Meal Label</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scrambled eggs & Toast"
                  className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Calories (kcal)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Protein (g)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Carbs (g)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Fat (g)</label>
                  <input
                    type="number"
                    required
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={fat}
                    onChange={(e) => setFat(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 py-2.5 bg-white/5 text-white font-display font-bold text-xs rounded-xl hover:bg-white/10"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={logMealMutation.isPending}
                  className="flex-1 py-2.5 bg-hunter-primary text-black font-display font-bold text-xs rounded-xl hover:brightness-110 shadow-glow-blue flex items-center justify-center gap-1.5"
                >
                  {logMealMutation.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>LOG MEAL</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </GameLayout>
  );
};

export default NutritionCenter;
