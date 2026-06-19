
import React from 'react';
import { ArrowLeft, LayoutGrid, Skull, Zap, Trophy, Crown } from 'lucide-react';
import { ConquestLevel } from '../../types';

interface ConquestListProps {
  filteredLevels: ConquestLevel[];
  filterType: 'CUSTOM' | 'DEBT' | 'HABIT' | null;
  onSelectLevel: (level: ConquestLevel, locks: any[]) => void;
  onBack: () => void;
}

export const ConquestList: React.FC<ConquestListProps> = ({ filteredLevels, filterType, onSelectLevel, onBack }) => {
  const isCustom = filterType === 'CUSTOM';
  const isDebt = filterType === 'DEBT';
  
  const activeCardClass = isCustom 
     ? "bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-indigo-500/30"
     : isDebt 
        ? "bg-gradient-to-br from-red-600 to-red-800 text-white shadow-red-500/30"
        : "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/30";

  const completedCardClass = "bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-950 border-2 border-yellow-200 shadow-[0_0_20px_rgba(234,179,8,0.6)] ring-2 ring-yellow-400/50";

  return (
      <div className="h-full flex flex-col p-4 animate-fade-in">
          <div className="flex items-center gap-4 mb-6">
              <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full transition-colors"><ArrowLeft className="w-5 h-5 text-slate-500" /></button>
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">
                  {isCustom ? 'Misiones Principales' : isDebt ? 'Protocolo de Deuda' : 'Maestría de Hábito'}
              </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20 overflow-y-auto custom-scrollbar p-6">
              {filteredLevels.map(level => (
                  <div key={level.id} onClick={() => onSelectLevel(level, [])} className={`p-6 rounded-3xl shadow-lg cursor-pointer hover:scale-[1.02] hover:z-50 transition-all duration-300 relative overflow-hidden group ${level.isCompleted ? completedCardClass : activeCardClass}`}>
                      <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                         {level.isCompleted ? <Trophy className="w-32 h-32 rotate-12"/> : (isCustom ? <LayoutGrid className="w-32 h-32 rotate-12"/> : isDebt ? <Skull className="w-32 h-32 rotate-12"/> : <Zap className="w-32 h-32 rotate-12"/>)}
                      </div>

                      <div className="relative z-10">
                         <div className="flex justify-between items-start mb-4">
                             <div className={`text-3xl w-12 h-12 flex items-center justify-center rounded-2xl backdrop-blur-sm ${level.isCompleted ? 'bg-yellow-800/20 text-yellow-900' : 'bg-white/20'}`}>{level.imageIcon}</div>
                             {level.isCompleted && <div className="bg-yellow-100 text-yellow-800 border border-yellow-300 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wide flex items-center gap-1 shadow-sm"><Crown className="w-3 h-3"/> Legendario</div>}
                         </div>
                         <h3 className="font-black text-xl mb-2 leading-tight">{level.title}</h3>
                         <p className={`text-xs font-medium mb-4 line-clamp-2 ${level.isCompleted ? 'text-yellow-900/80' : 'opacity-80'}`}>{level.description || "Sin descripción"}</p>
                         
                         {!level.isCompleted && (
                            <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden">
                                <div
                                className="h-full bg-white/90"
                                style={{ width: `${(() => {
                                    if (level.type === 'DEBT') {
                                        return level.targetAmount > 0
                                            ? Math.min(100, (level.currentAmount / level.targetAmount) * 100)
                                            : 0;
                                    }
                                    if (level.targetAmount > 0) {
                                        return Math.min(100, (level.currentAmount / level.targetAmount) * 100);
                                    }
                                    if (level.milestones.length > 0) {
                                        return Math.min(100, (level.milestones.filter(m => m.completed).length / level.milestones.length) * 100);
                                    }
                                    return 0;
                                })()}%` }}
                                ></div>
                            </div>
                         )}
                         
                         {level.isCompleted && (
                            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase text-yellow-900/70">
                               <Trophy className="w-4 h-4" /> Misión Finalizada
                            </div>
                         )}
                      </div>
                  </div>
              ))}
              {filteredLevels.length === 0 && (
                  <div className="col-span-full text-center py-20 text-slate-400 text-sm font-bold border-2 border-dashed border-slate-200 rounded-xl">
                      No hay misiones activas en esta división.
                  </div>
              )}
          </div>
      </div>
  );
};
