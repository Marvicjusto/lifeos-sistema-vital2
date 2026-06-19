
import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, Plus, CalendarDays, Repeat, Ban, Bookmark, FolderOpen, ChevronDown, ChevronUp, BookmarkPlus, Palette, Smile, Layers, ListChecks, Copy, CheckCheck, Clock, Flag, AlarmClock, Zap, Sparkles, Globe } from 'lucide-react';
import { SimpleTaskBlock, SimpleTaskItem, TaskCategoryDef, RecurrenceConfig, TaskPreset, TacticStage } from '../../../types';
import { parseTaskPromptWithAI, AIPlanResult } from '../../../services/geminiService';
import { SoundService } from '../../../services/soundService';

interface TacticBlockEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: SimpleTaskBlock | null;
  taskCategories: TaskCategoryDef[];
  AVAILABLE_ICONS: any;
  onSave: (blockId: string, title: string, category: string, icon: string, color: string, tasks: SimpleTaskItem[], dueDate?: number, stages?: TacticStage[]) => void;
  onDeleteBlock: (blockId: string) => void;
  onSaveAsPreset?: (title: string, category: string, iconKey: string, color: string, tasks: string[]) => void;
  presets?: TaskPreset[];
  onApplyPreset?: (presetId: string, blockId: string) => void;
  onDeletePreset?: (id: string) => void;
  onConvertToWebProject?: (blockId: string) => void;
}

