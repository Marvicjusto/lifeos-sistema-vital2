
import React from 'react';
import { Moon, CheckCircle2, TrendingUp, AlertTriangle, Skull, Award, Activity, DollarSign, ListX, Briefcase } from 'lucide-react';
import { AriaInsightBadge } from './aria/AriaInsightBadge';
import { useAriaInsight } from '../hooks/useAriaInsight';
import { buildDaySummaryPrompt } from '../services/ariaPrompts';

interface DaySummaryModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onCloseBusinessDay: () => void;
  habitsCompleted: number;
  totalHabits: number;
  identityGain: number;
  dailyIncome?: number;
  dailyExpense?: number;
}

export const DaySummaryModal: React.FC<DaySummaryModalProps> = ({ isOpen, onConfirm, onCancel, onCloseBusinessDay, habitsCompleted, totalHabits, identityGain, dailyIncome = 0, dailyExpense = 0 }) => {
  const [rolloverTasks, setRolloverTasks] = React.useState(true);
  const percentage = totalHabits > 0 ? Math.round((habitsCompleted / totalHabits) * 100) : 0;

  const handleCloseBusinessDay = () => {
    onCloseBusinessDay();
    onCancel();
  };

  const handleConfirmEndDay = () => {
    if (rolloverTasks) {
      onCloseBusinessDay();
    }
    onConfirm();
  };

  const ariaSystemPrompt = buildDaySummaryPrompt({ habitsCompleted, totalHabits, identityGain, dailyIncome, dailyExpense, percentage });
  const { insight: ariaInsight, isLoading: ariaLoading, error: ariaError } = useAriaInsight(
    isOpen,
    ariaSystemPrompt,
    'Genera el análisis del cierre de día.',
    256
  );

  if (!isOpen) return null;
  
  // Calculate Rank based on New Logic:
  // 90-100: Elite State (Gold)
  // 60-89: Operational Performance (Blue)
  // 0-59: Critical Failure (Red)

  let rank = 'F';
  let rankColor = 'text-red-500';
  let rankText = 'FALLO CRÍTICO';
  let rankSub = 'Negligencia detectada. Requiere corrección inmediata.';
  let rankBg = 'bg-red-900/10 border-red-500/20';
  
  if (percentage >= 90) { 
     rank = 'S'; 
     rankColor = 'text-yellow-400'; 
     rankText = 'ESTADO ÉLITE'; 
     rankSub = 'Excelencia y disciplina absoluta.';
     rankBg = 'bg-yellow-900/10 border-yellow-500/20';
  }
  else if (percentage >= 60) { 
     rank = 'A'; 
     rankColor = 'text-blue-500'; 
     rankText = 'OPERATIVO'; 
     rankSub = 'Funcionalidad adulta confirmada. Misión cumplida.';
     rankBg = 'bg-blue-900/10 border-blue-500/20';
  }

  const netBalance = dailyIncome - dailyExpense;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in p-4">
      <div className={`bg-[#0f172a] rounded-2xl max-w-md w-full shadow-2xl animate-[fadeIn_0.5s_ease-out] border relative overflow-hidden ${percentage >= 90 ? 'border-yellow-500/50 shadow-yellow-500/20' : percentage >= 60 ? 'border-blue-500/50 shadow-blue-500/20' : 'border-red-500/50 shadow-red-500/20'}`}>
         
         {/* Decorative Grid */}
         <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
         
         {/* HEADER */}
         <div className="relative z-10 text-center pt-8 pb-4 border-b border-slate-800">
            <h2 className="text-sm font-black font-mono text-slate-500 uppercase tracking-[0.3em]">Reporte de Cierre</h2>
            <div className="flex items-center justify-center gap-2 mt-2">
                <div className={`text-7xl font-black font-mono italic tracking-tighter drop-shadow-2xl ${rankColor}`}>
                   {rank}
                </div>
            </div>
            <div className={`text-lg font-black font-mono tracking-widest mt-2 uppercase ${rankColor}`}>
               {rankText}
            </div>
            <p className="text-xs text-slate-400 mt-2 px-6">{rankSub}</p>
         </div>

         {/* STATS GRID */}
         <div className="relative z-10 p-6 grid grid-cols-2 gap-4">
            
            {/* Execution */}
            <div className={`p-4 rounded-xl border ${rankBg}`}>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Ejecución</span>
               <div className="flex items-center gap-2">
                  <Activity className={`w-5 h-5 ${rankColor}`} />
                  <span className="text-3xl font-black font-mono text-white">{percentage}%</span>
               </div>
               <div className="text-[10px] text-slate-500 mt-1">{habitsCompleted}/{totalHabits} hábitos completos</div>
            </div>

            {/* Identity */}
            <div className={`p-4 rounded-xl border flex flex-col justify-center bg-slate-900/50 border-slate-700`}>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Impacto Identidad</span>
               <div className="flex items-center gap-2">
                  <TrendingUp className={`w-5 h-5 ${identityGain >= 0 ? 'text-indigo-400' : 'text-red-400'}`} />
                  <span className={`text-3xl font-black font-mono ${identityGain >= 0 ? 'text-indigo-200' : 'text-red-200'}`}>
                     {identityGain > 0 ? '+' : ''}{identityGain}
                  </span>
               </div>
            </div>

            {/* Neglected Habits Warning - ONLY IF NOT ELITE */}
            {percentage < 90 && (
               <div className="col-span-2 bg-slate-900 border border-slate-700 p-3 rounded-xl flex items-center gap-3">
                  <div className="bg-slate-800 p-2 rounded-full"><ListX className="w-4 h-4 text-slate-400" /></div>
                  <div>
                     <div className="text-[10px] font-bold text-slate-400 uppercase">Sistemas sin Ejecutar</div>
                     <div className="text-xs text-slate-500">{totalHabits - habitsCompleted} hábitos ignorados hoy.</div>
                  </div>
               </div>
            )}

            {/* Financial Summary */}
            <div className="col-span-2 bg-slate-900 p-4 rounded-xl border border-slate-700 flex justify-between items-center">
               <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Balance Diario</span>
                  <div className={`text-xl font-black font-mono ${netBalance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                     {netBalance >= 0 ? '+' : ''}RD${netBalance.toLocaleString('en-US')}
                  </div>
               </div>
               <div className="text-right text-xs font-mono text-slate-400 space-y-1">
                  <div className="text-emerald-500/70 flex items-center justify-end gap-1"><DollarSign className="w-3 h-3"/> IN: +RD${dailyIncome.toLocaleString('en-US')}</div>
                  <div className="text-red-500/70 flex items-center justify-end gap-1"><DollarSign className="w-3 h-3"/> OUT: -RD${dailyExpense.toLocaleString('en-US')}</div>
               </div>
            </div>

            {/* Rollover Tasks Toggle */}
            <div className="col-span-2 bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center hover:border-slate-700 transition-colors">
               <div className="flex items-center gap-3">
                  <div className="bg-slate-850 p-2 rounded-xl text-amber-500">
                     <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Planificación de Tareas</span>
                     <span className="text-[10px] text-slate-500">Mover pendientes de hoy a mañana al cerrar</span>
                  </div>
               </div>
               <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                     type="checkbox" 
                     checked={rolloverTasks} 
                     onChange={e => setRolloverTasks(e.target.checked)} 
                     className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-850 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
               </label>
            </div>

            {/* ARIA Insight */}
            <div className="col-span-2">
              <AriaInsightBadge
                insight={ariaInsight}
                isLoading={ariaLoading}
                error={ariaError}
                title="Análisis ARIA"
              />
            </div>

         </div>

         {/* FOOTER ACTIONS */}
         <div className="relative z-10 p-6 pt-0 flex flex-col gap-2">
            <div className="flex gap-2">
               <button 
                  onClick={handleCloseBusinessDay} 
                  className="flex-1 py-3 bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-slate-900 border border-amber-500/20 rounded-xl font-black text-[10px] uppercase tracking-wider transition-all"
                  title="Mueve tus tareas pendientes de hoy para mañana y cierra la jornada de trabajo"
               >
                  Cerrar Jornada
               </button>
               <button 
                  onClick={handleConfirmEndDay} 
                  className={`flex-[2] text-black py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg transition-all active:scale-95 hover:scale-[1.01] ${percentage >= 90 ? 'bg-yellow-400 hover:bg-yellow-300' : percentage >= 60 ? 'bg-blue-500 hover:bg-blue-400 text-white' : 'bg-red-500 hover:bg-red-400 text-white'}`}
               >
                  Cerrar Día
               </button>
            </div>
            <button onClick={onCancel} className="w-full py-2 text-[10px] font-bold text-slate-500 hover:text-slate-300 rounded-xl transition-colors">
               VOLVER
            </button>
         </div>
      </div>
    </div>
  );
};
