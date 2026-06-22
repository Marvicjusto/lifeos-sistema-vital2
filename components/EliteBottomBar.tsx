
import React from 'react';
import { Sun, Moon, Clock, Zap, StickyNote, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TacticalBottomBarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  todayCount: number;
  currentHour: number;
}

export const TacticalBottomBar: React.FC<TacticalBottomBarProps> = ({ 
  activeSection, 
  onSectionChange,
  todayCount,
  currentHour
}) => {
  // --- DYNAMIC TIME LOGIC (MULTIPLIERS & GRADIENTS) ---
  const getTimeConfig = (hour: number) => {
    if (hour >= 5 && hour < 7) return { mult: "2.0", grad: "from-violet-600 to-indigo-600", label: "MADRUGADA" };
    if (hour >= 7 && hour < 10) return { mult: "1.5", grad: "from-orange-500 to-amber-500", label: "MAÑANA" };
    if (hour >= 10 && hour < 12) return { mult: "1.2", grad: "from-emerald-500 to-teal-600", label: "ENFOQUE" };
    if (hour >= 12 && hour < 19) return { mult: "1.0", grad: "from-slate-400 to-slate-500", label: "ESTÁNDAR" };
    return { mult: "0.8", grad: "from-slate-800 to-black", label: "NOCHE" };
  };

  const { mult, grad } = getTimeConfig(currentHour);
  
  const tacticSections = [
    { id: 'TODAY', icon: Sun, label: 'Hoy', activeColor: 'bg-[#f59e0b]' },
    { id: 'POSTPONED', icon: Moon, label: 'Pospuestas', activeColor: 'bg-[#6366F1]' },
    { id: 'ROUTINE', icon: Flame, label: 'Rutina', activeColor: 'bg-[#ea580c]' },
    { id: 'PLANNING', icon: Zap, label: 'Elite', activeColor: 'bg-[#ef4444]' },
    { id: 'NOTES', icon: StickyNote, label: 'Notas', activeColor: 'bg-[#1e293b]' },
  ];

  const outerRounding = "32px";
  const innerRounding = "24px"; // Nesting: Outer - Padding

  return (
    <motion.div 
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 20, stiffness: 100 }}
      className="fixed bottom-10 left-0 w-full flex justify-center z-[900] pointer-events-none"
    >
      <div className="relative flex items-center justify-center h-[72px] pointer-events-auto">
        
        {/* 1. LEFT WING (ORANGE) */}
        <div 
          className={`absolute right-full mr-[-40px] h-full w-[125px] bg-[#F9A03F] flex items-center pl-8 transition-all`}
          style={{ zIndex: 5, borderRadius: `${outerRounding} 0 0 ${outerRounding}` }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
          >
            <Sun className="w-8 h-8 text-white fill-current" strokeWidth={2.5} />
          </motion.div>
        </div>

        {/* 2. CENTER PILL (ELEVATED CREAM) */}
        <div 
          className="relative z-10 h-full bg-[#fdfbf2] shadow-[0_15px_40px_rgba(0,0,0,0.25)] border border-white/60 flex items-center px-1 min-w-[360px]"
          style={{ borderRadius: outerRounding }}
        >
          <div className="flex items-center justify-center w-full gap-0">
            {tacticSections.map((section) => {
              const isActive = activeSection === section.id;
              const Icon = section.icon;
              
              return (
                <button
                  key={section.id}
                  onClick={() => onSectionChange(section.id)}
                  className={`relative z-20 w-[72px] h-[72px] flex items-center justify-center transition-all duration-300 ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-pill-bg"
                      className={`absolute ${section.activeColor} shadow-[0_8px_16px_rgba(0,0,0,0.15)]`}
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: innerRounding,
                        zIndex: -1
                      }}
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}

                  <div className="relative flex items-center gap-1.5">
                    <Icon 
                      className={`w-5 h-5 ${isActive ? 'fill-white/10' : ''}`} 
                      strokeWidth={2.5} 
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. RIGHT WING (DYNAMIC GRADIENT) */}
        <div 
          className={`absolute left-full ml-[-40px] h-full w-[125px] bg-gradient-to-r ${grad} flex items-center justify-end pr-8 transition-all duration-700`}
          style={{ zIndex: 5, borderRadius: `0 ${outerRounding} ${outerRounding} 0` }}
        >
          <span className="text-lg font-black text-white tracking-tighter">x{mult}</span>
        </div>
      </div>
    </motion.div>







  );
};
