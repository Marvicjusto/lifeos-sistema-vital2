
import React, { useState, useEffect } from 'react';
import { DailyHabit, AntiHabit } from '../types';
import { Trophy, Activity, Settings } from 'lucide-react';
import { HabitList } from './engine/HabitList';
import { EntropyList } from './engine/EntropyList';

interface TheEngineProps {
  habits: DailyHabit[];
  antiHabits: AntiHabit[];
  onToggleCheck: (habitId: string, itemIndex: number, clientX: number, clientY: number) => void;
  onEditHabit: (habitId: string, newLabel: string, newChecklist: { label: string; completed: boolean }[], newIcon?: string) => void; 
  onAddHabit: () => void; 
  onDeleteHabit: (id: string) => void; 
  onCommitAntiHabit: (id: string) => void;
  onUpdateAntiHabit: (id: string, label: string, penalty: number) => void;
  onAddAntiHabit: (label: string, penalty: number) => void;
  onDeleteAntiHabit: (id: string) => void;
  isCompact?: boolean;
}

export const TheEngine: React.FC<TheEngineProps> = ({ 
  habits, antiHabits, onToggleCheck, onEditHabit, onAddHabit, onDeleteHabit,
  onCommitAntiHabit, onUpdateAntiHabit, onAddAntiHabit, onDeleteAntiHabit, isCompact = false
}) => {
  const [activeTab, setActiveTab] = useState<'SYSTEM' | 'ENTROPY'>('SYSTEM');
  const [isConfigMode, setIsConfigMode] = useState(false);
  
  // Visual Effects State
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [isRainbowMode, setIsRainbowMode] = useState(false);
  const [isDamageMode, setIsDamageMode] = useState(false);

  const totalItems = habits.reduce((acc, h) => acc + h.checklist.length, 0);
  const totalDone = habits.reduce((acc, h) => acc + h.checklist.filter(c => c.completed).length, 0);
  const efficiency = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;
  const isPerfectDay = efficiency === 100 && totalItems > 0;

  useEffect(() => {
    if (isPerfectDay) {
      setIsRainbowMode(true);
      const timer = setTimeout(() => setIsRainbowMode(false), 2000); 
      return () => clearTimeout(timer);
    }
  }, [efficiency, isPerfectDay]);

  const containerClasses = isPerfectDay 
      ? 'legendary-border shadow-[0_0_30px_rgba(250,204,21,0.4)] scale-[1.01]'
      : isDamageMode
          ? 'glass-panel !border-red-500 !bg-red-50 shadow-[inset_0_0_40px_rgba(239,68,68,0.2)]'
          : 'glass-panel border-slate-300 bg-slate-50/50';

  // --- COMPACT VIEW ---
  if (isCompact) {
     return (
        <div className={`h-full w-full rounded-2xl flex flex-col p-4 bg-white border border-slate-200 shadow-sm relative overflow-hidden ${isPerfectDay ? 'legendary-border' : ''}`}>
           <div className="legendary-content h-full flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0">
                 <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                    <path className={`${isPerfectDay ? 'text-yellow-500' : 'text-slate-800'}`} strokeDasharray={`${efficiency}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                 </svg>
                 <div className="absolute inset-0 flex items-center justify-center"><span className="text-xs font-black">{efficiency}%</span></div>
              </div>
              <div className="flex flex-col justify-center">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sistema</span>
                 <div className="text-sm font-bold text-slate-800 leading-tight">{totalDone}/{totalItems} Tareas</div>
                 {isPerfectDay && <span className="text-[9px] text-yellow-600 font-bold bg-yellow-100 px-1 rounded w-fit mt-1">PERFECTO</span>}
              </div>
           </div>
        </div>
     );
  }

  return (
    <div className={`p-5 rounded-xl relative overflow-hidden flex flex-col h-full transition-all duration-200 ${containerClasses} ${isRainbowMode ? 'animate-rainbow-fast border-2 shadow-2xl' : ''}`}>
      <div className="legendary-content flex flex-col h-full">
          <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full animate-pulse ${isPerfectDay ? 'bg-yellow-400' : efficiency > 50 ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                <h3 className={`text-xs font-mono font-black uppercase tracking-widest ${isPerfectDay ? 'text-yellow-600' : 'text-slate-700'}`}>{isPerfectDay ? 'Motor Legendario' : 'Motor Diario'}</h3>
            </div>
            <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-2 py-1 rounded ${isPerfectDay ? 'bg-yellow-400 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {isPerfectDay ? <Trophy className="w-3 h-3 text-white" /> : <Activity className="w-3 h-3 text-slate-500" />}
                    <span className="text-[10px] font-mono font-bold">{efficiency}% Potencia</span>
                </div>
                <button onClick={() => setIsConfigMode(!isConfigMode)} className={`p-1.5 rounded-lg transition-colors ${isConfigMode ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-100'}`}><Settings className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="flex p-1 bg-slate-200 rounded-lg mb-4">
            <button onClick={() => setActiveTab('SYSTEM')} className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all ${activeTab === 'SYSTEM' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>HÁBITOS (ADULTO)</button>
            <button onClick={() => setActiveTab('ENTROPY')} className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition-all ${activeTab === 'ENTROPY' ? 'bg-white shadow-sm text-red-600' : 'text-slate-500 hover:text-slate-700'}`}>ENTROPÍA (NIÑO)</button>
          </div>
          
          {activeTab === 'SYSTEM' && (
            <HabitList 
              habits={habits}
              onToggleCheck={onToggleCheck}
              onEditHabit={onEditHabit}
              onAddHabit={onAddHabit}
              onDeleteHabit={onDeleteHabit}
              isConfigMode={isConfigMode}
              updateIdentity={() => {}} // Lógica manejada en parent por ahora
            />
          )}

          {activeTab === 'ENTROPY' && (
            <EntropyList 
              antiHabits={antiHabits}
              onCommitAntiHabit={onCommitAntiHabit}
              onUpdateAntiHabit={onUpdateAntiHabit}
              onAddAntiHabit={onAddAntiHabit}
              onDeleteAntiHabit={onDeleteAntiHabit}
              isConfigMode={isConfigMode}
              shakingId={shakingId}
              setShakingId={setShakingId}
              setIsDamageMode={setIsDamageMode}
            />
          )}
      </div>
    </div>
  );
};
