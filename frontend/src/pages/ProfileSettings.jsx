import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import GameLayout from '../layouts/GameLayout';
import GlassCard from '../components/GlassCard';
import { useHunter } from '../hooks/useHunter';
import { User, Shield, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const ProfileSettings = () => {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useHunter();

  const [age, setAge] = useState(25);
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(70);
  const [bodyFat, setBodyFat] = useState(15.0);
  const [fitnessGoal, setFitnessGoal] = useState('lose_fat');
  const [experience, setExperience] = useState('beginner');
  const [equipment, setEquipment] = useState('gym');

  React.useEffect(() => {
    if (profile) {
      setAge(profile.age || 25);
      setHeight(profile.height || 175);
      setWeight(profile.weight || 70);
      setBodyFat(profile.bodyFatPercentage || 15.0);
      setFitnessGoal(profile.fitnessGoal || 'lose_fat');
      setExperience(profile.fitnessExperience || 'beginner');
      setEquipment(profile.availableEquipment || 'gym');
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await api.put('/hunter/profile', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hunterProfile'] });
      toast.success("Hunter profile parameters synchronized successfully!");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate({
      age: parseInt(age),
      gender: profile?.gender || 'male',
      height: parseFloat(height),
      weight: parseFloat(weight),
      bodyFatPercentage: parseFloat(bodyFat),
      fitnessExperience: experience,
      availableEquipment: equipment,
      fitnessGoal
    });
  };

  if (isLoading) {
    return (
      <GameLayout>
        <div className="text-center font-display text-hunter-primary font-bold animate-pulse text-lg py-20">
          ACCESSING HUNTER SECURE BIO-DATA REGISTRY...
        </div>
      </GameLayout>
    );
  }

  return (
    <GameLayout>
      <div className="space-y-8 max-w-3xl mx-auto">
        <div>
          <h1 className="text-3xl font-display font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary">
            HUNTER REGISTRY SETTINGS
          </h1>
          <p className="text-sm text-hunter-light mt-1">
            Manage your physical stats, available gear, and tactical goals to re-calibrate workouts.
          </p>
        </div>

        <GlassCard className="p-6 border border-hunter-primary/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">AGE</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                />
              </div>
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">HEIGHT (CM)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                />
              </div>
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">WEIGHT (KG)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                />
              </div>
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">BODY FAT %</label>
                <input
                  type="number"
                  step="0.1"
                  value={bodyFat}
                  onChange={(e) => setBodyFat(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                />
              </div>
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">TACTICAL GOAL</label>
                <select
                  value={fitnessGoal}
                  onChange={(e) => setFitnessGoal(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                >
                  <option value="lose_fat">Fat Loss Focus</option>
                  <option value="build_muscle">Hypertrophy Forge</option>
                  <option value="maintain">Maintenance Mode</option>
                  <option value="recomp">Body Recomposition</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">EXPERIENCE STANDARD</label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                >
                  <option value="beginner">E-Rank Beginner</option>
                  <option value="intermediate">C-Rank Intermediate</option>
                  <option value="advanced">A-Rank Specialist</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-hunter-light font-display uppercase mb-1">AVAILABLE GEAR</label>
                <select
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  className="w-full bg-[#121824]/80 border border-white/10 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-hunter-primary"
                >
                  <option value="gym">Full Commercial Gym</option>
                  <option value="home">Home / Calisthenics Setup</option>
                  <option value="minimal">Minimal / Dumbbell Only</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="w-full py-2.5 bg-hunter-primary text-black font-display font-bold text-xs rounded-xl hover:shadow-[0_0_15px_rgba(0,212,255,0.4)] transition-all"
            >
              SAVE BIO-DATA
            </button>
          </form>
        </GlassCard>
      </div>
    </GameLayout>
  );
};

export default ProfileSettings;
