import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', glow = false }) => {
  return (
    <div 
      className={`
        glass-panel rounded-lg p-4 relative overflow-hidden transition-all duration-300
        ${glow ? 'system-glow border-blue-400/50' : 'border-blue-500/20 hover:border-blue-400/40'}
        ${className}
      `}
    >
      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-blue-400 opacity-50" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-blue-400 opacity-50" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-blue-400 opacity-50" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-blue-400 opacity-50" />
      
      {children}
    </div>
  );
};
