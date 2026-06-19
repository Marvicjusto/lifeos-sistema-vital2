
import React from 'react';
import { Gauge, Zap, Trophy, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';

interface DailyGaugeProps {
  percentage: number; // 0 to 100
  isCompact?: boolean;
}

export const DailyGauge: React.FC<DailyGaugeProps> = ({ percentage, isCompact = false }) => {
  // RPM Meter style
  const segments = 24; 
  const activeSegments = Math.round((percentage / 100) * segments);

  // LOGIC TIERS
  // 0-59: Critical Failure (Red)
  // 60-89: Operational Performance (Blue)
  // 90-100: Elite State (Gold)
  
  const getStatus = (p: number) => {
    if (p >= 90) return { 
      label: 'ESTADO ÉLITE', 
      sub: 'Excelencia',
      color: 'text-yellow-500', 
      barColor: 'bg-yellow-500',
      shadow: 'shadow-[0_0_20px_rgba(234,179,8,0.5)]',
      icon: <Trophy className="w-6 h-6 text-yellow-500 animate-pulse" />,
      container: 'legendary-border shadow-[0_0_30px_rgba(250,204,21,0.4)] scale-[1.01]'
    };
    if (p >= 60) return { 
      label: 'OPERATIVO', 
      sub: 'Cumplimiento',
      color: 'text-blue-600', 
      barColor: 'bg-blue-500',
      shadow: 'shadow-[0_0_10px_rgba(59,130,246,0.6)]',
      icon: <ShieldCheck className="w-6 h-6 text-blue-500" />,
      container: 'glass-panel border-blue-200 bg-blue-50/30'
    };
    return { 
      label: 'FALLO CRÍTICO', 
      sub: 'Negligencia',
      color: 'text-red-600', 
      barColor: 'bg-red-500',
      shadow: 'shadow-none',
      icon: <AlertTriangle className="w-6 h-6 text-red-500 animate-pulse" />,
      container: 'glass-panel border-red-200 bg-red-50/50'
    };
  };

  const status = getStatus(percentage);

  const getSegmentColor = (index: number) => {
    const ratio = index / segments;
    // Visually represent the climb
    // < 60% zone is Reddish/Grey
    // 60-90% zone is Blueish
    // > 90% zone is Gold
    
    if (ratio >= 0.9) return 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]'; // Elite Zone
    if (ratio >= 0.6) return 'bg-blue-400'; // Operational Zone
    return 'bg-red-400'; // Critical Zone
  };

  // --- COMPACT MODE ---
  if (isCompact) {
     return (
       <div className={`h-full w-full rounded-2xl flex flex-col justify-center items-center p-4 transition-all duration-500 ${status.container}`}>
          <div className="legendary-content text-center">
             <div className="mb-2 flex justify-center">
               {status.icon}
             </div>
             <div className={`text-3xl font-black font-mono leading-none ${status.color}`}>
               {percentage}%
             </div>
             <div className={`text-[9px] font-bold uppercase tracking-widest mt-1 ${status.color}`}>{status.label}</div>
          </div>
       </div>
     );
  }

  // --- FULL MODE ---
  return (
    <div className={`h-full p-5 rounded-xl flex flex-col justify-between relative overflow-hidden transition-all duration-500 ${status.container}`}>
      <div className="legendary-content flex flex-col justify-between h-full">
          <div className="flex justify-between items-start z-10">
            <div className="flex flex-col">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-1 ${status.color}`}>
                  {status.icon}
                  {status.label}
                </span>
                <span className="text-xs text-slate-500 font-mono mt-1 font-medium">
                  {status.sub}
                </span>
            </div>
            <div className="text-right">
                <span className={`text-3xl font-black font-mono leading-none ${status.color}`}>{percentage}%</span>
            </div>
          </div>
          
          <div className="flex items-end gap-[2px] h-16 mt-4 w-full justify-between">
            {Array.from({ length: segments }).map((_, i) => (
              <div 
                key={i}
                className={`flex-1 rounded-sm transition-all duration-300 ease-out origin-bottom
                  ${i < activeSegments ? getSegmentColor(i) : 'bg-slate-200/50'}
                `}
                style={{ 
                  height: i < activeSegments ? `${20 + (Math.sin(i) * 10) + (i * 2.5)}%` : '15%',
                  opacity: i < activeSegments ? 1 : 0.3
                }}
              ></div>
            ))}
          </div>

          <div className="flex justify-between text-[9px] font-mono text-slate-400 font-bold mt-2 uppercase">
            <span className="text-red-400">0% CRÍTICO</span>
            <span className="text-blue-400">60% OPERATIVO</span>
            <span className="text-yellow-500">90% ÉLITE</span>
          </div>
      </div>
    </div>
  );
};
