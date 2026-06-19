
import React, { useState, useEffect } from 'react';
import { Flame, Timer } from 'lucide-react';

interface ComboHUDProps {
  streak: number;
  lastTaskTime: number;
  isDailyComboUsed: boolean;
  currentHour: number;
}

export const ComboHUD: React.FC<ComboHUDProps> = ({ streak, lastTaskTime, isDailyComboUsed, currentHour }) => {
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    // Only run timer if combo is active and valid
    if (streak > 0 && !isDailyComboUsed) {
      setCurrentTime(Date.now()); // Sync immediately
      interval = setInterval(() => {
        setCurrentTime(Date.now());
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [streak, isDailyComboUsed]);

  // RULE: Combo HUD only activates after 1 PM (13:00)
  if (currentHour < 13) return null;

  if (!streak || streak < 5) return null;

  let multiplier = 1;
  let bgClass = '';
  let text = "COMBO ACTIVO";
  let flameColor = "text-white";

  if (streak >= 15) {
     multiplier = 3;
     bgClass = 'bg-gradient-to-r from-red-600 via-orange-500 to-red-600 bg-[length:200%_200%] animate-fire shadow-[0_0_50px_rgba(220,38,38,0.8)] border-none';
     text = "¡DESTRUCTOR!";
     flameColor = "text-yellow-200 animate-pulse";
  } else {
     multiplier = 2;
     bgClass = 'bg-slate-900 border-yellow-500 border-2 shadow-[0_0_20px_rgba(234,179,8,0.4)]';
     text = "COMBO X2";
     flameColor = "text-yellow-400";
  }

  // Calculate Time Left (10 mins = 600000ms window)
  const diff = 600000 - (currentTime - lastTaskTime); 
  const mins = Math.max(0, Math.floor(diff / 60000));
  const secs = Math.max(0, Math.floor((diff % 60000) / 1000));
  const timeString = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  return (
     <div className={`fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-full flex items-center gap-4 transition-all duration-300 ${bgClass} animate-dopamine-pop select-none`}>
        <div className={`p-2 bg-white/20 rounded-full ${streak >= 15 ? 'animate-pulse' : ''}`}>
           <Flame className={`w-6 h-6 ${flameColor}`} fill="currentColor" />
        </div>
        <div>
           <div className="text-[10px] text-white/80 font-black uppercase tracking-widest leading-none mb-1">Cadena Táctica</div>
           <div className="text-xl font-black text-white italic tracking-tighter leading-none">x{multiplier} {text}</div>
        </div>
        <div className="flex flex-col items-end">
           <div className="text-4xl font-black text-white/30 font-mono leading-none">{streak}</div>
           <div className="text-[10px] font-mono font-bold text-white/60 flex items-center gap-1 mt-1">
              <Timer className="w-3 h-3" /> {timeString}
           </div>
        </div>
     </div>
  );
};
