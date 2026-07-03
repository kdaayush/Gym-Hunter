import React, { createContext, useContext, useState } from 'react';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const [levelUpData, setLevelUpData] = useState(null);
  const [showLevelUp, setShowLevelUp] = useState(false);

  const processXpGain = (data) => {
    if (!data) return;

    // Toast reward notification
    if (data.xpGained) {
      toast.success(`+${data.xpGained} XP Earned!`, {
        icon: '⚡',
        style: {
          background: '#121824',
          color: '#00d4ff',
          border: '1px solid rgba(0, 212, 255, 0.2)',
          boxShadow: '0 0 10px rgba(0, 212, 255, 0.15)',
        },
      });
    }

    // Trigger Rank Up Notification
    if (data.rankedUp) {
      toast.success(`RANK PROMOTED: ${data.newRank}!`, {
        icon: '🏆',
        duration: 5000,
        style: {
          background: '#121824',
          color: '#ff007f',
          border: '1px solid rgba(255, 0, 127, 0.3)',
          boxShadow: '0 0 20px rgba(255, 0, 127, 0.3)',
        },
      });
      triggerEpicConfetti();
    }

    // Trigger Level Up Celebration Modal
    if (data.leveledUp) {
      setLevelUpData(data);
      setShowLevelUp(true);
      triggerConfetti();
    }

    // Achievement unlock notification
    if (data.achievementUnlocked) {
      toast.success(`ACHIEVEMENT UNLOCKED: ${data.achievementUnlocked}!`, {
        icon: '🎖️',
        duration: 4000,
        style: {
          background: '#121824',
          color: '#a855f7',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          boxShadow: '0 0 15px rgba(168, 85, 247, 0.25)',
        },
      });
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#00d4ff', '#a855f7', '#ff007f']
    });
  };

  const triggerEpicConfetti = () => {
    const end = Date.now() + (3 * 1000);
    const colors = ['#ff007f', '#00d4ff'];

    (function frame() {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  const closeLevelUp = () => {
    setShowLevelUp(false);
    setLevelUpData(null);
  };

  return (
    <GameContext.Provider value={{ processXpGain, showLevelUp, levelUpData, closeLevelUp }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);
export default GameContext;
