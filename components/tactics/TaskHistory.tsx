
import React from 'react';
import { Archive, Trash2, RotateCcw, Check, Ghost, ArrowLeft } from 'lucide-react';
import { SimpleTaskItem } from '../../types';

interface TaskHistoryProps {
  completedTasks: SimpleTaskItem[];
  onUncompleteTask: (id: string) => void;
  onClearHistory: () => void;
  onBack: () => void;
}

export const TaskHistory: React.FC<TaskHistoryProps> = ({ completedTasks, onUncompleteTask, onClearHistory, onBack }) => {
  return (
    <div className="animate-fade-in max-w-3xl mx-auto space-y-6">
        <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 bg-white text-slate-400 hover:text-slate-700 rounded-xl border border-slate-100 shadow-sm transition-all" title="Volver"><ArrowLeft className="w-4 h-4" /></button>
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl"><Archive className="w-6 h-6" /></div>
                <div><h3 className="text-lg font-black text-emerald-800 uppercase tracking-widest">Bitácora de Ejecución</h3><p className="text-xs font-bold text-emerald-600/70">Misiones completadas: {completedTasks.length}</p></div>
            </div>
            <button onClick={onClearHistory} className="px-6 py-3 bg-white text-red-400 font-bold text-xs rounded-xl shadow-sm hover:text-red-500 hover:shadow-md transition-all flex items-center gap-2 border border-red-100"><Trash2 className="w-4 h-4"/> Purgar Historial</button>
        </div>

        <div className="space-y-3">
            {completedTasks.length > 0 ? completedTasks.map(task => (
                <div key={task.id} className="group relative bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                    <div onClick={() => onUncompleteTask(task.id)} className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center cursor-pointer transition-all hover:bg-indigo-50 hover:text-indigo-500 group/icon" title="Restaurar Tarea">
                        <div className="group-hover/icon:hidden"><Check className="w-5 h-5" /></div>
                        <div className="hidden group-hover/icon:block animate-[spin_0.3s_ease-out]"><RotateCcw className="w-5 h-5" /></div>
                    </div>
                    <div>
                        <div className="font-bold text-slate-700 text-sm line-through decoration-slate-300 decoration-2">{task.text}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-1"><span className="opacity-50">📂</span> {task.blockTitle || 'General'}</div>
                    </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-300 font-bold bg-slate-50 px-2 py-1 rounded-lg">{new Date(task.completedAt || 0).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                </div>
            )) : (
                <div className="text-center py-20 opacity-50"><Ghost className="w-12 h-12 mx-auto mb-2 text-slate-300" /><p className="text-sm font-bold text-slate-400">El archivo está vacío.</p></div>
            )}
        </div>
    </div>
  );
};
