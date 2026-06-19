
import React, { useState } from 'react';
import { Plus, Flag, Trash2, CheckCircle2, Lock, ChevronUp, ChevronDown, AlertOctagon, Calendar, Edit2, ListTodo } from 'lucide-react';
import { ConquestLevel, Milestone } from '../../types';
import { MathBrain } from '../../services/mathBrain';
import { SoundService } from '../../services/soundService';
import { ConfettiService } from '../../services/confettiService';

interface GoalRoadmapProps {
  level: ConquestLevel;
  isGlobalLocked: boolean;
  onUpdateLevel: (updatedLevel: ConquestLevel) => void;
  onEarnPoints?: (amount: number) => void;
  onSelectMilestone: (mId: string) => void;
}

export const GoalRoadmap: React.FC<GoalRoadmapProps> = ({ level, isGlobalLocked, onUpdateLevel, onEarnPoints, onSelectMilestone }) => {
  const [isAddingMilestone, setIsAddingMilestone] = useState(false);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneEmoji, setNewMilestoneEmoji] = useState('🚩');

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    
    SoundService.play('SUCCESS');
    const newMilestone: Milestone = {
      id: `m-${Date.now()}`,
      title: newMilestoneTitle,
      description: 'Fase añadida manualmente.',
      emoji: newMilestoneEmoji,
      targetDate: Date.now() + (30 * 24 * 60 * 60 * 1000), 
      completed: false,
      type: 'ACHIEVEMENT',
      subTasks: []
    };

    onUpdateLevel({
      ...level,
      milestones: [...level.milestones, newMilestone]
    });
    
    if (onEarnPoints) onEarnPoints(0.5);

    setNewMilestoneTitle('');
    setIsAddingMilestone(false);
  };

  const handleDeleteMilestone = (e: React.MouseEvent, mId: string) => {
    e.stopPropagation();
    SoundService.play('CLICK');
    if (confirm("¿Confirmar eliminación de fase? Esta acción es destructiva.")) {
      SoundService.play('DAMAGE');
      onUpdateLevel({
        ...level,
        milestones: level.milestones.filter(m => m.id !== mId)
      });
    }
  };

  const handleMoveMilestone = (index: number, direction: 'UP' | 'DOWN', e: React.MouseEvent) => {
    e.stopPropagation();
    const newIndex = direction === 'UP' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= level.milestones.length) return;

    const newMilestones = [...level.milestones];
    const [movedItem] = newMilestones.splice(index, 1);
    newMilestones.splice(newIndex, 0, movedItem);

    onUpdateLevel({ ...level, milestones: newMilestones });
    SoundService.play('HOVER');
  };

  const handleToggleMilestone = (mId: string, idx: number, e: React.MouseEvent) => {
    e.stopPropagation(); 

    if (isGlobalLocked) {
       SoundService.play('ERROR');
       alert("⚠️ MODO BLOQUEADO: Completa los requisitos para marcar como hecho.");
       return;
    }

    const isLocked = MathBrain.isLocked(
      { id: mId, prerequisiteId: level.milestones[idx].prerequisiteId },
      level.milestones.map(m => ({ id: m.id, isCompleted: m.completed })),
      idx
    );

    if (isLocked) {
      SoundService.play('ERROR');
      alert("⚠️ CEREBRO MATEMÁTICO: Bloqueo activo. Completa la fase anterior.");
      return;
    }

    const newMilestones = level.milestones.map(m => 
      m.id === mId ? { ...m, completed: !m.completed } : m
    );

    const targetMilestone = newMilestones.find(m => m.id === mId);
    
    if (targetMilestone?.completed) {
       SoundService.play('SUCCESS');
       ConfettiService.miniBlast(e.clientX, e.clientY);
       if (onEarnPoints) onEarnPoints(5);
    } else {
       SoundService.play('CLICK');
       if (onEarnPoints) onEarnPoints(-5);
    }

    onUpdateLevel({ ...level, milestones: newMilestones });
  };

  const handleDateChange = (newDateStr: string, mId: string) => {
    const timestamp = new Date(newDateStr).getTime();
    if (!isNaN(timestamp)) {
      const newMilestones = level.milestones.map(m => 
          m.id === mId ? { ...m, targetDate: timestamp } : m
      );
      onUpdateLevel({ ...level, milestones: newMilestones });
    }
  };

  const getDaysRemaining = (timestamp: number) => {
     const diff = timestamp - Date.now();
     return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-8 relative pb-32 pl-4">
      <div className="absolute left-[2.2rem] top-4 bottom-4 w-0.5 bg-slate-800"></div>
      {level.milestones.map((m, idx) => {
        const daysRem = getDaysRemaining(m.targetDate);
        const isUrgent = daysRem < 5 && !m.completed;
        const isLocalLocked = MathBrain.isLocked({ id: m.id, prerequisiteId: m.prerequisiteId }, level.milestones.map(mil => ({ id: mil.id, isCompleted: mil.completed })), idx);
        const isCheckboxDisabled = isLocalLocked || isGlobalLocked;
        const totalTasks = m.subTasks?.length || 0;
        const completedTasks = m.subTasks?.filter(t => t.completed).length || 0;
        const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        return (
          <div key={m.id} className={`relative flex gap-8 group ${isLocalLocked ? 'opacity-50 grayscale' : 'opacity-100'}`}>
             <div onClick={(e) => !isCheckboxDisabled && handleToggleMilestone(m.id, idx, e)} className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center border-4 z-10 cursor-pointer transition-all shadow-xl active:scale-90 ${m.completed ? 'border-emerald-500 bg-emerald-900/50 text-emerald-400 animate-[pop_0.3s_ease-out]' : isCheckboxDisabled ? 'border-slate-700 bg-slate-800 text-slate-600 cursor-not-allowed hover:border-red-500 hover:text-red-500' : isUrgent ? 'border-red-500 bg-red-900/20 text-red-500 animate-pulse' : 'border-sys-accent bg-slate-900 text-sys-accent hover:scale-110 hover:shadow-sys-accent/20'}`}>
               {m.completed ? <CheckCircle2 className="w-6 h-6" /> : isCheckboxDisabled ? <Lock className="w-5 h-5" /> : <span className="text-xl">{m.emoji}</span>}
             </div>
             <div onClick={() => onSelectMilestone(m.id)} className={`flex-1 bg-slate-800 p-6 rounded-2xl border shadow-lg transition-all relative overflow-hidden group/card 
                ${isUrgent ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-slate-700'}
                ${isLocalLocked ? 'border-dashed border-slate-600 cursor-not-allowed' : 'hover:border-sys-accent/50 cursor-pointer'}
             `}>
               {isLocalLocked && (
                  <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center z-20 backdrop-blur-[1px]">
                     <div className="flex items-center gap-2 bg-slate-800 border border-slate-600 px-3 py-1.5 rounded-lg text-slate-400 text-xs font-bold uppercase tracking-wider">
                        <Lock className="w-3 h-3" /> Bloqueado por Fase Previa
                     </div>
                  </div>
               )}

                <div className="flex justify-between items-start mb-3 relative z-10">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className={`font-bold text-lg tracking-tight ${m.completed ? 'text-emerald-400' : isUrgent ? 'text-red-400' : 'text-white'}`}>
                        {m.title}
                      </h4>
                      {isLocalLocked && (
                        <span className="text-[10px] bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded">FUTURO</span>
                      )}
                    </div>
                    {isUrgent && (
                      <div className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded inline-block mt-1 animate-pulse">
                        ¡CRÍTICO!
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-1">
                    <div className="flex flex-col mr-2">
                      <button 
                        onClick={(e) => handleMoveMilestone(idx, 'UP', e)} 
                        disabled={idx === 0} 
                        className="text-slate-500 hover:text-white disabled:opacity-30 p-0.5"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={(e) => handleMoveMilestone(idx, 'DOWN', e)} 
                        disabled={idx === level.milestones.length - 1} 
                        className="text-slate-500 hover:text-white disabled:opacity-30 p-0.5"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>
                    <button 
                      onClick={(e) => handleDeleteMilestone(e, m.id)} 
                      className="text-slate-600 hover:text-red-500 hover:bg-red-500/10 p-2 rounded transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-400 leading-relaxed mb-4 font-medium relative z-10">
                  {m.description}
                </p>

                {totalTasks > 0 && (
                  <div className="mb-4 relative z-10">
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">
                      <span>Progreso Táctico</span>
                      <span>{Math.round(progressPercent)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${m.completed ? 'bg-emerald-500' : 'bg-sys-accent'}`} 
                        style={{ width: `${progressPercent}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center mt-3 border-t border-slate-700/50 pt-4 relative z-10">
                  <div className="relative group cursor-pointer w-fit min-w-[140px]" onClick={(e) => e.stopPropagation()}>
                    <div className={`flex items-center gap-2 text-xs font-bold bg-slate-900 border px-4 py-2 rounded-lg transition-colors pointer-events-none w-full ${isUrgent ? 'text-red-400 border-red-900' : 'text-slate-400 border-slate-700'}`}>
                      {isUrgent ? <AlertOctagon className="w-4 h-4"/> : <Calendar className="w-4 h-4" />}
                      <span className="font-mono">
                        {m.completed ? 'COMPLETADO' : daysRem < 0 ? `VENCIDO (${Math.abs(daysRem)}d)` : `${daysRem} Días`}
                      </span>
                      <Edit2 className="w-3 h-3 opacity-50 ml-auto" />
                    </div>
                    <input 
                      type="date" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" 
                      value={new Date(m.targetDate).toISOString().split('T')[0]} 
                      onChange={(e) => handleDateChange(e.target.value, m.id)} 
                    />
                  </div>

                  {totalTasks > 0 ? (
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-bold bg-slate-900 border border-slate-700 px-3 py-2 rounded-lg">
                      <ListTodo className="w-4 h-4" />
                      <span>{completedTasks}/{totalTasks}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                      <Plus className="w-3 h-3" /> Añadir Tareas
                    </div>
                  )}
                </div>
             </div>
          </div>
        );
      })}
      
      {/* ADD MILESTONE */}
      <div className="pl-[4.5rem]">
        {isAddingMilestone ? (
           <div className="bg-slate-800 border-2 border-sys-accent p-6 rounded-2xl shadow-xl animate-fade-in relative">
             <div className="absolute -left-6 top-8 w-4 h-0.5 bg-sys-accent"></div>
             <h4 className="text-xs font-black text-sys-accent mb-4 uppercase tracking-widest flex items-center gap-2"><Flag className="w-4 h-4"/> Nueva Fase</h4>
             <input autoFocus type="text" placeholder="Título de la fase..." className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-base font-bold mb-4 text-white focus:border-sys-accent outline-none transition-colors" value={newMilestoneTitle} onChange={e => setNewMilestoneTitle(e.target.value)} />
             <div className="flex gap-3 mb-6">{['🚩', '🚀', '💰', '🏠', '🎓', '💪', '⚔️', '🔮'].map(emoji => (<button key={emoji} onClick={() => setNewMilestoneEmoji(emoji)} className={`w-10 h-10 flex items-center justify-center rounded-lg border-2 text-xl transition-all ${newMilestoneEmoji === emoji ? 'bg-sys-accent text-white border-sys-accent scale-110' : 'bg-slate-900 border-slate-700 hover:border-slate-50'}`}>{emoji}</button>))}</div>
             <div className="flex gap-3"><button onClick={handleAddMilestone} className="flex-1 bg-sys-accent hover:bg-sky-500 text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-colors shadow-lg shadow-sys-accent/20">GUARDAR</button><button onClick={() => setIsAddingMilestone(false)} className="px-6 bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors hover:bg-slate-600">CANCELAR</button></div>
           </div>
        ) : (
           <button onClick={() => setIsAddingMilestone(true)} className="w-full py-6 border-2 border-dashed border-slate-600 bg-slate-800/30 rounded-2xl text-slate-400 text-sm font-bold hover:border-sys-accent hover:text-sys-accent hover:bg-sys-accent/10 transition-all flex items-center justify-center gap-3 group"><Plus className="w-6 h-6 group-hover:scale-110 transition-transform" /> <span className="uppercase tracking-widest">Añadir Fase / Hito Final</span></button>
        )}
      </div>
    </div>
  );
};
