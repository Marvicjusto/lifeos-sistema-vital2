
import React, { useState } from 'react';
import { X, Calendar, Repeat, Check, CalendarDays, Ban } from 'lucide-react';
import { SimpleTaskItem, RecurrenceConfig } from '../../../types';

interface TaskEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: SimpleTaskItem | null;
  onSave: (taskId: string, updates: Partial<SimpleTaskItem>) => void;
}

const DAYS = [
  { label: 'D', value: 0 },
  { label: 'L', value: 1 },
  { label: 'M', value: 2 },
  { label: 'M', value: 3 },
  { label: 'J', value: 4 },
  { label: 'V', value: 5 },
  { label: 'S', value: 6 },
];

export const TaskEditorModal: React.FC<TaskEditorModalProps> = ({ isOpen, onClose, task, onSave }) => {
  const [text, setText] = useState(task?.text ?? '');
  const [recurrenceType, setRecurrenceType] = useState<'NONE' | 'DAILY' | 'SPECIFIC'>(
    task?.recurrence?.type ?? 'NONE'
  );
  const [selectedDays, setSelectedDays] = useState<number[]>(task?.recurrence?.days ?? []);

  if (!isOpen || !task) return null;

  const toggleDay = (dayIndex: number) => {
    if (selectedDays.includes(dayIndex)) {
      setSelectedDays(selectedDays.filter(d => d !== dayIndex));
    } else {
      setSelectedDays([...selectedDays, dayIndex]);
    }
    // Auto switch to specific if interacting with days
    if (recurrenceType !== 'SPECIFIC') setRecurrenceType('SPECIFIC');
  };

  const handleSave = () => {
    if (!text.trim()) return;

    let newRecurrence: RecurrenceConfig | undefined;
    
    if (recurrenceType === 'DAILY') {
        newRecurrence = { type: 'DAILY', days: [0,1,2,3,4,5,6] };
    } else if (recurrenceType === 'SPECIFIC') {
        // If specific but all days selected, treat as daily
        if (selectedDays.length === 7) {
            newRecurrence = { type: 'DAILY', days: [0,1,2,3,4,5,6] };
        } else if (selectedDays.length > 0) {
            newRecurrence = { type: 'SPECIFIC', days: selectedDays.sort() };
        } else {
            // If specific but no days, treat as NONE
            newRecurrence = undefined;
        }
    }

    onSave(task.id, { text, recurrence: newRecurrence });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden animate-[pop_0.2s_ease-out]" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Edit2Icon className="w-4 h-4 text-indigo-500" /> Configurar Táctica
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
        </div>

        <div className="p-6 space-y-6">
            
            {/* Text Input */}
            <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block">Nombre de la Misión</label>
                <input 
                    autoFocus
                    className="w-full text-lg font-bold text-slate-800 border-b-2 border-slate-200 focus:border-indigo-500 outline-none py-2 bg-transparent transition-colors placeholder:text-slate-300"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Describir acción..."
                    onKeyDown={e => e.key === 'Enter' && handleSave()}
                />
            </div>

            {/* Recurrence Selector */}
            <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-3 block">Frecuencia de Repetición</label>
                
                <div className="grid grid-cols-3 gap-2 mb-4">
                    <button 
                        onClick={() => setRecurrenceType('NONE')}
                        className={`py-3 rounded-xl flex flex-col items-center gap-1 border-2 transition-all ${recurrenceType === 'NONE' ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                    >
                        <Ban className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Única</span>
                    </button>
                    <button 
                        onClick={() => setRecurrenceType('DAILY')}
                        className={`py-3 rounded-xl flex flex-col items-center gap-1 border-2 transition-all ${recurrenceType === 'DAILY' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                    >
                        <Repeat className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Diaria</span>
                    </button>
                    <button 
                        onClick={() => setRecurrenceType('SPECIFIC')}
                        className={`py-3 rounded-xl flex flex-col items-center gap-1 border-2 transition-all ${recurrenceType === 'SPECIFIC' ? 'border-amber-500 bg-amber-50 text-amber-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                    >
                        <CalendarDays className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Días</span>
                    </button>
                </div>

                {/* Day Selector (Visible if not NONE) */}
                <div className={`transition-all duration-300 overflow-hidden ${recurrenceType === 'NONE' ? 'max-h-0 opacity-0' : 'max-h-20 opacity-100'}`}>
                    <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-100">
                        {DAYS.map(day => {
                            const isSelected = recurrenceType === 'DAILY' || (recurrenceType === 'SPECIFIC' && selectedDays.includes(day.value));
                            return (
                                <button 
                                    key={day.value}
                                    onClick={() => toggleDay(day.value)}
                                    disabled={recurrenceType === 'DAILY'}
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black transition-all ${isSelected ? 'bg-slate-800 text-white shadow-md' : 'text-slate-300 hover:bg-slate-200'}`}
                                >
                                    {day.label}
                                </button>
                            )
                        })}
                    </div>
                    <div className="text-center mt-2 text-[10px] font-medium text-slate-400">
                        {recurrenceType === 'DAILY' ? 'Se reinicia automáticamente cada mañana.' : 'Se reinicia solo los días marcados.'}
                    </div>
                </div>
            </div>

            <button 
                onClick={handleSave}
                className="w-full py-4 bg-slate-900 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 hover:bg-black"
            >
                <Check className="w-4 h-4" /> Guardar Cambios
            </button>

        </div>
      </div>
    </div>
  );
};

const Edit2Icon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
);
