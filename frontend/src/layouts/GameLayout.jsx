import React from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ParticleBackground from '../components/ParticleBackground';
import LevelUpModal from '../components/LevelUpModal';
import { Toaster } from 'react-hot-toast';

const GameLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-hunter-bg flex text-[#E2E8F0] relative overflow-hidden">
      {/* Background stars */}
      <ParticleBackground />

      {/* Nav drawer */}
      <Sidebar />

      {/* Main panel body */}
      <div className="flex-1 flex flex-col md:pl-72 min-h-screen z-10 relative">
        <Header />
        
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto pb-24">
          {children}
        </main>
      </div>

      {/* Global XP/Rank up celebration modals */}
      <LevelUpModal />

      {/* RPG UI Toast styling */}
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'glass-panel text-white',
          style: {
            background: 'rgba(18, 24, 38, 0.9)',
            borderColor: 'rgba(255, 255, 255, 0.08)',
            color: '#fff',
          }
        }}
      />
    </div>
  );
};

export default GameLayout;
