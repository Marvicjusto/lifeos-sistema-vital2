
import React from 'react';
import { Flame, Repeat } from 'lucide-react';
import { ConquestLevel, DailyHabit } from '../../types';

interface GoalHabitProps {
  level: ConquestLevel;
  habits: DailyHabit[];
  isGlobalLocked: boolean;
}

export const GoalHabit: React.FC<GoalHabitProps> = ({ level, habits, isGlobalLocked }) => {
  const linkedHabit = habits.find(h => h.id === level.linkedHabitId);
  const streak = linkedHabit ? linkedHabit.streak : 0;
  const target = level.targetAmount || 30;
  const percent = Math.min(100, (streak / target) * 100);
  const todayDone = linkedHabit ? linkedHabit.completed : false;

  return (
    <div className={`space-y-8 max-w-lg mx-auto mt-4 ${isGlobalLocked ? 'opacity-20 blur-sm pointer-events-none' : ''}`}>
       <div className="bg-indigo-900/20 border border-indigo-500/30 p-8 rounded-2xl text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
          <div className="flex justify-center mb-4">
             <div className="w-20 h-20 rounded-full border-4 border-indigo-500/50 flex items-center justify-center bg-indigo-900/40 relative">
                <Flame className={`w-10 h-10 ${todayDone ? 'text-orange-500 animate-pulse' : 'text-slate-500'}`} />
                <svg className="absolute inset-0 w-full h-full -rotate-90"><circle cx="50%" cy="50%" r="36" fill="none" stroke="currentColor" strokeWidth="4" className="text-indigo-900" /><circle cx="50%" cy="50%" r="36" fill="none" stroke="currentColor" strokeWidth="4" className="text-indigo-400" strokeDasharray={`${percent * 2.26}, 226`} /></svg>
             </div>
          </div>
          <h3 className="text-4xl font-black font-mono text-white tracking-tighter mb-1">{streak} <span className="text-slate-500 text-2xl">/ {target}</span></h3>
          <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest">Días de Racha Consecutiva</p>
       </div>
       <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400"><Repeat className="w-5 h-5" /></div>
             <div><h4 className="text-sm font-bold text-white">Vinculación Neuronal</h4><p className="text-xs text-slate-400">Sincronizado con <span className="text-indigo-300 font-bold">{linkedHabit?.label || 'Rutina Desconocida'}</span></p></div>
           </div>
          <div className="text-center bg-black/20 p-3 rounded-lg border border-white/5"><p className="text-[10px] text-slate-500 font-mono">* Completa la rutina en el MOTOR DIARIO para avanzar.</p></div>
       </div>
    </div>
  );
};
