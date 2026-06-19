
import React, { useState } from 'react';
import { ListTodo, Lock, CheckCircle2, Trash2, Plus, X } from 'lucide-react';
import { ConquestLevel, Milestone, SubTask } from '../../types';
import { MathBrain } from '../../services/mathBrain';
import { SoundService } from '../../services/soundService';

interface GoalTasksProps {
  level: ConquestLevel;
  activeMilestone: Milestone | null;
  isGlobalLocked: boolean;
  onUpdateLevel: (updatedLevel: ConquestLevel) => void;
  onEarnPoints?: (amount: number) => void;
}

export const GoalTasks: React.FC<GoalTasksProps> = ({ level, activeMilestone, isGlobalLocked, onUpdateLevel, onEarnPoints }) => {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!activeMilestone) {
     return (<div className="text-center py-20"><div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20"><CheckCircle2 className="w-12 h-12 text-emerald-500" /></div><h3 className="text-2xl font-black text-white uppercase tracking-tight">¡Fase Completada!</h3><p className="text-slate-400 text-sm mt-3 font-medium">Selecciona o crea otra fase en el Mapa de Ruta.</p></div>);
  }

  const handleToggleSubTask = (milestoneId: string, taskId: string) => {
    if (isGlobalLocked) {
       SoundService.play('ERROR');
       alert("⚠️ MODO BLOQUEADO: Completa los requisitos para marcar como hecho.");
       return;
    }

    SoundService.play('CLICK');
    
    const newMilestones = level.milestones.map(m => {
      if (m.id === milestoneId && m.subTasks) {
        return {
          ...m,
          subTasks: m.subTasks.map(t => {
             if (t.id === taskId) {
                const isNowDone = !t.completed;
                if (onEarnPoints) onEarnPoints(isNowDone ? 1 : -1); 
                return { ...t, completed: isNowDone };
             }
             return t;
          })
        };
      }
      return m;
    });

    onUpdateLevel({ ...level, milestones: newMilestones });
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim() || !activeMilestone) return;

    SoundService.play('CLICK');
    const newTask: SubTask = {
      id: `t-${Date.now()}`,
      title: newTaskTitle,
      completed: false,
      priority: 'MEDIUM'
    };

    const newMilestones = level.milestones.map(m => {
      if (m.id === activeMilestone.id) {
        return {
          ...m,
          subTasks: [...(m.subTasks || []), newTask]
        };
      }
      return m;
    });

    onUpdateLevel({ ...level, milestones: newMilestones });
    if (onEarnPoints) onEarnPoints(0.5); 
    
    setNewTaskTitle('');
    setIsAddingTask(false);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!activeMilestone) return;
     const newMilestones = level.milestones.map(m => {
      if (m.id === activeMilestone.id && m.subTasks) {
        return {
          ...m,
          subTasks: m.subTasks.filter(t => t.id !== taskId)
        };
      }
      return m;
    });
    onUpdateLevel({ ...level, milestones: newMilestones });
  };

  const milestoneIndex = level.milestones.findIndex(m => m.id === activeMilestone.id);
  const isMilestoneLocked = MathBrain.isLocked(
    { id: activeMilestone.id, prerequisiteId: activeMilestone.prerequisiteId },
    level.milestones.map(mil => ({ id: mil.id, isCompleted: mil.completed })),
    milestoneIndex
  );

  return (
    <div className="space-y-6 pb-20 max-w-2xl mx-auto relative">
       
       <div className={`bg-indigo-900/30 border border-indigo-500/30 p-6 rounded-2xl mb-8 flex items-center gap-4 relative overflow-hidden ${isGlobalLocked ? 'grayscale opacity-50' : ''}`}>
          <div className="absolute top-0 right-0 p-3 opacity-20"><ListTodo className="w-24 h-24 rotate-12" /></div>
          <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center text-2xl relative z-10">{activeMilestone.emoji}</div>
          <div className="relative z-10">
             <h3 className="text-xs font-mono font-bold text-indigo-300 uppercase mb-1 tracking-wide">
                {activeMilestone.completed ? 'Fase Completada' : isMilestoneLocked ? 'Fase Bloqueada' : 'Fase en Edición'}
             </h3>
             <p className="text-xl font-bold text-white">{activeMilestone.title}</p>
          </div>
       </div>

       {/* LOCKED OVERLAY FOR TASKS */}
       {isMilestoneLocked && !isGlobalLocked && (
          <div className="absolute inset-0 top-32 bg-slate-900/80 z-20 flex flex-col items-center justify-center rounded-xl backdrop-blur-sm border-2 border-slate-700/50">
             <div className="bg-slate-800 p-6 rounded-full shadow-2xl mb-4 border border-slate-600">
                <Lock className="w-12 h-12 text-slate-400" />
             </div>
             <h4 className="text-lg font-black text-slate-300 uppercase tracking-widest">Acceso Denegado</h4>
             <p className="text-sm text-slate-500 font-medium mt-2">Completa la fase anterior para desbloquear.</p>
          </div>
       )}

       <div className={`transition-opacity duration-300 ${isMilestoneLocked ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
          {activeMilestone.subTasks && activeMilestone.subTasks.length > 0 ? (
             <div className="space-y-3">
                {activeMilestone.subTasks.map(task => (
                   <div key={task.id} className={`group flex items-center gap-4 p-4 bg-slate-800 rounded-xl border-l-4 transition-all hover:bg-slate-750 ${task.completed ? 'border-emerald-500 opacity-60' : 'border-sys-accent shadow-lg'}`}>
                      <div onClick={() => handleToggleSubTask(activeMilestone.id, task.id)} className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer active:scale-90 ${task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : isGlobalLocked ? 'border-slate-600 cursor-not-allowed hover:border-red-500' : 'border-slate-500 hover:border-white'}`}>
                         {task.completed ? <CheckCircle2 className="w-4 h-4" /> : isGlobalLocked && <Lock className="w-3 h-3 text-slate-500"/>}
                      </div>
                      <span className={`text-base font-bold flex-1 ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</span>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-slate-600 hover:text-red-500 p-2 hover:bg-slate-900 rounded-lg transition-colors"><Trash2 className="w-5 h-5" /></button>
                   </div>
                ))}
             </div>
          ) : (
             <div className="text-center py-16 text-slate-500 border-2 border-dashed border-slate-700 rounded-2xl">
                <ListTodo className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-bold">Sin misiones activas.</p>
             </div>
          )}
          
          <div className="mt-6">
             {isAddingTask ? (
                <div className="bg-slate-800 border-2 border-sys-accent p-4 rounded-xl shadow-xl animate-fade-in flex gap-3 items-center">
                   <input autoFocus type="text" placeholder="Nueva misión..." className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm font-bold text-white focus:border-sys-accent outline-none transition-colors" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddTask()} />
                   <button onClick={handleAddTask} className="bg-sys-accent text-white p-3 rounded-lg hover:bg-sky-500 transition-colors shadow-lg"><Plus className="w-5 h-5" /></button>
                   <button onClick={() => setIsAddingTask(false)} className="text-slate-500 hover:text-white p-3"><X className="w-5 h-5" /></button>
                </div>
             ) : (
                !isMilestoneLocked && (
                   <button onClick={() => setIsAddingTask(true)} className="w-full py-4 bg-slate-800 rounded-xl text-slate-400 text-xs font-black uppercase tracking-widest hover:bg-slate-700 hover:text-white transition-colors flex items-center justify-center gap-2 shadow-sm">
                      <Plus className="w-5 h-5" /> Nueva Misión
                   </button>
                )
             )}
          </div>
       </div>
    </div>
  );
};
