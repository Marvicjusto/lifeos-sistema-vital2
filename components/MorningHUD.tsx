
import React from 'react';
import { Sun, Sparkles, ArrowUp, Zap } from 'lucide-react';

interface MorningHUDProps {
  hour: number;
}

export const MorningHUD: React.FC<MorningHUDProps> = ({ hour }) => {
  // Only active between 5 AM and 11 AM
  if (hour < 5 || hour >= 11) return null;

  // --- DYNAMIC CONFIGURATION BASED ON HOUR ---
  const getPhaseConfig = () => {
    // FASE 1: AMANECER (05:00 - 06:59) -> Purple to Orange (Sunrise)
    if (hour < 7) {
      return {
        gradient: 'from-purple-600 via-fuchsia-500 to-orange-400', // Purple fading into Orange
        borderColor: 'border-purple-200/50',
        shadow: 'shadow-[0_10px_40px_rgba(168,85,247,0.4)]',
        iconColor: 'text-orange-100',
        label: 'HORA DORADA',
        multiplier: '2.0',
        textColor: 'text-white',
        accentColor: 'bg-purple-900/30 text-white'
      };
    }
    // FASE 2: MAÑANA PLENA (07:00 - 09:59) -> Orange to Light Blue
    if (hour < 10) {
      return {
        gradient: 'from-orange-400 via-amber-300 to-sky-400', // Orange fading into Blue
        borderColor: 'border-orange-200/50',
        shadow: 'shadow-[0_10px_40px_rgba(14,165,233,0.4)]',
        iconColor: 'text-white',
        label: 'FLUJO ACTIVO',
        multiplier: '1.5',
        textColor: 'text-white',
        accentColor: 'bg-white/20 text-white'
      };
    }
    // FASE 3: CIERRE DE CICLO (10:00 - 10:59) -> Light Blue Sky (Clear Day)
    return {
      gradient: 'from-sky-400 to-cyan-400', // Pure Light Blue
      borderColor: 'border-sky-200/50',
      shadow: 'shadow-[0_10px_30px_rgba(56,189,248,0.4)]',
      iconColor: 'text-yellow-100',
      label: 'ÚLTIMA OPORTUNIDAD',
      multiplier: '1.0',
      textColor: 'text-white',
      accentColor: 'bg-white/20 text-white'
    };
  };

  const config = getPhaseConfig();

  return (
     <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-dopamine-pop pointer-events-none select-none">
        <div className={`flex items-center gap-4 bg-gradient-to-r ${config.gradient} text-white px-6 py-3 rounded-full ${config.shadow} border-2 ${config.borderColor} backdrop-blur-md transition-all duration-1000`}>
           
           {/* Icon Container - ALWAYS SUN */}
           <div className="p-2 bg-white/10 rounded-full border border-white/10 shadow-inner">
              <Sun className={`w-6 h-6 ${config.iconColor} animate-[spin_10s_linear_infinite]`} fill="currentColor" />
           </div>
           
           {/* Text Info */}
           <div>
              <div className={`text-[9px] font-black uppercase tracking-widest ${config.textColor} mb-0.5 flex items-center gap-1 opacity-90`}>
                 {config.label} <ArrowUp className="w-3 h-3" />
              </div>
              <div className="text-xl font-black italic tracking-tighter flex items-center gap-2 leading-none text-white drop-shadow-md">
                 BONO MATUTINO 
                 <span className={`px-2 py-0.5 rounded text-sm font-mono border border-white/10 ${config.accentColor}`}>
                    x{config.multiplier}
                 </span>
              </div>
           </div>

           {/* Decorator */}
           <div className="pl-4 border-l border-white/10">
              <Zap className={`w-5 h-5 ${hour < 7 ? 'text-orange-200' : 'text-white'} animate-pulse`} fill="currentColor" />
           </div>
        </div>
     </div>
  );
};
