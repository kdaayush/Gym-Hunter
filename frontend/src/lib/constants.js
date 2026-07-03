export const RANKS = {
  E_RANK: {
    name: 'E Rank Hunter',
    color: '#94a3b8', // slate
    bgColor: 'rgba(148, 163, 184, 0.1)',
    glow: '0 0 10px rgba(148, 163, 184, 0.3)',
    description: 'Novice hunter starting the basic physical calibration.'
  },
  D_RANK: {
    name: 'D Rank Hunter',
    color: '#10b981', // emerald green
    bgColor: 'rgba(16, 185, 129, 0.1)',
    glow: '0 0 10px rgba(16, 185, 129, 0.3)',
    description: 'Familiar with exercise basics, showing consistent recovery adaptation.'
  },
  C_RANK: {
    name: 'C Rank Hunter',
    color: '#00d4ff', // cyan blue
    bgColor: 'rgba(0, 212, 255, 0.1)',
    glow: '0 0 15px rgba(0, 212, 255, 0.4)',
    description: 'Intermediate hunter with athletic power output and strict routine compliance.'
  },
  B_RANK: {
    name: 'B Rank Hunter',
    color: '#3b82f6', // blue
    bgColor: 'rgba(59, 130, 246, 0.1)',
    glow: '0 0 15px rgba(59, 130, 246, 0.4)',
    description: 'Advanced capacity. Muscle groups display structural adaptation.'
  },
  A_RANK: {
    name: 'A Rank Hunter',
    color: '#a855f7', // purple
    bgColor: 'rgba(168, 85, 247, 0.1)',
    glow: '0 0 20px rgba(168, 85, 247, 0.5)',
    description: 'Expert tier. Capable of lifting heavy payloads, high stamina density.'
  },
  S_RANK: {
    name: 'S Rank Hunter',
    color: '#ff007f', // pink/magenta neon
    bgColor: 'rgba(255, 0, 127, 0.15)',
    glow: '0 0 25px rgba(255, 0, 127, 0.7)',
    description: 'Supreme human status. Near-perfect physique stage and athletic dominance.'
  }
};

export const EVOLUTION_STAGES = {
  BEGINNER: { stage: 'Stage I: Awakened', requirement: 'Base entry body parameters' },
  AVERAGE: { stage: 'Stage II: Recruit', requirement: 'Average physical metrics & > 20 average stats' },
  ATHLETIC: { stage: 'Stage III: Commando', requirement: 'Sub-18% Body Fat & > 40 average stats' },
  MUSCULAR: { stage: 'Stage IV: Warlord', requirement: 'Sub-14% Body Fat & > 60 average stats' },
  ELITE: { stage: 'Stage V: Sovereign', requirement: 'Sub-10% Body Fat & > 80 average stats' }
};
