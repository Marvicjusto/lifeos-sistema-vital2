import React from 'react';
import { SimpleTaskBlock } from '../../types';
import { CheckSquare, Square, ListTodo } from 'lucide-react';

interface TasksPreviewWidgetProps {
  taskBlocks: SimpleTaskBlock[];
  isCompact?: boolean;
}

export const TasksPreviewWidget: React.FC<TasksPreviewWidgetProps> = ({ taskBlocks, isCompact }) => {
  const todayBlocks = taskBlocks.filter(b => b.section === 'TODAY');
  const allTasks = todayBlocks.flatMap(b => b.tasks.map(t => ({ ...t, blockTitle: b.title })));
  const completedCount = allTasks.filter(t => t.isCompleted).length;
  const totalCount = allTasks.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const pendingTasks = allTasks.filter(t => !t.isCompleted).slice(0, 6);
  const allDone = totalCount > 0 && completedCount === totalCount;

  // --- COMPACT (mini widget) ---
  if (isCompact) {
    return (
      <div className={`h-full w-full rounded-2xl flex flex-col p-4 bg-white border shadow-sm relative overflow-hidden transition-all ${allDone && totalCount > 0 ? 'border-emerald-300 shadow-emerald-100' : 'border-slate-200'}`}>
        {allDone && totalCount > 0 && <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-60" />}
        <div className="relative z-10 h-full flex items-center gap-3">
          {/* Ring progress */}
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
              <path
                className={allDone ? 'text-emerald-500' : 'text-amber-400'}
                strokeDasharray={`${progress}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="currentColor" strokeWidth="4"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-black text-slate-700">{progress}%</span>
            </div>
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tareas</span>
            <div className="text-sm font-black text-slate-800 leading-tight">{completedCount}<span className="text-slate-400 font-medium">/{totalCount}</span></div>
            {allDone && totalCount > 0
              ? <span className="text-[9px] text-emerald-600 font-bold bg-emerald-100 px-1.5 py-0.5 rounded w-fit mt-0.5">¡Todo listo!</span>
              : totalCount > 0 && <span className="text-[9px] text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded w-fit mt-0.5">{totalCount - completedCount} pendientes</span>
            }
          </div>
        </div>
      </div>
    );
  }

  // --- FULL VIEW ---
  return (
    <div className={`p-5 rounded-xl relative overflow-hidden flex flex-col h-full transition-all duration-200 glass-panel ${allDone && totalCount > 0 ? 'border-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.15)]' : 'border-slate-300 bg-slate-50/50'}`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${allDone && totalCount > 0 ? 'bg-emerald-500' : totalCount > 0 ? 'bg-amber-400' : 'bg-slate-300'}`} />
          <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Tareas de Hoy</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-500">{completedCount}/{totalCount}</span>
          {allDone && totalCount > 0 && (
            <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wide">¡Hecho!</span>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {totalCount > 0 && (
        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden mb-4">
          <div
            className={`h-full rounded-full transition-all duration-700 ${allDone ? 'bg-emerald-500' : 'bg-amber-400'} ${
              progress === 0 ? 'w-0' : progress <= 10 ? 'w-[10%]' : progress <= 20 ? 'w-1/5' : progress <= 25 ? 'w-1/4' : progress <= 33 ? 'w-1/3' : progress <= 50 ? 'w-1/2' : progress <= 66 ? 'w-2/3' : progress <= 75 ? 'w-3/4' : progress <= 90 ? 'w-[90%]' : 'w-full'
            }`}
          />
        </div>
      )}

      {/* Task list */}
      <div className="flex flex-col gap-1.5 flex-1 overflow-y-auto no-scrollbar">
        {totalCount === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-1">
              <ListTodo className="w-6 h-6 text-slate-300" />
            </div>
            <p className="text-sm font-bold text-slate-400">Sin tareas hoy</p>
          </div>
        )}

        {allDone && totalCount > 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
            <div className="text-3xl mb-1">🎉</div>
            <p className="text-sm font-black text-emerald-700">¡Todo completado!</p>
            <p className="text-xs text-slate-400">{totalCount} tareas finalizadas</p>
          </div>
        )}

        {!allDone && pendingTasks.map(task => (
          <div key={task.id} className="flex items-start gap-2.5 py-1.5 border-b border-slate-100 last:border-0 group">
            <Square className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 mt-0.5 group-hover:text-amber-400 transition-colors" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-700 leading-tight truncate">{task.text}</p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5">{task.blockTitle}</p>
            </div>
          </div>
        ))}

        {allTasks.filter(t => !t.isCompleted).length > 6 && (
          <p className="text-[10px] text-slate-400 text-center pt-1">+{allTasks.filter(t => !t.isCompleted).length - 6} más pendientes</p>
        )}

        {/* Completed tasks at bottom */}
        {!allDone && completedCount > 0 && (
          <div className="mt-1 pt-1 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <CheckSquare className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] text-slate-400">{completedCount} completada{completedCount !== 1 ? 's' : ''}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
