
import React, { useState } from 'react';
import { DailyHabit } from '../../types';
import { Zap, Brain, Users, PenTool, Heart, Coffee, Book, Dumbbell, Briefcase, Music, Moon, Sun, Star, Edit2, CheckSquare, Trash2, Plus } from 'lucide-react';
import { SoundService } from '../../services/soundService';
import { ConfettiService } from '../../services/confettiService';

interface HabitListProps {
  habits: DailyHabit[];
  onToggleCheck: (habitId: string, itemIndex: number, clientX: number, clientY: number) => void;
  onEditHabit: (habitId: string, newLabel: string, newChecklist: { label: string; completed: boolean }[], newIcon?: string) => void;
  onAddHabit: () => void;
  onDeleteHabit: (id: string) => void;
  isConfigMode: boolean;
  updateIdentity: (amount: number) => void;
}

const HABIT_ICONS: {[key: string]: React.ElementType} = {
  VITALITY: Zap, ORG: Brain, TRIBE: Users, MANGA: PenTool,
  HEART: Heart, COFFEE: Coffee, BOOK: Book, GYM: Dumbbell,
  WORK: Briefcase, MUSIC: Music, MOON: Moon, SUN: Sun, STAR: Star
};

export const HabitList: React.FC<HabitListProps> = ({ habits, onToggleCheck, onEditHabit, onAddHabit, onDeleteHabit, isConfigMode, updateIdentity }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Local edit state
  const [editLabel, setEditLabel] = useState('');
  const [editChecklist, setEditChecklist] = useState<{ label: string; completed: boolean }[]>([]);
  const [editIcon, setEditIcon] = useState('VITALITY');

  const startEditing = (habit: DailyHabit) => {
    setEditingId(habit.id);
    setEditLabel(habit.label);
    setEditChecklist([...habit.checklist]);
    setEditIcon(habit.icon || 'VITALITY');
    setExpandedId(habit.id);
  };

  const saveEditing = () => {
    if (editingId) {
      const cleanChecklist = editChecklist.filter(item => item.label.trim() !== '');
      onEditHabit(editingId, editLabel, cleanChecklist, editIcon);
      setEditingId(null);
    }
  };

  const addSubTask = () => setEditChecklist([...editChecklist, { label: '', completed: false }]);
  const removeSubTask = (idx: number) => setEditChecklist(editChecklist.filter((_, i) => i !== idx));

  const getIconComponent = (iconName: string) => {
    const Icon = HABIT_ICONS[iconName] || Zap;
    return <Icon className="w-4 h-4" />;
  };

  const getTheme = (iconName: string, active: boolean) => {
    if (!active) return { border: 'border-slate-800/10', bg: 'bg-white', iconBg: 'bg-slate-100', iconColor: 'text-slate-400', barColor: 'bg-slate-200' };
    return { border: 'border-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.2)]', bg: 'bg-indigo-50', iconBg: 'bg-indigo-500', iconColor: 'text-white', barColor: 'bg-gradient-to-r from-indigo-400 to-purple-400' };
  };

  return (
    <div className="space-y-3 overflow-y-auto pr-1 custom-scrollbar flex-1">
      {habits.map(habit => {
        const isExpanded = expandedId === habit.id;
        const isEditing = editingId === habit.id;
        const completedCount = habit.checklist.filter(c => c.completed).length;
        const totalCount = habit.checklist.length;
        const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
        const isFullyComplete = completedCount === totalCount && totalCount > 0;
        
        let theme = getTheme(habit.icon, progress > 0);
        if (isFullyComplete) { theme.border = 'border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)] ring-1 ring-indigo-300'; }

        return (
          <div key={habit.id} className={`rounded-xl border-2 transition-all duration-300 overflow-hidden shadow-sm ${theme.border} ${theme.bg}`}>
              <div className="p-3 cursor-pointer" onClick={() => !isEditing && setExpandedId(isExpanded ? null : habit.id)}>
                <div className="flex items-center gap-3 mb-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm ${theme.iconBg} ${theme.iconColor}`}>{getIconComponent(habit.icon)}</div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                          {isEditing ? (
                            <input value={editLabel} onClick={(e) => e.stopPropagation()} onChange={(e) => setEditLabel(e.target.value)} className="bg-white border border-slate-300 rounded px-1 py-0.5 text-xs font-bold w-full"/>
                          ) : (<h4 className="font-bold text-xs uppercase tracking-wide text-slate-700">{habit.label}</h4>)}
                          <span className="text-[9px] font-mono font-bold text-slate-400">{Math.round(progress)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full transition-all duration-500 shadow-[0_0_10px_rgba(255,255,255,0.5)] ${theme.barColor}`} style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                    {isConfigMode && !isEditing && (
                      <div className="flex gap-1">
                         <button onClick={(e) => { e.stopPropagation(); startEditing(habit); }} className="text-slate-400 hover:text-indigo-600 p-1 bg-slate-100 hover:bg-indigo-50 rounded"><Edit2 className="w-3 h-3" /></button>
                         <button onClick={(e) => { e.stopPropagation(); onDeleteHabit(habit.id); }} className="text-slate-400 hover:text-red-600 p-1 bg-slate-100 hover:bg-red-50 rounded"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    )}
                </div>
              </div>

              {(isExpanded || isEditing) && (
                <div className="bg-white/60 border-t border-slate-200/50 p-3 space-y-2 backdrop-blur-sm animate-fade-in">
                  {isEditing && (
                     <div className="mb-4 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Cambiar Icono</label>
                        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                           {Object.keys(HABIT_ICONS).map(iconKey => {
                              const IconComp = HABIT_ICONS[iconKey];
                              return (
                                 <button key={iconKey} onClick={() => setEditIcon(iconKey)} className={`p-2 rounded-md transition-all ${editIcon === iconKey ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-100'}`}><IconComp className="w-4 h-4" /></button>
                              );
                           })}
                        </div>
                     </div>
                  )}

                  {isEditing && (
                    <div className="flex justify-between mb-2">
                        <div className="text-[9px] text-slate-400 italic self-center">Gestión en Ajustes</div>
                        <div className="flex gap-2">
                          <button onClick={saveEditing} className="px-3 py-1 bg-indigo-500 text-white text-[10px] font-bold rounded shadow-sm">GUARDAR</button>
                          <button onClick={() => setEditingId(null)} className="px-3 py-1 bg-slate-200 text-slate-500 text-[10px] font-bold rounded">CANCELAR</button>
                        </div>
                    </div>
                  )}

                  {(isEditing ? editChecklist : habit.checklist).map((item, idx) => (
                    <div key={idx} onClick={(e) => !isEditing && onToggleCheck(habit.id, idx, e.clientX, e.clientY)} className={`flex items-center gap-3 p-2 rounded-lg transition-all ${isEditing ? 'bg-slate-50' : 'hover:bg-slate-100 cursor-pointer group active:scale-[0.98]'}`}>
                        {isEditing ? (
                          <Trash2 onClick={() => removeSubTask(idx)} className="w-4 h-4 text-red-400 cursor-pointer shrink-0" />
                        ) : (
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all duration-300 ${item.completed ? 'bg-slate-800 border-slate-800 scale-125 shadow-md ring-4 ring-indigo-100 animate-dopamine-pop' : 'border-slate-300 group-hover:border-slate-400'}`}>
                              {item.completed && <CheckSquare className="w-3 h-3 text-white" />}
                          </div>
                        )}
                        {isEditing ? (
                          <input 
                            value={item.label} 
                            onChange={(e) => { const newList = [...editChecklist]; newList[idx].label = e.target.value; setEditChecklist(newList); }} 
                            className="flex-1 bg-transparent text-xs font-mono border-b border-dashed border-slate-300 focus:outline-none focus:border-indigo-500"
                            placeholder="Tarea..."
                            autoFocus={item.label === ''}
                          />
                        ) : (<span className={`text-xs font-mono font-medium transition-all ${item.completed ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{item.label}</span>)}
                    </div>
                  ))}
                  {isEditing && (
                    <button onClick={addSubTask} className="w-full py-2 bg-indigo-50 text-indigo-600 rounded border border-dashed border-indigo-200 text-[10px] font-bold flex items-center justify-center gap-1 mt-2 hover:bg-indigo-100 transition-colors"><Plus className="w-3 h-3" /> AGREGAR SUB-SISTEMA</button>
                  )}
                </div>
              )}
          </div>
        );
      })}
      {isConfigMode && (
         <button onClick={onAddHabit} className="w-full py-3 border-2 border-dashed border-indigo-200 text-indigo-400 rounded-xl text-xs font-bold hover:bg-indigo-50 hover:text-indigo-600 transition-colors mt-2 flex items-center justify-center gap-2"><Plus className="w-4 h-4"/> CREAR NUEVO HÁBITO</button>
      )}
    </div>
  );
};
