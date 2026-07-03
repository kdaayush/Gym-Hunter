import React from 'react';
import { useGame } from '../context/GameContext';
import { ShieldCheck, Trophy, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LevelUpModal = () => {
  const { showLevelUp, levelUpData, closeLevelUp } = useGame();

  return (
    <AnimatePresence>
      {showLevelUp && levelUpData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#07090E]"
            onClick={closeLevelUp}
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="w-full max-w-md glass-panel border border-hunter-primary/30 p-8 rounded-3xl relative overflow-hidden text-center z-10 shadow-[0_0_50px_rgba(0,212,255,0.25)]"
          >
            {/* Ambient glows inside modal */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-hunter-primary/20 blur-3xl rounded-full" />
            <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-48 h-48 bg-hunter-secondary/20 blur-3xl rounded-full" />

            {/* Sparkle Icons */}
            <div className="flex justify-center mb-6 relative">
              <div className="w-20 h-20 rounded-full bg-hunter-primary/10 border border-hunter-primary/30 flex items-center justify-center animate-bounce">
                <Trophy size={40} className="text-hunter-primary glow-text-blue" />
              </div>
              <Sparkles className="absolute -top-2 -right-2 text-hunter-secondary animate-pulse" size={24} />
              <Sparkles className="absolute -bottom-2 -left-2 text-hunter-primary animate-ping" size={16} />
            </div>

            {/* Typography */}
            <h2 className="font-display text-4xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-hunter-primary to-hunter-secondary mb-2 animate-pulse">
              LEVEL UP!
            </h2>
            <p className="text-hunter-light text-sm tracking-wide mb-6">
              YOU HAVE ASCENDED TO A NEW TIER OF PHYSICAL PERFORMANCE
            </p>

            {/* Level badge displays */}
            <div className="flex justify-center items-center gap-6 mb-8 bg-white/5 border border-white/5 py-4 px-6 rounded-2xl">
              <div className="text-left">
                <span className="text-xs text-hunter-light uppercase">Old State</span>
                <p className="text-xl font-bold font-display text-slate-400">Level {levelUpData.level - 1}</p>
              </div>
              <div className="w-8 h-px bg-white/20" />
              <div className="text-right">
                <span className="text-xs text-hunter-primary uppercase">New State</span>
                <p className="text-3xl font-extrabold font-display text-hunter-primary glow-text-blue">
                  Level {levelUpData.level}
                </p>
              </div>
            </div>

            {/* Progression details info */}
            <div className="space-y-3 text-left bg-black/30 p-4 rounded-xl border border-white/5 mb-6 text-sm">
              <div className="flex justify-between items-center text-hunter-light">
                <span>Hunter Attribute Stats:</span>
                <span className="text-hunter-success font-semibold font-display">+1 To All Base Attributes</span>
              </div>
              <div className="flex justify-between items-center text-hunter-light">
                <span>XP Pool Allocation:</span>
                <span>Reset to zero</span>
              </div>
              {levelUpData.rankedUp && (
                <div className="flex justify-between items-center text-hunter-accent font-semibold font-display">
                  <span>Rank Promoted:</span>
                  <span className="glow-text-pink">{levelUpData.newRank}</span>
                </div>
              )}
            </div>

            {/* Action CTA */}
            <button
              onClick={closeLevelUp}
              className="w-full py-3 bg-gradient-to-r from-hunter-primary to-hunter-secondary text-white font-display font-bold tracking-wider rounded-xl shadow-glow-blue hover:brightness-110 active:scale-95 transition-all duration-200"
            >
              CONFIRM ASCENSION
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LevelUpModal;