const DAYS_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const formatTimer = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const TacticBlockEditorModal: React.FC<TacticBlockEditorModalProps> = ({
  isOpen, onClose, block, taskCategories, AVAILABLE_ICONS, onSave, onDeleteBlock,
  onSaveAsPreset, presets = [], onApplyPreset, onDeletePreset, onConvertToWebProject
}) => {
  const [title, setTitle] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('');
  const [localTasks, setLocalTasks] = useState<SimpleTaskItem[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [presetSaved, setPresetSaved] = useState(false);
  const [copying, setCopying] = useState(false);

  // Due date
  const [localDueDate, setLocalDueDate] = useState<string>('');

  // Stages
  const [localStages, setLocalStages] = useState<TacticStage[]>([]);
  const [stagesOpen, setStagesOpen] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [newStageHours, setNewStageHours] = useState('');
  const [expandedStageId, setExpandedStageId] = useState<string | null>(null);
  const [stageTaskInput, setStageTaskInput] = useState<{[stageId: string]: string}>({});
  
  // Multi-select assignment state
  const [assigningToGroup, setAssigningToGroup] = useState<{name: string, emoji: string, color: string} | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  // Preset section state
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [presetTab, setPresetTab] = useState<'LOAD' | 'SAVE'>('LOAD');
  const [presetNameDraft, setPresetNameDraft] = useState('');
  const [presetSelectionIds, setPresetSelectionIds] = useState<string[]>([]);
  const [isSavingMode, setIsSavingMode] = useState(false);

  // AI Panel states
  const [isAIActive, setIsAIActive] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPreview, setAiPreview] = useState<{
    tasks: { text: string; selected: boolean }[];
    stages: { name: string; emoji: string; allocatedHours: number; tasks: { text: string }[]; selected: boolean }[];
  } | null>(null);
  const [aiApiKey, setAiApiKey] = useState(() => {
    const saved = localStorage.getItem('GEMINI_CUSTOM_API_KEY');
    if (saved) return saved;
    const envKey = (process.env.GEMINI_API_KEY || '').trim();
    return envKey === 'PLACEHOLDER_API_KEY' ? '' : envKey;
  });

  const [isCreatingStage, setIsCreatingStage] = useState(false);

  // Initializer
  useEffect(() => {
    if (block && isOpen) {
      setTitle(block.title);
      setCategoryLabel(block.category);
      setLocalTasks([...block.tasks]);
      setLocalDueDate(block.dueDate ? new Date(block.dueDate).toISOString().split('T')[0] : '');
      setLocalStages(block.stages ? block.stages.map(s => ({ ...s, tasks: [...s.tasks] })) : []);
      // Reset states
      setPresetsOpen(false);
      setPresetTab('LOAD');
      setPresetNameDraft('');
      setPresetSelectionIds([]);
      setIsSavingMode(false);
      setPresetSaved(false);
      setAssigningToGroup(null);
      setSelectedTaskIds([]);
      setStagesOpen(false);
      setNewStageName('');
      setNewStageHours('');
      setExpandedStageId(null);
      setStageTaskInput({});
      // Reset AI states
      setIsAIActive(false);
      setAiPrompt('');
      setAiPreview(null);
      setAiError(null);
      // Reset group tool state
      setIsCreatingStage(false);
    }
  }, [block, isOpen]);

  if (!isOpen || !block) return null;

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError(null);
    SoundService.play('CLICK');

    try {
      const result = await parseTaskPromptWithAI(
        aiPrompt,
        [block],
        taskCategories,
        aiApiKey
      );
      
      const pBlock = result.blocks[0];
      const parsedTasks = pBlock ? pBlock.tasks.map(t => ({ text: t.text, selected: true })) : [];
      const parsedStages = pBlock && pBlock.stages ? pBlock.stages.map(s => ({
        name: s.name,
        emoji: s.emoji || '📋',
        allocatedHours: s.allocatedHours || 1,
        tasks: s.tasks.map(st => ({ text: st.text })),
        selected: true
      })) : [];

      if (parsedTasks.length === 0 && parsedStages.length === 0) {
        setAiError('No se encontraron tareas ni fases sugeridas en la respuesta de la IA. Por favor intenta con un prompt más descriptivo.');
        SoundService.play('DAMAGE');
      } else {
        setAiPreview({ tasks: parsedTasks, stages: parsedStages });
        SoundService.play('SUCCESS');
      }
    } catch (err: any) {
      setAiError(err?.message || 'Error al conectar con la IA. Asegúrate de que tu API Key sea válida.');
      SoundService.play('DAMAGE');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAISelection = () => {
    if (!aiPreview) return;
    const now = Date.now();

    // 1. Add selected tasks
    const newTasks: SimpleTaskItem[] = aiPreview.tasks
      .filter(t => t.selected)
      .map((t, idx) => ({
        id: `ai_t_${now}_${idx}`,
        text: t.text,
        isCompleted: false
      }));
    if (newTasks.length > 0) {
      setLocalTasks(prev => [...prev, ...newTasks]);
    }

    // 2. Add selected stages
    const newStages: TacticStage[] = aiPreview.stages
      .filter(s => s.selected)
      .map((s, idx) => ({
        id: `ai_stage_${now}_${idx}`,
        name: s.name,
        emoji: s.emoji,
        allocatedHours: s.allocatedHours,
        tasks: s.tasks.map((st, stIdx) => ({
          id: `ai_st_${now}_${idx}_${stIdx}`,
          text: st.text,
          isCompleted: false
        })),
        totalTimeSpent: 0,
        order: localStages.length + idx
      }));
    if (newStages.length > 0) {
      setLocalStages(prev => [...prev, ...newStages]);
    }

    SoundService.play('SUCCESS');
    setAiPreview(null);
    setAiPrompt('');
  };

  const handleSave = () => {
    const catDef = taskCategories.find(c => c.label === categoryLabel);
    const finalIcon = catDef ? catDef.iconKey : 'Briefcase';
    const finalColor = catDef ? catDef.color : 'indigo';
    const dueDate = localDueDate ? new Date(localDueDate + 'T23:59:59').getTime() : undefined;
    onSave(block.id, title, categoryLabel, finalIcon, finalColor, localTasks, dueDate, localStages);
    onClose();
  };

  // Stage helpers
  const handleAddStage = () => {
    if (!newStageName.trim()) return;
    const hours = parseFloat(newStageHours) || 1;
    const newStage: TacticStage = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: newStageName.trim(), allocatedHours: hours,
      tasks: [], totalTimeSpent: 0, order: localStages.length
    };
    setLocalStages(prev => [...prev, newStage]);
    setNewStageName('');
    setNewStageHours('');
  };

  const handleDeleteStage = (stageId: string) => {
    setLocalStages(prev => prev.filter(s => s.id !== stageId));
    if (expandedStageId === stageId) setExpandedStageId(null);
  };

  const handleAddStageTask = (stageId: string) => {
    const text = stageTaskInput[stageId]?.trim();
    if (!text) return;
    const newTask: SimpleTaskItem = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      text, isCompleted: false
    };
    setLocalStages(prev => prev.map(s =>
      s.id === stageId ? { ...s, tasks: [...s.tasks, newTask] } : s
    ));
    setStageTaskInput(prev => ({ ...prev, [stageId]: '' }));
  };

  const handleRemoveStageTask = (stageId: string, taskId: string) => {
    setLocalStages(prev => prev.map(s =>
      s.id === stageId ? { ...s, tasks: s.tasks.filter(t => t.id !== taskId) } : s
    ));
  };

  const handleUpdateStageHours = (stageId: string, val: string) => {
    const hours = parseFloat(val) || 0;
    setLocalStages(prev => prev.map(s => s.id === stageId ? { ...s, allocatedHours: hours } : s));
  };

  const toggleStageTaskRecurrence = (stageId: string, taskId: string) => {
    setLocalStages(prev => prev.map(s => {
      if (s.id !== stageId) return s;
      return {
        ...s,
        tasks: s.tasks.map(t => {
          if (t.id !== taskId) return t;
          const cur = (t.recurrence as any)?.type || 'NONE';
          let rec: RecurrenceConfig | undefined;
          if (cur === 'NONE') rec = { type: 'DAILY', days: [0,1,2,3,4,5,6] };
          else if (cur === 'DAILY') rec = { type: 'SPECIFIC', days: [1,2,3,4,5] };
          else rec = undefined;
          return { ...t, recurrence: rec };
        })
      };
    }));
  };

  const toggleStageTaskDay = (stageId: string, taskId: string, dayIdx: number) => {
    setLocalStages(prev => prev.map(s => {
      if (s.id !== stageId) return s;
      return {
        ...s,
        tasks: s.tasks.map(t => {
          if (t.id !== taskId || t.recurrence?.type !== 'SPECIFIC') return t;
          const days = t.recurrence.days || [];
          const newDays = days.includes(dayIdx) ? days.filter(d => d !== dayIdx) : [...days, dayIdx].sort();
          return { ...t, recurrence: { ...t.recurrence, days: newDays } };
        })
      };
    }));
  };

  const loadPresetIntoStage = (stageId: string, preset: TaskPreset) => {
    const now = Date.now();
    const newTasks: SimpleTaskItem[] = preset.tasks.map((text, i) => ({
      id: `${now}_s_${i}`, text, isCompleted: false
    }));
    setLocalStages(prev => prev.map(s =>
      s.id === stageId ? { ...s, tasks: [...s.tasks, ...newTasks] } : s
    ));
  };

  const handleDeleteBlock = () => {
    if (confirm('¿Eliminar toda la táctica y sus tareas?')) {
      onDeleteBlock(block.id);
      onClose();
    }
  };

  const handleCopyTasks = () => {
    if (localTasks.length === 0) return;
    
    // Group tasks for a cleaner copy format
    const grouped: Record<string, string[]> = {};
    const ungrouped: string[] = [];
    
    localTasks.forEach(t => {
      if (t.categoryName) {
        if (!grouped[t.categoryName]) grouped[t.categoryName] = [];
        grouped[t.categoryName].push(t.text);
      } else {
        ungrouped.push(t.text);
      }
    });

    let text = `${title}\n\n`;
    
    Object.entries(grouped).forEach(([group, tasks]) => {
      text += `[${group}]\n`;
      tasks.forEach(t => text += `- ${t}\n`);
      text += `\n`;
    });

    if (ungrouped.length > 0) {
      if (Object.keys(grouped).length > 0) text += `[Otras]\n`;
      ungrouped.forEach(t => text += `- ${t}\n`);
    }

    navigator.clipboard.writeText(text.trim()).then(() => {
      setCopying(true);
      setTimeout(() => setCopying(false), 2000);
    });
  };

  // Task Management
  const addTask = () => {
    if (!newTaskText.trim()) return;
    const newTask: SimpleTaskItem = { 
      id: Date.now().toString(), 
      text: newTaskText, 
      isCompleted: false
    };
    setLocalTasks([...localTasks, newTask]);
    setNewTaskText('');
  };

  const updateTaskText = (id: string, text: string) => {
    setLocalTasks(localTasks.map(t => t.id === id ? { ...t, text } : t));
  };

  const removeTask = (id: string) => {
    setLocalTasks(localTasks.filter(t => t.id !== id));
  };

  const toggleRecurrence = (id: string) => {
    setLocalTasks(localTasks.map(t => {
      if (t.id === id) {
        const currentType = (t.recurrence as any)?.type || 'NONE';
        let newRecurrence: RecurrenceConfig | undefined;
        if (currentType === 'NONE') {
          newRecurrence = { type: 'DAILY', days: [0,1,2,3,4,5,6] };
        } else if (currentType === 'DAILY') {
          newRecurrence = { type: 'SPECIFIC', days: [1,2,3,4,5] };
        } else {
          newRecurrence = undefined;
        }
        return { ...t, recurrence: newRecurrence };
      }
      return t;
    }));
  };

  const toggleSpecificDay = (taskId: string, dayIndex: number) => {
    setLocalTasks(localTasks.map(t => {
      if (t.id === taskId && (t.recurrence as any)?.type === 'SPECIFIC') {
        const currentDays = (t.recurrence as any).days || [];
        const newDays = currentDays.includes(dayIndex)
          ? currentDays.filter((d: number) => d !== dayIndex)
          : [...currentDays, dayIndex].sort();
        return { ...t, recurrence: { ...t.recurrence, days: newDays } };
      }
      return t;
    }));
  };

  // Group Assignment Logic
  const startAssignment = (groupData: {name: string, emoji: string, color: string}) => {
    setAssigningToGroup(groupData);
    // Pre-select tasks already in this group
    const inGroup = localTasks.filter(t => t.categoryName === groupData.name).map(t => t.id);
    setSelectedTaskIds(inGroup);
  };

  const confirmAssignment = () => {
    if (!assigningToGroup) return;
    setLocalTasks(localTasks.map(t => {
      if (selectedTaskIds.includes(t.id)) {
        return { 
          ...t, 
          categoryName: assigningToGroup.name, 
          categoryEmoji: assigningToGroup.emoji, 
          categoryColor: assigningToGroup.color 
        };
      } else if (t.categoryName === assigningToGroup.name) {
        // If it was in the group but now deselected, remove it from group
        return { 
          ...t, 
          categoryName: undefined, 
          categoryEmoji: undefined, 
          categoryColor: undefined 
        };
      }
      return t;
    }));
    setAssigningToGroup(null);
    setSelectedTaskIds([]);
  };

  const createNewGroup = () => {
     const name = prompt("Nombre del nuevo grupo:");
     if (!name) return;
     startAssignment({ name, emoji: '📋', color: 'indigo' });
  };

  // Grouping the tasks for display
  const tasksByGroup: Record<string, { tasks: SimpleTaskItem[], emoji: string, color: string }> = {};
  const ungroupedTasks: SimpleTaskItem[] = [];

  localTasks.forEach(t => {
     if (t.categoryName) {
        if (!tasksByGroup[t.categoryName]) {
            tasksByGroup[t.categoryName] = { 
                tasks: [], 
                emoji: t.categoryEmoji || '📋', 
                color: t.categoryColor || 'slate' 
            };
        }
        tasksByGroup[t.categoryName].tasks.push(t);
     } else {
        ungroupedTasks.push(t);
     }
  });

  const currentCatDef = taskCategories.find(c => c.label === categoryLabel);
  const currentColor = currentCatDef ? currentCatDef.color : 'indigo';

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div 
        className={`flex gap-6 max-h-[92vh] items-stretch transition-all duration-300 ${
          isAIActive ? 'max-w-5xl w-full' : 'max-w-2xl w-full'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* LEFT PANEL: Original Block Editor */}
        <div className="flex-1 bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden relative">
        
        {/* HEADER */}
        <div className="p-6 bg-white border-b border-slate-100 flex flex-col gap-4 shrink-0 shadow-sm relative">
          {/* Close button in absolute corner */}
          <button 
            type="button"
            onClick={onClose} 
            className="absolute top-6 right-6 p-2 bg-slate-100 rounded-full border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-200 shadow-sm shrink-0 flex items-center justify-center transition-all z-10"
            title="Cerrar"
          >
            <X className="w-4 h-4"/>
          </button>

          <div className="pr-12">
            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Nombre de la Lista</label>
            <textarea
              rows={1}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Nombre..."
              className={`w-full bg-transparent text-2xl font-black text-slate-800 outline-none placeholder:text-slate-300 border-b-2 border-transparent focus:border-${currentColor}-300 transition-all resize-none overflow-hidden h-auto`}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = 'auto';
                  el.style.height = `${el.scrollHeight}px`;
                }
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100/60 pt-3 mt-1">
            {/* FECHA DE ENTREGA */}
            <div className="flex items-center gap-3">
              <Flag className={`w-4 h-4 shrink-0 ${localDueDate ? 'text-rose-400' : 'text-slate-300'}`} />
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Fecha de Entrega</label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={localDueDate}
                    onChange={e => setLocalDueDate(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-rose-300 transition-all"
                  />
                  {localDueDate && (
                    <button
                      type="button"
                      onClick={() => setLocalDueDate('')}
                      className="p-1.5 text-slate-300 hover:text-slate-500 rounded-lg"
                      title="Quitar fecha"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* UNIFIED ACTION BAR - Square premium buttons (rounded-xl)! */}
            <div className="flex items-center gap-2">
              {categoryLabel !== 'PAGINAS WEBS' && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('¿Convertir esta lista en un Proyecto Web Profesional? Se añadirán las 8 etapas y el documento de Scope.')) {
                      onConvertToWebProject?.(block.id);
                      onClose();
                    }
                  }}
                  className="p-2.5 bg-blue-100 text-blue-600 hover:bg-blue-200 rounded-xl border border-blue-200 transition-all shadow-sm flex items-center justify-center shrink-0"
                  title="Convertir a Proyecto Web Pro"
                >
                  <Globe className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsAIActive(!isAIActive);
                  SoundService.play('CLICK');
                }}
                className={`p-2.5 rounded-xl transition-all flex items-center justify-center border shadow-sm shrink-0 ${
                  isAIActive 
                    ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 text-white border-transparent shadow-fuchsia-500/20' 
                    : 'bg-fuchsia-100 text-fuchsia-600 hover:text-fuchsia-700 hover:bg-fuchsia-200 border-fuchsia-200'
                }`}
                title="Asistente IA"
              >
                <Sparkles className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleCopyTasks}
                className={`p-2.5 rounded-xl transition-all flex items-center justify-center border shadow-sm shrink-0 ${
                  copying 
                    ? 'bg-emerald-100 text-emerald-600 border-emerald-200 shadow-inner' 
                    : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200 border-indigo-200 shadow-sm'
                }`}
                title="Copiar todas las tareas"
              >
                {copying ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPresetsOpen(!presetsOpen);
                  SoundService.play('CLICK');
                }}
                className={`p-2.5 rounded-xl border transition-all shadow-sm flex items-center justify-center shrink-0 ${
                  presetsOpen 
                    ? 'bg-amber-100 text-amber-600 border-amber-200 shadow-inner' 
                    : 'bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 border-slate-200'
                }`}
                title="Presets / Plantillas"
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* FECHA DE ENTREGA */}
          <div className="flex items-center gap-3">
            <Flag className={`w-4 h-4 shrink-0 ${localDueDate ? 'text-rose-400' : 'text-slate-300'}`} />
            <div className="flex-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Fecha de Entrega</label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={localDueDate}
                  onChange={e => setLocalDueDate(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-rose-300 transition-all"
                />
                {localDueDate && (
                  <button
                    onClick={() => setLocalDueDate('')}
                    className="p-1.5 text-slate-300 hover:text-slate-500 rounded-lg"
                    title="Quitar fecha"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* UNIFIED TASK EDITOR */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 custom-scrollbar space-y-6">
          
          <div className="space-y-6">
            
            {/* RENDER EACH STAGE / GROUP */}
            {localStages.map((stage, idx) => (
              <div key={stage.id} className="bg-white rounded-[24px] border border-slate-100 p-5 shadow-sm space-y-4 relative overflow-hidden group/stage">
                <div className={`absolute top-0 left-0 w-1.5 h-full bg-${stage.color || 'indigo'}-500`} />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl p-2 bg-slate-50 rounded-xl">{stage.emoji || '📋'}</span>
                    <div className="flex flex-col">
                      <input 
                        className={`text-sm font-black uppercase tracking-widest text-${stage.color || 'indigo'}-700 bg-transparent outline-none border-b-2 border-transparent focus:border-${stage.color || 'indigo'}-200 transition-all`}
                        value={stage.name}
                        onChange={e => setLocalStages(prev => prev.map(s => s.id === stage.id ? { ...s, name: e.target.value } : s))}
                        placeholder="Nombre de la fase..."
                      />
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 rounded-lg">
                           <Clock className="w-3 h-3 text-slate-400" />
                           <input
                             type="number"
                             min="0"
                             step="0.5"
                             value={stage.allocatedHours}
                             onChange={e => handleUpdateStageHours(stage.id, e.target.value)}
                             className="w-10 text-[10px] font-black text-slate-600 bg-transparent outline-none text-center"
                           />
                            <span className="text-[9px] font-black text-slate-400 uppercase">horas</span>
                        </div>
                        <div className="flex items-center gap-1 px-2 py-0.5 bg-rose-50 rounded-lg border border-rose-100">
                           <Flag className="w-3 h-3 text-rose-400" />
                           <input 
                              type="date"
                              className="bg-transparent text-[9px] font-black text-rose-600 outline-none border-none p-0 min-h-0 w-24"
                              value={stage.dueDate ? new Date(stage.dueDate).toISOString().split('T')[0] : ''}
                              onChange={e => {
                                const date = e.target.value ? new Date(e.target.value + 'T23:59:59').getTime() : undefined;
                                setLocalStages(prev => prev.map(s => s.id === stage.id ? { ...s, dueDate: date } : s));
                              }}
                           />
                        </div>
                        {stage.totalTimeSpent > 0 && (
                           <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                              {formatTimer(stage.totalTimeSpent)} usado
                           </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setExpandedStageId(expandedStageId === stage.id ? null : stage.id)}
                      className="p-2 bg-slate-50 text-slate-400 hover:text-indigo-500 rounded-xl transition-all"
                    >
                      {expandedStageId === stage.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => handleDeleteStage(stage.id)}
                      className="p-2 bg-slate-50 text-slate-400 hover:text-red-500 rounded-xl transition-all opacity-0 group-hover/stage:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* STAGE TASKS */}
                {expandedStageId === stage.id && (
                  <div className="space-y-2 pl-2 animate-fade-in">
                    <div className="space-y-1">
                      {stage.tasks.map(task => {
                         const recType = task.recurrence?.type ?? 'NONE';
                         return (
                            <div key={task.id} className="flex flex-col gap-1 group/row p-2 bg-slate-50/50 rounded-xl border border-transparent hover:border-slate-200 transition-all">
                              <div className="flex items-center justify-between gap-3">
                                <input 
                                  className="flex-1 text-xs font-bold text-slate-600 bg-transparent outline-none"
                                  value={task.text}
                                  onChange={e => {
                                    setLocalStages(prev => prev.map(s => s.id === stage.id ? {
                                      ...s,
                                      tasks: s.tasks.map(t => t.id === task.id ? { ...t, text: e.target.value } : t)
                                    } : s));
                                  }}
                                  placeholder="Tarea..."
                                />
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => toggleStageTaskRecurrence(stage.id, task.id)}
                                    className={`p-1.5 rounded-lg transition-all ${recType === 'DAILY' ? 'bg-indigo-100 text-indigo-600 shadow-sm' : recType === 'SPECIFIC' ? 'bg-amber-100 text-amber-600 shadow-sm' : 'text-slate-300 hover:text-indigo-400'}`}
                                  >
                                    {recType === 'SPECIFIC' ? <CalendarDays className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
                                  </button>
                                  <button onClick={() => handleRemoveStageTask(stage.id, task.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors">
                                    <X className="w-4 h-4"/>
                                  </button>
                                </div>
                              </div>
                              {recType === 'SPECIFIC' && (
                                 <div className="flex gap-1 pt-1">
                                   {DAYS_SHORT.map((d, i) => {
                                     const on = task.recurrence?.days?.includes(i) ?? false;
                                     return (
                                       <button key={i} onClick={() => toggleStageTaskDay(stage.id, task.id, i)}
                                         className={`flex-1 h-6 rounded-lg text-[9px] font-black transition-all ${on ? 'bg-amber-500 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'}`}
                                       >{d}</button>
                                     );
                                   })}
                                 </div>
                              )}
                            </div>
                         );
                      })}
                    </div>
                    
                    {/* ADD TASK TO STAGE */}
                    <div className="flex items-center gap-2 mt-3 bg-white rounded-xl px-3 py-2 border border-dashed border-slate-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                      <Plus className="w-4 h-4 text-slate-300" />
                      <input 
                        className="flex-1 bg-transparent text-[11px] font-bold text-slate-600 outline-none placeholder:text-slate-300"
                        placeholder="Nueva tarea aquí..."
                        value={stageTaskInput[stage.id] || ''}
                        onChange={e => setStageTaskInput(prev => ({ ...prev, [stage.id]: e.target.value }))}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleAddStageTask(stage.id);
                        }}
                      />
                      <button onClick={() => handleAddStageTask(stage.id)} disabled={!stageTaskInput[stage.id]?.trim()} className="p-1 text-indigo-500 disabled:opacity-30 hover:bg-indigo-50 rounded-lg">
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
                
                {expandedStageId !== stage.id && stage.tasks.length > 0 && (
                   <div className="flex gap-1 overflow-hidden h-1 mt-1">
                      {stage.tasks.map(t => (
                         <div key={t.id} className={`flex-1 rounded-full ${t.isCompleted ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                      ))}
                   </div>
                )}
              </div>
            ))}

            {/* UNGROUPED TASKS (Buzón) */}
            {ungroupedTasks.length > 0 && (
              <div className="bg-slate-100/40 rounded-[28px] border-2 border-dashed border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-slate-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tareas sin agrupar (Buzón)</span>
                  </div>
                  <button 
                    onClick={() => {
                      const name = prompt("Nombre de la nueva fase para estas tareas:");
                      if (name) {
                         const hours = 1;
                         const newStage: TacticStage = {
                           id: `${Date.now()}`,
                           name, allocatedHours: hours,
                           tasks: [...ungroupedTasks], totalTimeSpent: 0, order: localStages.length,
                           color: 'indigo', emoji: '📋'
                         };
                         setLocalStages(prev => [...prev, newStage]);
                         setLocalTasks([]);
                      }
                    }}
                    className="text-[9px] font-black text-indigo-500 hover:text-indigo-600 uppercase flex items-center gap-1"
                  >
                    <CheckCheck className="w-3 h-3" /> Agrupar Tareas
                  </button>
                </div>
                <div className="space-y-2">
                  {ungroupedTasks.map(task => (
                    <div key={task.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between group/row shadow-sm hover:border-indigo-200 transition-all">
                      <input
                        className="flex-1 bg-transparent text-xs font-bold text-slate-700 outline-none"
                        value={task.text}
                        onChange={e => updateTaskText(task.id, e.target.value)}
                      />
                      <button onClick={() => removeTask(task.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4.5 h-4.5"/></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SLEEK SPACER & OPTIMIZED ADD ROW */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex items-center gap-2 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <input 
                className="flex-1 bg-transparent text-xs font-bold text-slate-700 outline-none placeholder:text-slate-400 px-2"
                placeholder={isCreatingStage ? "Nombre de la nueva fase (Grupo)..." : "Nombre de la tarea suelta..."}
                value={newStageName}
                onChange={e => setNewStageName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    if (!newStageName.trim()) return;
                    if (isCreatingStage) {
                      const newStage: TacticStage = {
                        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                        name: newStageName.trim(), allocatedHours: 1,
                        tasks: [], totalTimeSpent: 0, order: localStages.length,
                        color: 'indigo', emoji: '📋'
                      };
                      setLocalStages(prev => [...prev, newStage]);
                      SoundService.play('SUCCESS');
                    } else {
                      const newTask: SimpleTaskItem = { id: Date.now().toString(), text: newStageName.trim(), isCompleted: false };
                      setLocalTasks(prev => [...prev, newTask]);
                      SoundService.play('SUCCESS');
                    }
                    setNewStageName('');
                  }
                }}
              />
              
              {/* Folder Toggle Button (Crear Grupo) */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsCreatingStage(prev => !prev);
                  SoundService.play('CLICK');
                }}
                className={`p-2.5 rounded-xl transition-all flex items-center justify-center border shrink-0 ${
                  isCreatingStage 
                    ? 'bg-indigo-100 border-indigo-300 text-indigo-700 font-bold shadow-md shadow-indigo-500/10' 
                    : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                }`}
                title={isCreatingStage ? "Crear Grupo/Fase (Activo)" : "Crear como Tarea normal (Haz clic para cambiar a Grupo/Fase)"}
              >
                <FolderOpen className="w-4 h-4" />
              </button>

              {/* Add Button */}
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!newStageName.trim()) return;
                  if (isCreatingStage) {
                    const newStage: TacticStage = {
                      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                      name: newStageName.trim(), allocatedHours: 1,
                      tasks: [], totalTimeSpent: 0, order: localStages.length,
                      color: 'indigo', emoji: '📋'
                    };
                    setLocalStages(prev => [...prev, newStage]);
                    SoundService.play('SUCCESS');
                  } else {
                    const newTask: SimpleTaskItem = { id: Date.now().toString(), text: newStageName.trim(), isCompleted: false };
                    setLocalTasks(prev => [...prev, newTask]);
                    SoundService.play('SUCCESS');
                  }
                  setNewStageName('');
                }}
                disabled={!newStageName.trim()}
                className="p-2.5 bg-slate-900 hover:bg-black disabled:opacity-30 text-white rounded-xl flex items-center justify-center transition-all shadow-md shrink-0"
                title="Añadir"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* PRESETS PANEL - Toggled via Unified Action Bar in header */}
            {!assigningToGroup && presetsOpen && (
              <div className="border border-amber-200 bg-amber-50/20 rounded-2xl p-4 mt-4 shadow-sm animate-fade-in space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                  <div className="flex items-center gap-2 text-amber-800">
                    <Bookmark className="w-4 h-4 text-amber-500" />
                    <span className="text-[11px] font-black uppercase tracking-widest">Presets y Plantillas</span>
                    {presets.length > 0 && <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">{presets.length}</span>}
                  </div>
                </div>

                <div className="px-1 space-y-3">
                  {/* Tabs */}
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                    <button type="button" onClick={() => setPresetTab('LOAD')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all flex items-center justify-center ${presetTab === 'LOAD' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`} title="Cargar plantilla">
                      <FolderOpen className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setPresetTab('SAVE')} className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all flex items-center justify-center ${presetTab === 'SAVE' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`} title="Guardar plantilla">
                      <BookmarkPlus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* LOAD TAB */}
                  {presetTab === 'LOAD' && (
                    <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                      {presets.length === 0 ? (
                        <p className="text-center text-xs text-slate-400 py-4 italic">Sin presets guardados</p>
                      ) : presets.map(p => (
                        <div key={p.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100 hover:border-indigo-200 transition-all group/preset">
                          <div>
                            <div className="text-xs font-black text-slate-700">{p.title}</div>
                            <div className="text-[10px] text-slate-400">{p.tasks.length} tareas</div>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover/preset:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => {
                                const now = Date.now();
                                const newTasks: SimpleTaskItem[] = p.tasks.map((text: string, i: number) => ({
                                  id: `${now}_${i}`, text, isCompleted: false
                                }));
                                setLocalTasks(prev => [...prev, ...newTasks]);
                                setPresetsOpen(false);
                                SoundService.play('SUCCESS');
                              }}
                              className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-all"
                              title="Aplicar Preset"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeletePreset?.(p.id)}
                              className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                            ><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* SAVE TAB */}
                  {presetTab === 'SAVE' && (
                    <div className="space-y-2">
                      {presetSaved ? (
                        <div className="flex items-center justify-center gap-2 py-3 text-emerald-600 font-black text-xs uppercase">
                          <Check className="w-4 h-4" /> Preset guardado
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                            <Bookmark className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                            <input
                              className="flex-1 bg-transparent text-xs font-bold text-slate-700 outline-none placeholder:text-slate-300"
                              placeholder="Nombre del preset..."
                              value={presetNameDraft}
                              onChange={e => setPresetNameDraft(e.target.value)}
                              onKeyDown={e => {
                                if (e.key === 'Enter' && presetNameDraft.trim()) {
                                  const taskTexts = localTasks.filter(t => !t.isCompleted).map(t => t.text);
                                  onSaveAsPreset?.(presetNameDraft, categoryLabel, currentCatDef?.iconKey || 'Briefcase', currentColor, taskTexts);
                                  setPresetSaved(true);
                                  setPresetNameDraft('');
                                  setTimeout(() => setPresetSaved(false), 2000);
                                }
                              }}
                            />
                            <button
                              type="button"
                              disabled={!presetNameDraft.trim()}
                              onClick={() => {
                                const taskTexts = localTasks.filter(t => !t.isCompleted).map(t => t.text);
                                onSaveAsPreset?.(presetNameDraft, categoryLabel, currentCatDef?.iconKey || 'Briefcase', currentColor, taskTexts);
                                setPresetSaved(true);
                                setPresetNameDraft('');
                                setTimeout(() => setPresetSaved(false), 2000);
                              }}
                              className="p-1.5 bg-indigo-500 disabled:opacity-30 text-white rounded-lg"
                            ><Check className="w-3.5 h-3.5" /></button>
                          </div>
                          <p className="text-[10px] text-slate-400 pl-1">Guardará {localTasks.filter(t => !t.isCompleted).length} tareas como plantilla reutilizable</p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        {!assigningToGroup && (
          <div className="p-6 border-t border-slate-200 flex items-center justify-between gap-4 bg-white shrink-0">
            <button 
              type="button"
              onClick={handleDeleteBlock} 
              className="p-4 bg-rose-50 text-rose-500 hover:bg-rose-100 hover:text-rose-600 rounded-2xl transition-all shadow-sm flex items-center justify-center shrink-0"
              title="Eliminar Lista"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button 
              type="button"
              onClick={handleSave} 
              className="flex-1 py-4 bg-slate-900 text-white hover:bg-black active:scale-95 rounded-2xl shadow-xl flex items-center justify-center transition-all"
              title="Guardar Cambios"
            >
              <Check className="w-6 h-6" />
            </button>
          </div>
        )}
        </div>

        {/* RIGHT PANEL: AI Task Generator */}
        {isAIActive && (
          <div className="w-[380px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden relative shrink-0 animate-fade-in">
            {/* AI Neon Glow top bar */}
            <div className="absolute top-0 left-0 w-full h-[6px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-500" />
            
            {/* Header */}
            <div className="p-5 pb-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">Generador de Tareas IA</h3>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Planifica en segundos</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAIActive(false)} 
                className="p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
              {!aiPreview ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Describe lo que necesitas hacer</label>
                    <textarea
                      value={aiPrompt}
                      onChange={e => setAiPrompt(e.target.value)}
                      placeholder="Ej: Necesito escribirle a los clientes para coordinar, organizar la base de datos de prestamos, y diseñar 3 mockups para las vistas principales..."
                      className="w-full h-32 p-3 bg-slate-950 border border-slate-800 focus:border-violet-500 rounded-2xl text-xs font-bold text-white outline-none transition-all placeholder:text-slate-700 resize-none leading-relaxed"
                    />
                  </div>

                  {aiError && (
                    <div className="p-3 bg-red-950/40 border border-red-900/40 rounded-xl text-[10px] font-bold text-red-400 leading-relaxed">
                      {aiError}
                    </div>
                  )}

                  <button
                    onClick={handleAIGenerate}
                    disabled={aiLoading || !aiPrompt.trim()}
                    className="w-full h-11 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 hover:opacity-95 disabled:opacity-30 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-fuchsia-500/10 flex items-center justify-center gap-2 transition-all"
                  >
                    {aiLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Generar Plantilla de Tareas
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Tareas Sugeridas</span>
                    <button 
                      onClick={() => setAiPreview(null)}
                      className="text-[9px] font-black uppercase text-rose-400 hover:text-rose-300 tracking-wider"
                    >
                      Volver a Editar
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                    {/* Suggested Stages */}
                    {aiPreview.stages.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Fases Sugeridas</span>
                        {aiPreview.stages.map((stage, idx) => (
                          <div key={idx} className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 space-y-2 animate-fade-in">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={stage.selected}
                                onChange={e => {
                                  const updated = [...aiPreview.stages];
                                  updated[idx].selected = e.target.checked;
                                  setAiPreview({ ...aiPreview, stages: updated });
                                }}
                                className="rounded border-slate-800 text-violet-600 focus:ring-violet-500 bg-slate-900"
                              />
                              <span className="text-[11px] font-black text-violet-400 uppercase tracking-wider flex items-center gap-1">
                                <span>{stage.emoji}</span>
                                <span className="truncate">{stage.name}</span>
                                <span className="text-slate-600 font-mono text-[9px]">({stage.allocatedHours}h)</span>
                              </span>
                            </label>
                            {stage.tasks.length > 0 && (
                              <div className="pl-5 space-y-1">
                                {stage.tasks.map((t, stIdx) => (
                                  <div key={stIdx} className="text-[10px] font-bold text-slate-500">
                                    • {t.text}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Suggested Tasks */}
                    {aiPreview.tasks.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider block">Tareas Sueltas</span>
                        <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 space-y-2">
                          {aiPreview.tasks.map((t, idx) => (
                            <label key={idx} className="flex items-start gap-2 cursor-pointer text-[10px] font-bold text-slate-400 hover:text-white transition-colors">
                              <input
                                type="checkbox"
                                checked={t.selected}
                                onChange={e => {
                                  const updated = [...aiPreview.tasks];
                                  updated[idx].selected = e.target.checked;
                                  setAiPreview({ ...aiPreview, tasks: updated });
                                }}
                                className="rounded border-slate-800 text-violet-600 focus:ring-violet-500 bg-slate-900 mt-0.5"
                              />
                              <span className="leading-tight">{t.text}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleApplyAISelection}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Cargar seleccionadas
                  </button>
                </div>
              )}
            </div>
            
            {/* Footer containing Mode details */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 shrink-0 text-center">
              <span className="text-[8px] font-black uppercase tracking-wider text-slate-600">
                {!aiApiKey ? 'Modo: NLP Local Integrado (Offline)' : 'Modo: Super-Inteligencia Gemini'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
