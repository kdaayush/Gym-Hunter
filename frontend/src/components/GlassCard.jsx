import React from 'react';

const GlassCard = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div
      className={`
        rounded-2xl 
        ${hoverEffect ? 'glass-panel-interactive' : 'glass-panel'} 
        p-6 
        shadow-2xl 
        backdrop-blur-md
        transition-all duration-300
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassCard;
