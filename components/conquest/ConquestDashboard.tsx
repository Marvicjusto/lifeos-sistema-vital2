
import React from 'react';
import { Map, LayoutGrid, Activity, ArrowRight, Shield, Skull, Target, Zap, Flag, Diamond } from 'lucide-react';
import { ConquestLevel, DailyHabit, Debt } from '../../types';

interface ConquestDashboardProps {
  levels: ConquestLevel[];
  habits: DailyHabit[];
  handleCardClick: (type: 'CUSTOM' | 'DEBT' | 'HABIT') => void;
}

export const ConquestDashboard: React.FC<ConquestDashboardProps> = ({ levels, habits, handleCardClick }) => {
  const activeCustom = levels.find(l => l.type === 'CUSTOM' && !l.isCompleted);
  const activeDebt = levels.find(l => l.type === 'DEBT' && !l.isCompleted);
  const activeHabit = levels.find(l => l.type === 'HABIT' && !l.isCompleted);

  const renderDiamonds = (type: 'CUSTOM'|'DEBT'|'HABIT') => {
    const typeLevels = levels.filter(l => l.type === type);
    const total = typeLevels.length;
    const completed = typeLevels.filter(l => l.isCompleted).length;
    const displayTotal = Math.min(total, 5); 
    
    return (
        <div className="flex gap-1">
          {Array.from({length: displayTotal}).map((_, i) => (
              <Diamond key={i} className={`w-3 h-3 ${i < completed ? 'fill-current text-white animate-pulse' : 'text-white/30'}`} />
          ))}
          {total > 5 && <span className="text-[9px] font-bold opacity-50">+{total - 5}</span>}
        </div>
    );
  };

  return (
    <div className="h-full flex flex-col p-4">
        <div className="mb-6"><h2 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2"><Map className="w-6 h-6 text-indigo-500" /> Centro de Mando</h2><p className="text-xs text-slate-400 font-medium">Selecciona una división operativa</p></div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full pb-20">
          
          {/* CARD 1: OPERATIONS */}
          <div onClick={() => handleCardClick('CUSTOM')} className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-3xl p-6 text-white relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform shadow-xl shadow-indigo-500/20 group">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity"><LayoutGrid className="w-32 h-32 rotate-12" /></div>
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-indigo-200"><LayoutGrid className="w-5 h-5"/><span className="text-xs font-bold uppercase tracking-[0.2em]">División</span></div>
                      {renderDiamonds('CUSTOM')}
                    </div>
                    <h3 className="text-2xl font-black font-mono uppercase leading-tight">Misiones<br/>Principales</h3>
                </div>
                <div className="mt-auto">
                    {activeCustom ? (
                      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-inner">
                          <div className="text-[10px] text-indigo-200 font-bold uppercase mb-2 flex items-center gap-1"><Activity className="w-3 h-3"/> En Progreso</div>
                          <div className="font-bold text-sm leading-tight mb-3 line-clamp-2">{activeCustom.title}</div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono text-indigo-100 uppercase tracking-wider">
                                {activeCustom.milestones.find(m => !m.completed)?.title || "Fase Final"}
                            </span>
                            <span className="text-[10px] font-bold">{Math.round((activeCustom.milestones.filter(m => m.completed).length / activeCustom.milestones.length) * 100) || 0}%</span>
                          </div>
                          <div className="w-full bg-indigo-900/50 h-1.5 rounded-full overflow-hidden"><div className="h-full bg-white/80 transition-all duration-500" style={{width: `${(activeCustom.milestones.filter(m => m.completed).length / activeCustom.milestones.length) * 100}%`}}></div></div>
                      </div>
                    ) : (<div className="text-sm font-bold opacity-60">Sin operaciones activas.</div>)}
                    <div className="mt-4 flex justify-between items-center text-[10px] font-bold opacity-70">
                      <span>VER TODOS</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
                    </div>
                </div>
              </div>
          </div>

          {/* CARD 2: DEBT PROTOCOL */}
          <div onClick={() => handleCardClick('DEBT')} className="bg-gradient-to-br from-red-600 to-red-800 rounded-3xl p-6 text-white relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform shadow-xl shadow-red-500/20 group">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity"><Skull className="w-32 h-32 rotate-12" /></div>
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-red-200"><Shield className="w-5 h-5"/><span className="text-xs font-bold uppercase tracking-[0.2em]">División</span></div>
                      {renderDiamonds('DEBT')}
                    </div>
                    <h3 className="text-2xl font-black font-mono uppercase leading-tight">Protocolo<br/>de Deuda</h3>
                </div>
                <div className="mt-auto">
                    {activeDebt ? (
                      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-inner">
                          <div className="text-[10px] text-red-200 font-bold uppercase mb-2 flex items-center gap-1"><Target className="w-3 h-3"/> Objetivo Actual</div>
                          <div className="font-bold text-sm leading-tight mb-3 line-clamp-2">{activeDebt.title}</div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono text-red-100 uppercase tracking-wider">Eliminación</span>
                            <span className="text-[10px] font-bold">{Math.round((activeDebt.currentAmount/activeDebt.targetAmount)*100)}%</span>
                          </div>
                          <div className="w-full bg-red-900/50 h-1.5 rounded-full overflow-hidden"><div className="h-full bg-white/80 transition-all duration-500" style={{width: `${Math.min(100, (activeDebt.currentAmount/activeDebt.targetAmount)*100)}%`}}></div></div>
                      </div>
                    ) : (<div className="text-sm font-bold opacity-60">Libre de deudas.</div>)}
                    <div className="mt-4 flex justify-between items-center text-[10px] font-bold opacity-70">
                      <span>VER TODOS</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
                    </div>
                </div>
              </div>
          </div>

          {/* CARD 3: HABIT MASTERY */}
          <div onClick={() => handleCardClick('HABIT')} className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-6 text-white relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform shadow-xl shadow-amber-500/20 group">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity"><Zap className="w-32 h-32 rotate-12" /></div>
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-amber-100"><Zap className="w-5 h-5"/><span className="text-xs font-bold uppercase tracking-[0.2em]">División</span></div>
                      {renderDiamonds('HABIT')}
                    </div>
                    <h3 className="text-2xl font-black font-mono uppercase leading-tight">Maestría<br/>de Hábito</h3>
                </div>
                <div className="mt-auto">
                    {activeHabit ? (
                      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-inner">
                          <div className="text-[10px] text-amber-100 font-bold uppercase mb-2 flex items-center gap-1"><Flag className="w-3 h-3"/> Misión Activa</div>
                          <div className="font-bold text-sm leading-tight mb-2 line-clamp-2">{activeHabit.title}</div>
                          <div className="text-xs font-mono opacity-80 bg-black/20 p-2 rounded text-center">Racha Actual: {habits.find(h => h.id === activeHabit.linkedHabitId)?.streak || 0} Días</div>
                      </div>
                    ) : (<div className="text-sm font-bold opacity-60">Sin entrenamiento activo.</div>)}
                    <div className="mt-4 flex justify-between items-center text-[10px] font-bold opacity-70">
                      <span>VER TODOS</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
                    </div>
                </div>
              </div>
          </div>
        </div>
    </div>
  );
};
