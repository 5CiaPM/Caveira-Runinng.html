
import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit: string;
  highlight?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, unit, highlight }) => {
  return (
    <div className={`bg-zinc-900/80 border border-zinc-800 p-4 rounded-xl flex flex-col items-center justify-center backdrop-blur-sm transition-all ${highlight ? 'border-[#39FF14]/30 shadow-[0_0_10px_rgba(57,255,20,0.1)]' : ''}`}>
      <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className={`text-2xl font-orbitron font-bold ${highlight ? 'text-[#39FF14]' : 'text-white'}`}>
          {value}
        </span>
        <span className="text-xs text-zinc-400 font-medium">{unit}</span>
      </div>
    </div>
  );
};

export default MetricCard;
