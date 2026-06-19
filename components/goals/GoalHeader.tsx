
import React from 'react';
import { Trophy, Lock, Target, ArrowRight } from 'lucide-react';
import { ConquestLevel } from '../../types';

interface GoalHeaderProps {
  level: ConquestLevel;
  isGlobalLocked: boolean;
  isDebtMission: boolean;
  isHabitMission: boolean;
  theme: { banner: string };
}

export const GoalHeader: React.FC<GoalHeaderProps> = ({ level, isGlobalLocked, isDebtMission, isHabitMission, theme }) => {
  return (
    <div className={`p-8 relative z-10 flex flex-col justify-between shrink-0 ${theme.banner}`}>
      <div className="flex flex-col md:flex-row justify-between items-start w-full gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded tracking-widest shadow-lg ${level.isCompleted ? 'bg-yellow-500 text-black' : isGlobalLocked ? 'bg-red-900 text-red-100 border border-red-800' : 'bg-sys-accent text-white shadow-sys-accent/30'}`}>
              {level.isCompleted ? 'MISIÓN CUMPLIDA' : isGlobalLocked ? 'ACCESO DENEGADO' : isDebtMission ? 'OPERACIÓN FINANCIERA' : isHabitMission ? 'PROTOCOLO DE DISCIPLINA' : 'OPERACIONES EN VIVO'}
            </span>
            <span className={`text-[10px] font-mono uppercase flex items-center gap-1 ${isGlobalLocked ? 'text-red-500 font-bold' : 'text-slate-400'}`}>
               {level.isCompleted ? <Trophy className="w-3 h-3 text-yellow-500" /> : isGlobalLocked ? <Lock className="w-3 h-3 text-red-500" /> : <Target className="w-3 h-3 text-sys-accent" />} 
               {level.isCompleted ? 'VICTORIA ASEGURADA' : isGlobalLocked ? 'REQUIERE DESBLOQUEO' : 'EJECUCIÓN ACTIVA'}
            </span>
          </div>
          <h2 className={`text-2xl md:text-4xl font-black font-mono uppercase leading-none tracking-tight drop-shadow-md transition-colors ${level.isCompleted ? 'text-yellow-400' : isGlobalLocked ? 'text-slate-500 line-through decoration-red-900' : 'text-white'}`}>
             {level.title}
          </h2>
          <div className="flex flex-wrap items-center gap-3 mt-4 text-slate-400 text-sm font-medium">
              <span className="line-clamp-2">{level.description || "Sin descripción."}</span>
              {!isDebtMission && !isHabitMission && (level.targetAmount || 0) > 0 && (
                 <span className="bg-slate-800 text-emerald-400 px-2 py-0.5 rounded text-xs font-mono border border-slate-700 whitespace-nowrap">
                    RD${(level.currentAmount || 0).toLocaleString('en-US')} / RD${(level.targetAmount || 0).toLocaleString('en-US')}
                 </span>
              )}
          </div>
        </div>
        {/* DATE DISPLAY */}
        <div className="text-left md:text-right w-full md:w-auto">
           <div className="bg-black/30 px-4 py-2 rounded-lg border border-white/10 backdrop-blur-sm inline-block">
              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Ventana Operativa</div>
              <div className="flex items-center gap-4 text-xs font-mono font-bold text-slate-300">
                 <span>INICIO: {new Date(level.startDate).toLocaleDateString()}</span>
                 <ArrowRight className="w-3 h-3 text-slate-500" />
                 <span className={level.deadline < Date.now() ? 'text-red-500' : 'text-emerald-400'}>FIN: {new Date(level.deadline).toLocaleDateString()}</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
