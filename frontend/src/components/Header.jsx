import React from 'react';
import { useHunter } from '../hooks/useHunter';
import { RANKS } from '../lib/constants';
import { Flame, Star, Trophy, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
  const { data: profile, isLoading } = useHunter();

  if (isLoading || !profile) {
    return (
      <header className="h-20 bg-hunter-bg/40 backdrop-blur-md border-b border-hunter-border flex items-center justify-between px-8 sticky top-0 z-10">
        <div className="w-48 h-6 bg-white/5 animate-pulse rounded-lg" />
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-white/5 animate-pulse rounded-full" />
          <div className="w-24 h-10 bg-white/5 animate-pulse rounded-lg" />
        </div>
      </header>
    );
  }

  const rankInfo = RANKS[profile.rank] || RANKS.E_RANK;
  const xpPercent = Math.min(100, (profile.currentXp / profile.xpForNextLevel) * 100);

  return (
    <header className="h-20 bg-hunter-bg/40 backdrop-blur-md border-b border-hunter-border flex items-center justify-between px-8 sticky top-0 z-10">
      {/* Level & XP progression indicator */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 flex-1 max-w-xl">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-hunter-primary/20 border border-hunter-primary flex items-center justify-center font-display text-white font-bold text-sm shadow-glow-blue">
            Lvl {profile.level}
          </div>
          <span className="font-display text-xs text-hunter-light">XP Progression</span>
        </div>
        
        {/* Progress bar container */}
        <div className="relative w-full h-3 bg-hunter-dark/60 rounded-full border border-white/5 overflow-hidden">
          <div 
            className="xp-progress-bar h-full bg-gradient-to-r from-hunter-primary to-hunter-secondary rounded-full transition-all duration-500 ease-out"
            style={{ width: `${xpPercent}%` }}
          />
        </div>
        <span className="font-display text-xs shrink-0 text-hunter-light">
          {profile.currentXp} / {profile.xpForNextLevel} XP
        </span>
      </div>

      {/* Rank and Streaks counters */}
      <div className="flex items-center gap-6 ml-6">
        {/* Streak counter */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.15)] animate-pulse">
          <Flame size={16} fill="currentColor" />
          <span className="font-display font-bold text-sm">{profile.currentStreak}D STREAK</span>
        </div>

        {/* Floating rank badge link */}
        <Link 
          to="/evolution"
          className="flex items-center gap-2.5 px-4 py-1.5 rounded-xl border transition-all duration-300 hover:scale-105"
          style={{ 
            borderColor: `${rankInfo.color}33`, 
            background: `${rankInfo.color}11`,
            boxShadow: rankInfo.glow
          }}
        >
          <Award size={18} style={{ color: rankInfo.color }} />
          <span className="font-display font-bold text-sm tracking-widest text-white uppercase">
            {profile.rankDisplayName}
          </span>
        </Link>
      </div>
    </header>
  );
};

export default Header;
