import React from 'react';
import ParticleBackground from '../components/ParticleBackground';
import { Toaster } from 'react-hot-toast';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-hunter-bg relative overflow-hidden text-white">
      {/* Background canvas */}
      <ParticleBackground />

      {/* Central panel frame */}
      <div className="w-full max-w-md z-10 relative">
        {children}
      </div>

      <Toaster position="top-right" />
    </div>
  );
};

export default AuthLayout;
