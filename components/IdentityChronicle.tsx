
import React, { useState, useMemo } from 'react';
import { Baby, Briefcase, TrendingUp, History, Calendar, Crown, Shield, ShieldCheck, X, Clock, Skull } from 'lucide-react';
import { DayLogEntry, HistoryEntry } from '../types';

interface IdentityChronicleProps {
  score: number; // Current Score 0-100 (Today's score)
  history?: HistoryEntry[]; // Historical Data
  isCompact?: boolean;
  dayLog?: DayLogEntry[]; 
  pomodorosCompleted?: number;
  morningRoutineCompleted?: boolean;
}

type TimeFrame = 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';

export const IdentityChronicle: React.FC<IdentityChronicleProps> = ({ 
  score, history = [], isCompact = false, dayLog = [], 
  pomodorosCompleted = 0, morningRoutineCompleted = false 
}) => {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('DAY');
  const [isLogOpen, setIsLogOpen] = useState(false);

  const consistencyScore = useMemo(() => {
    let pts = 0;
    if (morningRoutineCompleted) pts += 30;
    pts += Math.min(2, pomodorosCompleted) * 35;
    return pts;
  }, [morningRoutineCompleted, pomodorosCompleted]);

  // --- STATISTICAL ENGINE ---
  const calculatedStats = useMemo(() => {
    const now = new Date();
    // Normalize today to start of day for comparison
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const calculateProjection = (frame: TimeFrame): { val: number, label: string, stability: string } => {
        if (frame === 'DAY') {
            return { val: consistencyScore, label: 'Nivel Actual', stability: 'Tiempo Real' };
        }

        let startOfFrame = new Date(now);
        let totalDaysInFrame = 1;

        if (frame === 'WEEK') {
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1); 
            startOfFrame.setDate(diff);
            startOfFrame.setHours(0,0,0,0);
            totalDaysInFrame = 7;
        } else if (frame === 'MONTH') {
            startOfFrame.setDate(1);
            startOfFrame.setHours(0,0,0,0);
            totalDaysInFrame = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        } else {
            // YEAR
            startOfFrame.setMonth(0, 1);
            startOfFrame.setHours(0,0,0,0);
            const isLeap = (year: number) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
            totalDaysInFrame = isLeap(now.getFullYear()) ? 366 : 365;
        }

        const startTime = startOfFrame.getTime();
        const relevantHistory = history.filter(h => h.date >= startTime && h.date < todayStart);
        const sumPastScores = relevantHistory.reduce((acc, h) => acc + h.identityScore, 0);
        
        const msPerDay = 1000 * 60 * 60 * 24;
        const daysPassedIndex = Math.floor((now.getTime() - startTime) / msPerDay) + 1; 
        
        const currentTotalAccumulated = sumPastScores + score;
        const currentTrendAverage = currentTotalAccumulated / Math.max(1, daysPassedIndex);
        const daysRemaining = Math.max(0, totalDaysInFrame - daysPassedIndex);
        const projectedTotal = currentTotalAccumulated + (daysRemaining * currentTrendAverage);
        // Rounded to 1 decimal for cleaner look in stats
        const finalScore = Math.min(100, parseFloat((projectedTotal / totalDaysInFrame).toFixed(1)));

        let label = '';
        let stability = '';
        if (frame === 'WEEK') {
            label = daysRemaining === 0 ? 'Resultado Semanal' : 'Proyección Semanal';
            stability = daysRemaining === 0 ? 'Finalizado' : `${daysRemaining} días restantes`;
        } else if (frame === 'MONTH') {
            label = daysRemaining === 0 ? 'Resultado Mensual' : 'Proyección Mensual';
            stability = 'Basado en Tendencia';
        } else {
            label = 'Proyección Anual';
            stability = 'Largo Plazo';
        }

        return { val: finalScore, label, stability };
    };

    return calculateProjection(timeFrame);

  }, [score, history, timeFrame]);

  // Use calculated stats instead of static ones
  const stats = calculatedStats;
  
  // DETERMINE MODE
  const getModeInfo = (val: number) => {
    if (val >= 95) return {
      title: 'LEYENDA', 
      sub: 'Maestría Absoluta', 
      color: 'text-yellow-500', 
      bg: 'bg-yellow-500', 
      iconType: Crown,
      icon: <Crown className="w-8 h-8 md:w-10 md:h-10 text-yellow-500 animate-pulse" />
    };

    // --- LIMBO STATE (Negative or Zero) ---
    if (val <= 0) return {
      title: 'LIMBO',
      sub: 'Inexistencia Operativa',
      color: 'text-slate-500',
      bg: 'bg-slate-500',
      iconType: Skull,
      icon: <Skull className="w-8 h-8 md:w-10 md:h-10 text-slate-500 opacity-80" />
    };

    if (val < 50) return { 
      title: 'NIÑO', 
      sub: 'Impulsivo / Reactivo', 
      color: 'text-pink-500', 
      bg: 'bg-pink-500', 
      iconType: Baby,
      icon: <Baby className="w-8 h-8 md:w-10 md:h-10 text-pink-500" /> 
    };
    
    return { 
      title: 'ADULTO', 
      sub: 'Estratega / Disciplinado', 
      color: 'text-indigo-600', 
      bg: 'bg-indigo-600', 
      iconType: Briefcase,
      icon: <Briefcase className="w-8 h-8 md:w-10 md:h-10 text-indigo-600" /> 
    };
  };

  const info = getModeInfo(stats.val);
  const WatermarkIcon = info.iconType;
  const isGodMode = stats.val >= 95;

  const containerClasses = isGodMode
    ? 'legendary-border shadow-[0_0_30px_rgba(250,204,21,0.4)] scale-[1.01]'
    : stats.val <= 0 
       ? 'bg-slate-100 border border-slate-300 opacity-90 grayscale-[0.5]'
       : 'glass-panel border border-slate-200 shadow-sm';

  const formatTime = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Calculate clamp for progress bar (0 to 100 only, even if score is negative)
  const progressWidth = Math.max(0, Math.min(100, stats.val));

  // --- COMPACT VIEW (WIDGET MODE) ---
  if (isCompact) {
     return (
        <div 
           className={`h-full w-full rounded-2xl flex flex-col items-center justify-center relative overflow-hidden p-4 ${containerClasses} bg-white cursor-pointer hover:bg-slate-50 transition-colors`}
           onClick={() => setIsLogOpen(true)}
        >
           <div className="legendary-content flex flex-col items-center justify-center h-full w-full">
              {/* Dynamic Background Circle */}
              <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full opacity-10 ${info.bg} blur-xl animate-pulse`}></div>
              
              <div className="mb-2">{info.icon}</div>
              {/* FIXED: 1 Decimal Place */}
              <div className={`text-4xl font-black font-mono tracking-tighter ${info.color}`}>{Number(consistencyScore).toFixed(1)}%</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Nivel Actual</div>
           </div>
        </div>
     );
  }

  // --- FULL VIEW ---
  return (
    <>
      <div 
         className={`h-full p-0 rounded-xl overflow-hidden flex flex-col relative transition-all duration-500 cursor-pointer hover:shadow-md ${containerClasses}`}
         onClick={() => setIsLogOpen(true)}
      >
         <div className="legendary-content flex w-full h-full p-6 bg-white relative">
             {/* Watermark Dynamic Icon */}
             <div className={`absolute -right-8 -bottom-8 opacity-5 pointer-events-none rotate-12 ${info.color}`}>
                <WatermarkIcon className="w-64 h-64" strokeWidth={1} />
             </div>

             {/* MAIN SCORE AREA */}
             <div className="flex-1 flex flex-col justify-center relative z-10">
                
                <div className="flex items-center justify-between mb-4">
                   <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" /> Nivel de Consistencia
                   </div>
                   <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      {['DAY', 'WEEK', 'MONTH', 'YEAR'].map((t) => (
                        <button 
                          key={t}
                          onClick={() => setTimeFrame(t as TimeFrame)} 
                          className={`text-[9px] font-bold px-3 py-1 rounded-lg transition-colors uppercase tracking-wider ${timeFrame === t ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                        >
                          {t === 'DAY' ? 'Hoy' : t === 'WEEK' ? 'Sem' : t === 'MONTH' ? 'Mes' : 'Año'}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="flex items-end gap-6 mb-6">
                   {/* FIXED: 1 Decimal Place */}
                   <div className={`text-7xl font-black font-mono tracking-tighter leading-none ${info.color}`}>
                     {Number(stats.val).toFixed(1)}%
                   </div>
                   <div className="pb-2">
                      <div className="flex items-center gap-2">
                         {info.icon}
                         <span className={`text-2xl font-black uppercase ${info.color}`}>{info.title}</span>
                      </div>
                      <div className="text-xs text-slate-400 font-medium pl-1">{stats.label} ({stats.stability})</div>
                   </div>
                </div>

                {/* PROGRESS BAR */}
                <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden relative shadow-inner">
                   <div className={`h-full ${info.bg} transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(0,0,0,0.2)]`} style={{ width: `${progressWidth}%` }}>
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/40"></div>
                   </div>
                </div>
             </div>
         </div>
      </div>

      {/* POINTS BREAKDOWN MODAL */}
      {isLogOpen && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in" onClick={(e) => { e.stopPropagation(); setIsLogOpen(false); }}>
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
               <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                     <History className="w-4 h-4 text-indigo-500" /> Registro de Puntos (Hoy)
                  </h3>
                  <button onClick={() => setIsLogOpen(false)} className="p-1 rounded-full hover:bg-slate-200 text-slate-400"><X className="w-5 h-5"/></button>
               </div>
               
               <div className="overflow-y-auto p-4 custom-scrollbar space-y-2 flex-1">
                  {dayLog.length > 0 ? [...dayLog].reverse().map((log, i) => (
                     <div key={i} className="flex justify-between items-center p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors bg-white">
                        <div className="flex-1">
                           <div className="flex items-center gap-2 mb-1">
                              <span className="text-[9px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1">
                                 <Clock className="w-3 h-3" /> {formatTime(log.time)}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase">{log.category}</span>
                           </div>
                           <div className="text-xs font-bold text-slate-700">{log.text}</div>
                        </div>
                        {/* Display Exact Points if available */}
                        <div className={`ml-4 text-xs font-black px-2 py-1 rounded-lg min-w-[3rem] text-center ${log.type === 'POSITIVE' ? 'bg-emerald-100 text-emerald-600' : log.type === 'NEGATIVE' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                           {log.points ? (log.points > 0 ? `+${log.points}` : log.points) : (log.type === 'POSITIVE' ? '+' : log.type === 'NEGATIVE' ? '-' : '•')}
                        </div>
                     </div>
                  )) : (
                     <div className="text-center py-10 text-slate-400 text-xs italic">
                        Sin actividad registrada hoy.
                     </div>
                  )}
               </div>
            </div>
         </div>
      )}
    </>
  );
};
