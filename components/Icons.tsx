
import React from 'react';

export const SkullIcon: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M9 10L9.01 10" />
    <path d="M15 10L15.01 10" />
    <path d="M12 2C7.03 2 3 6.03 3 11C3 13.56 4.07 15.86 5.8 17.5L5.8 20C5.8 21.1 6.7 22 7.8 22L16.2 22C17.3 22 18.2 21.1 18.2 20L18.2 17.5C19.93 15.86 21 13.56 21 11C21 6.03 16.97 22 12 2Z" />
    <path d="M8 18H16" />
    <path d="M10 22V18" />
    <path d="M14 22V18" />
    <path d="M12 14V16" />
    <circle cx="9" cy="10" r="1.5" stroke="none" fill="currentColor" />
    <circle cx="15" cy="10" r="1.5" stroke="none" fill="currentColor" />
  </svg>
);

export const Logo: React.FC = () => (
  <div className="flex items-center gap-2">
    <SkullIcon className="w-8 h-8 text-[#39FF14] skull-glow" />
    <span className="font-orbitron text-xl font-black tracking-tighter">
      CAVEIRA <span className="text-[#39FF14]">2.0</span>
    </span>
  </div>
);
