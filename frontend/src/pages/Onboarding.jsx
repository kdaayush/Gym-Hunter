import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import AuthLayout from '../layouts/AuthLayout';
import GlassCard from '../components/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, ArrowLeft, Heart, Dumbbell, Target } from 'lucide-react';
import toast from 'react-hot-toast';

const Onboarding = () => {
  const { setHasProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form states
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('male');
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(70);
  const [bodyFatPercentage, setBodyFatPercentage] = useState(18);
  const [fitnessExperience, setFitnessExperience] = useState('beginner');
  const [availableEquipment, setAvailableEquipment] = useState('gym');
  const [fitnessGoal, setFitnessGoal] = useState('build_muscle');

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleComplete = async () => {
    setLoading(true);
    try {
      const payload = {
        age: parseInt(age),
        gender,
        height: parseFloat(height),
        weight: parseFloat(weight),
        bodyFatPercentage: parseFloat(bodyFatPercentage),
        fitnessExperience,
        availableEquipment,
        fitnessGoal
      };
      
      await api.post('/hunter/profile', payload);
      setHasProfile(true);
      toast.success("Awakening complete! Initial plans generated.");
      
      // Navigate to main dashboard
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save onboarding profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <GlassCard className="border-hunter-primary/20 shadow-[0_0_50px_rgba(0,212,255,0.25)] p-8 max-w-lg w-full">
        {/* Step progression counter */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-8 h-1.5 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-hunter-primary shadow-glow-blue' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
          <span className="font-display text-xs text-hunter-light">CALIBRATION STAGE {step}/3</span>
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Base Parameters */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="flex items-center gap-3">
                <Heart className="text-hunter-primary" size={24} />
                <h2 className="font-display text-2xl font-bold">Base Parameters</h2>
              </div>
              <p className="text-xs text-hunter-light">Configure biological metric anchors for stat scaling.</p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Age</label>
                  <input
                    type="number"
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Gender</label>
                  <select
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Height (cm)</label>
                  <input
                    type="number"
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Weight (kg)</label>
                  <input
                    type="number"
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-hunter-light uppercase">Body Fat %</label>
                  <input
                    type="number"
                    className="w-full bg-hunter-bg border border-hunter-border outline-none p-3 rounded-xl text-white text-sm focus:border-hunter-primary"
                    value={bodyFatPercentage}
                    onChange={(e) => setBodyFatPercentage(e.target.value)}
                  />
                </div>
              </div>

              <button
                onClick={nextStep}
                className="w-full mt-6 py-3 bg-hunter-primary text-black font-display font-bold rounded-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-glow-blue"
              >
                <span>PROCEED TO STAGE 2</span>
                <ArrowRight size={18} />
              </button>
            </motion.div>
          )}

          {/* Step 2: Experience & Equipment */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="flex items-center gap-3">
                <Dumbbell className="text-hunter-primary" size={24} />
                <h2 className="font-display text-2xl font-bold">Class & Equipment</h2>
              </div>
              <p className="text-xs text-hunter-light">Select starting physical calibration parameters.</p>

              <div className="space-y-3">
                <label className="text-xs text-hunter-light uppercase">Fitness Experience Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFitnessExperience(lvl)}
                      className={`p-3 rounded-xl border text-xs font-bold font-display uppercase transition-all ${
                        fitnessExperience === lvl 
                          ? 'border-hunter-primary bg-hunter-primary/10 text-white shadow-glow-blue' 
                          : 'border-hunter-border text-hunter-light hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs text-hunter-light uppercase">Equipment Blueprint Access</label>
                <div className="grid grid-cols-3 gap-2">
                  {['minimal', 'home', 'gym'].map((eq) => (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => setAvailableEquipment(eq)}
                      className={`p-3 rounded-xl border text-xs font-bold font-display uppercase transition-all ${
                        availableEquipment === eq 
                          ? 'border-hunter-primary bg-hunter-primary/10 text-white shadow-glow-blue' 
                          : 'border-hunter-border text-hunter-light hover:text-white'
                      }`}
                    >
                      {eq}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <button
                  onClick={prevStep}
                  className="py-3 bg-white/5 border border-white/5 text-white font-display font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
                >
                  <ArrowLeft size={18} />
                  <span>BACK</span>
                </button>
                <button
                  onClick={nextStep}
                  className="py-3 bg-hunter-primary text-black font-display font-bold rounded-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-glow-blue"
                >
                  <span>STAGE 3</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Objective */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="flex items-center gap-3">
                <Target className="text-hunter-primary" size={24} />
                <h2 className="font-display text-2xl font-bold">Campaign Core Goal</h2>
              </div>
              <p className="text-xs text-hunter-light">Select ultimate physique path blueprint.</p>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'build_muscle', name: 'Build Muscle', desc: 'Synthesize muscle mass' },
                  { id: 'lose_fat', name: 'Burn Fat', desc: 'Accelerated thermal fat oxidation' },
                  { id: 'recomp', name: 'Body Recomp', desc: 'Simultaneous fat loss & muscle gain' },
                  { id: 'maintain', name: 'Maintain', desc: 'Optimize stamina maintenance' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setFitnessGoal(g.id)}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                      fitnessGoal === g.id 
                        ? 'border-hunter-primary bg-hunter-primary/10 text-white shadow-glow-blue' 
                        : 'border-hunter-border text-hunter-light hover:text-white hover:border-white/20'
                    }`}
                  >
                    <span className="font-display font-bold text-sm">{g.name}</span>
                    <span className="text-[10px] text-hunter-light leading-tight">{g.desc}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <button
                  onClick={prevStep}
                  className="py-3 bg-white/5 border border-white/5 text-white font-display font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
                >
                  <ArrowLeft size={18} />
                  <span>BACK</span>
                </button>
                <button
                  onClick={handleComplete}
                  disabled={loading}
                  className="py-3 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-white font-display font-bold rounded-xl flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-glow-blue"
                >
                  {loading ? 'CALIBRATING...' : 'AWAKEN CORE'}
                  <Sparkles size={18} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </AuthLayout>
  );
};

export default Onboarding;
