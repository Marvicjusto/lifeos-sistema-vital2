import React from 'react';
import { DopamineRoutineState, RoutinePhase } from '../../types';
import { Zap, CheckCircle2, Circle, Clock } from 'lucide-react';

interface RoutineWidgetProps {
  routine?: DopamineRoutineState;
  isCompact?: boolean;
}

const PHASE_LABELS: Partial<Record<RoutinePhase, string>> = {
  IDLE: 'Sin iniciar',
  MOBILE_PREP: 'Prep. Móvil',
  MOBILE_SPRINT: 'Sprint Móvil',
  MOBILE_DISCONNECT: 'Desconexión',
  PC_FOCUS: 'Enfoque PC',
  COMPLETED: 'Completada',
};

const PHASE_ORDER: RoutinePhase[] = [
  'MOBILE_PREP', 'MOBILE_SPRINT', 'MOBILE_DISCONNECT', 'PC_FOCUS',
];

export const RoutineWidget: React.FC<RoutineWidgetProps> = ({ routine, isCompact }) => {
  const phase = routine?.phase ?? 'IDLE';
  const isIdle = phase === 'IDLE';
  const isCompleted = phase === 'COMPLETED';
  const currentPhaseIndex = PHASE_ORDER.indexOf(phase as any);
  const totalSteps = routine?.customSteps?.length ?? 0;
  const completedSteps = routine?.customSteps?.filter(s => s.isCompleted).length ?? 0;
  const blocksCompleted = routine?.blocksCompleted ?? 0;
  const streak = routine?.streak ?? 0;
  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : isCompleted ? 100 : 0;
  const isGold = blocksCompleted >= 3;

  // --- COMPACT (mini widget) ---
  if (isCompact) {
    return (
      <div className={`h-full w-full rounded-2xl flex flex-col p-4 relative overflow-hidden transition-all ${isGold ? 'bg-gradient-to-br from-amber-500 via-amber-600 to-yellow-600 text-white border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.45)]' : isCompleted ? 'bg-white border border-violet-300 shadow-violet-100' : 'bg-white border border-slate-200 shadow-sm'}`}>
        {isCompleted && !isGold && <div className="absolute inset-0 bg-gradient-to-br from-violet-50 to-purple-50 opacity-60" />}
        <div className="relative z-10 h-full flex items-center gap-3">
          {/* Ring progress */}
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path className={isGold ? 'text-amber-800/40' : 'text-slate-100'} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
              <path
                className={isGold ? 'text-yellow-200' : isCompleted ? 'text-violet-500' : 'text-violet-300'}
                strokeDasharray={`${progress}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="currentColor" strokeWidth="4"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              {isGold 
                ? <span className="text-xs font-black text-yellow-200">SSS+</span>
                : isCompleted
                  ? <span className="text-sm">✓</span>
                  : <Zap className="w-4 h-4 text-violet-500" />
              }
            </div>
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${isGold ? 'text-amber-200' : 'text-slate-400'}`}>Rutina</span>
            <div className={`text-sm font-black leading-tight ${isGold ? 'text-white' : 'text-slate-800'}`}>
              {isIdle ? '—' : isCompleted ? 'Completa' : PHASE_LABELS[phase]}
            </div>
            {blocksCompleted > 0 && (
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded w-fit mt-0.5 ${isGold ? 'bg-yellow-400 text-amber-950 font-black' : 'text-violet-600 bg-violet-100'}`}>
                {blocksCompleted} bloques {isGold && '(SSS+)'}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- FULL VIEW ---
  return (
    <div className={`p-5 rounded-xl relative overflow-hidden flex flex-col h-full transition-all duration-300 ${isGold ? 'bg-gradient-to-br from-slate-950 via-amber-950 to-zinc-950 text-white border border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.3)]' : isCompleted ? 'border-violet-200 shadow-[0_0_20px_rgba(139,92,246,0.15)] bg-white' : 'border-slate-300 bg-slate-50/50'}`}>
      {/* Header */}
      <div className={`flex justify-between items-center mb-4 border-b pb-3 ${isGold ? 'border-amber-500/20' : 'border-slate-200'}`}>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${isGold ? 'bg-amber-400' : isCompleted ? 'bg-violet-500' : isIdle ? 'bg-slate-300' : 'bg-violet-400'}`} />
          <span className={`text-xs font-black uppercase tracking-widest ${isGold ? 'text-amber-400 font-serif' : 'text-slate-700'}`}>Rutina Dopamina</span>
        </div>
        <div className="flex items-center gap-2">
          {isGold && (
            <span className="text-[10px] font-black text-amber-950 bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 px-2.5 py-1 rounded-full animate-bounce shadow-md">🏆 SSS+ RANGO DIOS</span>
          )}
          {streak > 0 && !isGold && (
            <span className="text-[10px] font-black text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">🔥 {streak}</span>
          )}
          {isCompleted && !isGold && (
            <span className="text-[10px] font-black text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full uppercase tracking-wide">Completa</span>
          )}
        </div>
      </div>

      {/* Phase track */}
      <div className="flex items-center gap-1 mb-4">
        {PHASE_ORDER.map((p, i) => {
          const done = isCompleted || (currentPhaseIndex > i && !isIdle);
          const active = currentPhaseIndex === i && !isIdle && !isCompleted;
          return (
            <React.Fragment key={p}>
              <div className={`flex-1 h-2 rounded-full transition-all duration-500 ${done ? (isGold ? 'bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]' : 'bg-violet-500') : active ? (isGold ? 'bg-amber-400/50 animate-pulse' : 'bg-violet-300 animate-pulse') : (isGold ? 'bg-amber-950/40' : 'bg-slate-200')}`} />
            </React.Fragment>
          );
        })}
      </div>

      {/* Body */}
      {isIdle ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-100 flex items-center justify-center mb-1">
            <Zap className="w-6 h-6 text-violet-400" />
          </div>
          <p className="text-sm font-bold text-slate-500">Rutina sin iniciar</p>
          <p className="text-xs text-slate-400">Inicia desde Tácticas → Rutina</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-3">
          {/* Stats row */}
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-xl p-3 text-center transition-all ${isGold ? 'bg-amber-950/30 border border-amber-500/20 text-amber-200' : 'bg-violet-50 text-violet-700'}`}>
              <div className="text-xl font-black">{blocksCompleted}</div>
              <div className="text-[10px] uppercase tracking-wider font-bold">Bloques</div>
            </div>
            <div className={`rounded-xl p-3 text-center transition-all ${isGold ? 'bg-stone-900/60 border border-amber-500/20 text-amber-200' : 'bg-slate-50 text-slate-700'}`}>
              <div className="text-xl font-black">{PHASE_LABELS[phase] ?? phase}</div>
              <div className="text-[10px] uppercase tracking-wider font-bold">Fase</div>
            </div>
          </div>

          {/* Custom steps */}
          {totalSteps > 0 && (
            <div className="flex flex-col gap-1 flex-1 overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between mb-1">
                <p className={`text-[10px] font-bold uppercase tracking-wider ${isGold ? 'text-amber-300/60' : 'text-slate-400'}`}>Pasos</p>
                <span className={`text-[10px] font-black ${isGold ? 'text-amber-400' : 'text-violet-600'}`}>{completedSteps}/{totalSteps}</span>
              </div>
              {routine!.customSteps.map(step => (
                <div key={step.id} className="flex items-center gap-2 py-1">
                  {step.isCompleted
                    ? <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${isGold ? 'text-amber-400' : 'text-emerald-500'}`} />
                    : <Circle className={`w-4 h-4 flex-shrink-0 ${isGold ? 'text-amber-800' : 'text-slate-300'}`} />
                  }
                  <span className={`text-xs flex-1 ${step.isCompleted ? (isGold ? 'line-through text-amber-700/60' : 'line-through text-slate-400') : (isGold ? 'text-amber-100 font-medium' : 'text-slate-700 font-medium')}`}>{step.label}</span>
                  {step.durationMins && (
                    <div className={`flex items-center gap-0.5 text-[10px] ${isGold ? 'text-amber-700' : 'text-slate-300'}`}>
                      <Clock className="w-3 h-3" />{step.durationMins}m
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
