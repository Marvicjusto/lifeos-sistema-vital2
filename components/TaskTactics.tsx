
import React, { useState } from 'react';
import { Sun, Moon, CheckSquare, StickyNote, Plus, Briefcase, Tag, Home, Wifi, Zap, Droplets, Smartphone, Music, Shield, Car, Heart, Coffee, ShoppingBag, Gamepad, Tv, Dumbbell, Book, CreditCard, Landmark, Plane, Shirt, Gift, ListTodo, AlertCircle, Ghost, Search, X, Sparkles, Cloud } from 'lucide-react';
import { LifeGameHook } from '../hooks/useLifeGame';
import { SoundService } from '../services/soundService';
import { TaskBlockList } from './tactics/TaskBlockList';
import { TacticalNotes } from './tactics/TacticalNotes';
import { TaskHistory } from './tactics/TaskHistory';
import { Clock } from 'lucide-react';
import { PriorityPlanner } from './tactics/PriorityPlanner';
import { DopamineRoutineView } from './tactics/DopamineRoutineView';

interface TaskTacticsProps {
  game: LifeGameHook;
  isCompact?: boolean;
  currentHour?: number;
  activeSection: 'TODAY' | 'POSTPONED' | 'COMPLETED' | 'NOTES' | 'ROUTINE' | 'PLANNING' | 'TOMORROW';
  onSectionChange: (section: string) => void;
}

const AVAILABLE_ICONS: {[key: string]: React.ElementType} = {
  Tag, Home, Wifi, Zap, Droplets, Smartphone, Music, Shield, Car, Heart, Coffee, ShoppingBag,
  Gamepad, Tv, Dumbbell, Book, Briefcase, CreditCard, Landmark, Plane, Shirt, Gift
};

export const TaskTactics: React.FC<TaskTacticsProps> = ({ 
  game, 
  isCompact = false, 
  currentHour = 0,
  activeSection,
  onSectionChange
}) => {
  const {
     state: { taskBlocks, completedTasks, tacticalNotes, taskCategories, taskPresets },
     addTacticBlock, deleteTacticBlock, addTacticTask,
     deleteTask, updateTask, moveBlock, reorderBlocks, handleCompleteTask, handleUncompleteTask, clearCompletedTasks,
     addNote, updateNote, deleteNote,
     updateFullTacticBlock, convertToWebProject, hibernateBlock,
     savePreset, deletePreset, applyPreset,
     timeAgenda, addToAgenda, removeFromAgenda, updateAgendaTask,
     startStageTimer, stopStageTimer, toggleStageTask, addTaskToStage,
     startAgendaTimer, stopAgendaTimer, setVigorWindows, clearAgenda,
     moveTaskToSection,
  } = game;
  const { onAddBulkToAgenda } = game;
  const vigorWindows = game.state.vigorWindows || [];
  const [activeFilter, setActiveFilter] = useState<string>(
    () => localStorage.getItem('lt_filter') || 'ALL'
  );
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [newBlockTitle, setNewBlockTitle] = useState('');
  const [showEmptyOnly, setShowEmptyOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleCreateBlock = () => {
    if (!newBlockTitle.trim()) return;
    let finalCategory = 'GENERAL';
    let icon = 'Briefcase';
    let color = 'indigo';
    if (activeFilter !== 'ALL') finalCategory = activeFilter;
    const def = taskCategories.find((c: any) => c.label === finalCategory);
    if (def) { icon = def.iconKey; color = def.color; }
    addTacticBlock(newBlockTitle, activeSection as 'TODAY' | 'POSTPONED' | 'TOMORROW', finalCategory, icon, color);
    setNewBlockTitle('');
    setIsCreatorOpen(false);
    SoundService.play('CLICK');
  };
  const changeFilter = (f: string) => {
    setActiveFilter(f);
    localStorage.setItem('lt_filter', f);
  };
  
  const definedCategoryNames = taskCategories.map(c => c.label);
  const rawTodayBlocks = taskBlocks.filter(b => b.section === 'TODAY');
  const rawPostponedBlocks = taskBlocks.filter(b => b.section === 'POSTPONED');
  const rawTomorrowBlocks = taskBlocks.filter(b => b.section === 'TOMORROW');

  const pendingBlocks = taskBlocks.filter(b => 
    b.tasks.some(t => !t.isCompleted) || 
    (b.stages && b.stages.some(s => s.tasks.some(t => !t.isCompleted)))
  );

  const getFilteredBlocks = (sourceBlocks: any[]) => {
     let filtered = sourceBlocks.filter(b => !b.hibernated);
     if (activeFilter !== 'ALL') {
        filtered = filtered.filter(b => (b.category || 'GENERAL') === activeFilter);
     }
     return [...filtered.filter(b => b.tasks.length > 0), ...filtered.filter(b => b.tasks.length === 0)];
  };

  const getHibernatedBlocks = (sourceBlocks: any[]) => sourceBlocks.filter(b => b.hibernated);

  const rawSectionBlocks = 
    activeSection === 'TODAY' ? rawTodayBlocks : 
    activeSection === 'TOMORROW' ? rawTomorrowBlocks : 
    rawPostponedBlocks;
  let currentDisplayBlocks = getFilteredBlocks(rawSectionBlocks);
  const hibernatedBlocks = getHibernatedBlocks(rawSectionBlocks);

  if (showEmptyOnly) {
     currentDisplayBlocks = currentDisplayBlocks.filter(b => b.tasks.length === 0 && (!b.stages || b.stages.length === 0));
  }
  if (searchQuery.trim()) {
     const q = searchQuery.toLowerCase();
     currentDisplayBlocks = currentDisplayBlocks.filter(b => 
        b.title.toLowerCase().includes(q) || 
        b.tasks.some(t => t.text.toLowerCase().includes(q)) ||
        (b.stages && b.stages.some(s => s.name.toLowerCase().includes(q) || s.tasks.some(t => t.text.toLowerCase().includes(q))))
     );
  }

  const todayCount = rawTodayBlocks.reduce((acc, b) => acc + b.tasks.length, 0);

  // Morning bonus config (5am–11am)
  const morningConfig = currentHour >= 5 && currentHour < 11 ? (
    currentHour < 7  ? { gradient: 'from-purple-600 via-fuchsia-500 to-orange-400', multiplier: '2.0' } :
    currentHour < 10 ? { gradient: 'from-orange-400 via-amber-300 to-sky-400',      multiplier: '1.5' } :
                       { gradient: 'from-sky-400 to-cyan-400',                       multiplier: '1.0' }
  ) : null;

  // --- COMPACT VIEW (WIDGET) ---
  if (isCompact) {
     const totalToday = taskBlocks.filter(b => b.section === 'TODAY').reduce((acc, b) => acc + b.tasks.length, 0);
     return (
        <div className="h-full w-full rounded-2xl flex flex-col p-4 bg-white border border-slate-200 shadow-sm relative overflow-hidden group hover:border-amber-300 transition-colors cursor-pointer">
           <div className="legendary-content h-full flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-2">
                 <ListTodo className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-amber-600 transition-colors">Tácticas</span>
              </div>
              <div className="flex justify-between items-center bg-amber-50 p-3 rounded-xl border border-amber-100 group-hover:bg-amber-100 transition-colors">
                 <span className="text-xs font-bold text-amber-700 flex items-center gap-2"><Sun className="w-4 h-4"/> Hoy</span>
                 <span className="text-2xl font-black text-amber-600">{totalToday}</span>
              </div>
           </div>
        </div>
     );
  }

  // --- FULL VIEW ---
  const bgGradient = morningConfig ? `bg-gradient-to-br ${morningConfig.gradient} opacity-[0.03]` : '';
  const comboGlow = game.state.comboStreak >= 15 ? 'shadow-[inset_0_0_100px_rgba(239,68,68,0.1)]' : '';

  return (
    <div className={`flex flex-col h-full relative transition-colors duration-1000 ${bgGradient ? 'bg-white' : 'bg-white'}`}>
       {bgGradient && <div className={`absolute inset-0 z-0 ${bgGradient} pointer-events-none`} />}
       {comboGlow && <div className={`absolute inset-0 z-0 ${comboGlow} pointer-events-none`} />}
       
       <div className="relative z-10 flex flex-col h-full">
       {/* HEADER AREA: Compact Filter & Creation */}
       <div className="px-4 pt-6 pb-2 shrink-0 flex flex-col gap-4">

          {/* CATEGORY FILTER */}
          {(activeSection === 'TODAY' || activeSection === 'POSTPONED' || activeSection === 'TOMORROW') && (
             <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full">
                <button onClick={() => changeFilter('ALL')} className={`h-8 px-3 rounded-xl flex items-center justify-center font-bold text-xs transition-all border shrink-0 ${activeFilter === 'ALL' ? 'bg-slate-800 text-white shadow-lg border-slate-900' : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'}`}>TODO</button>
                   {definedCategoryNames.map((catName: string) => {
                      const def = taskCategories.find(c => c.label === catName);
                      const Icon = def ? (AVAILABLE_ICONS[def.iconKey] || Briefcase) : Briefcase;
                      const color = def ? def.color : 'slate';
                      return (<button key={catName} onClick={() => changeFilter(catName)} className={`h-8 px-2 rounded-xl flex items-center gap-1.5 transition-all border shrink-0 ${activeFilter === catName ? `bg-${color}-100 text-${color}-600 shadow-md border-transparent ring-1 ring-${color}-200` : 'bg-white text-slate-300 border-slate-200 hover:text-slate-500 hover:border-slate-300'}`} title={catName}><Icon className="w-3.5 h-3.5" /><span className="text-[9px] font-bold uppercase">{catName}</span></button>)
                   })}
                </div>
          )}
       </div>

       {/* CONTENT AREA */}
       <div className="flex-1 overflow-hidden flex flex-col">

          {/* + NEW BLOCK — outside scroll so it's never under gradient */}
          {(activeSection === 'TODAY' || activeSection === 'POSTPONED' || activeSection === 'TOMORROW') && (
             <div className="px-4 pt-2 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                   <button
                      onClick={() => setIsCreatorOpen(!isCreatorOpen)}
                      className="w-10 h-10 shrink-0 bg-black text-white rounded-xl shadow-lg flex items-center justify-center hover:bg-slate-800 transition-all active:scale-95 z-20"
                      title="Nueva Lista"
                   >
                      <Plus className={`w-4 h-4 transition-transform ${isCreatorOpen ? 'rotate-45' : ''}`} />
                   </button>
                   <button
                      onClick={() => onSectionChange('COMPLETED')}
                      className={`w-10 h-10 shrink-0 rounded-xl shadow-lg flex items-center justify-center transition-all active:scale-95 ${activeSection === 'COMPLETED' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 border border-slate-200 hover:text-emerald-500 hover:border-emerald-200 shadow-sm'}`}
                      title="Bitácora de Ejecución"
                   >
                      <CheckSquare className="w-4 h-4" />
                   </button>

                    {/* TOMORROW (Cloud) Shortcut Button */}
                    <button
                       onClick={() => onSectionChange(activeSection === 'TOMORROW' ? 'TODAY' : 'TOMORROW')}
                       className={`w-10 h-10 shrink-0 rounded-xl shadow-lg flex items-center justify-center transition-all active:scale-95 ${activeSection === 'TOMORROW' ? 'bg-blue-500 text-white' : 'bg-white text-blue-500 border border-blue-100 hover:bg-blue-50 shadow-sm'}`}
                       title="Planificación de Mañana"
                    >
                       <Cloud className="w-4 h-4" />
                    </button>

                    {/* POSTPONED (Moon) Shortcut Button */}
                    <button
                       onClick={() => onSectionChange(activeSection === 'POSTPONED' ? 'TODAY' : 'POSTPONED')}
                       className={`w-10 h-10 shrink-0 rounded-xl shadow-lg flex items-center justify-center transition-all active:scale-95 ${activeSection === 'POSTPONED' ? 'bg-purple-600 text-white' : 'bg-white text-purple-500 border border-purple-100 hover:bg-purple-50 shadow-sm'}`}
                       title="Tareas Pospuestas (Sin fecha)"
                    >
                       <Moon className="w-4 h-4" />
                    </button>
                   
                   <div className="h-6 w-px bg-slate-200 mx-1"></div>

                   <button
                      onClick={() => setShowEmptyOnly(!showEmptyOnly)}
                      className={`w-10 h-10 shrink-0 rounded-xl shadow-sm flex items-center justify-center transition-all active:scale-95 ${showEmptyOnly ? 'bg-amber-100 text-amber-600 border border-amber-200' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-50'}`}
                      title="Mostrar solo listas vacías"
                   >
                      <Ghost className="w-4 h-4" />
                    </button>

                    <div className="relative w-64 md:w-80">
                       <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                       <input
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          placeholder="Buscar tácticas o listas..."
                          className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all shadow-sm"
                       />
                       {searchQuery && (
                          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                             <X className="w-3 h-3" />
                          </button>
                       )}
                    </div>
                 </div>
                 {isCreatorOpen && (
                    <div className="relative w-full mt-2 z-30 animate-[pop_0.2s_ease-out]">
                       <div className="bg-white p-2 rounded-2xl shadow-xl border border-indigo-100">
                          <div className="flex items-center gap-2">
                             <input
                                value={newBlockTitle}
                                onChange={e => setNewBlockTitle(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleCreateBlock()}
                                placeholder="Nombre de la Lista..."
                                className="flex-1 h-12 bg-slate-50 hover:bg-white focus:bg-white border border-transparent focus:border-indigo-100 rounded-xl px-4 font-bold text-slate-800 outline-none transition-all"
                                autoFocus
                             />
                             <button
                                onClick={handleCreateBlock}
                                disabled={!newBlockTitle.trim()}
                                className="h-12 px-6 bg-slate-900 hover:bg-black disabled:opacity-50 text-white rounded-xl font-bold uppercase text-xs shadow-lg flex items-center gap-2"
                             >
                                <Plus className="w-5 h-5" /> Crear
                             </button>
                          </div>
                       </div>
                    </div>
                 )}
              </div>
           )}

           {/* SCROLL ZONE with gradients that don't cover scrollbar */}
           <div className="flex-1 relative overflow-hidden">
           <div className="h-full overflow-y-auto custom-scrollbar px-4 pt-14 pb-20">
           {(activeSection === 'TODAY' || activeSection === 'POSTPONED' || activeSection === 'TOMORROW') && (
              <TaskBlockList
                blocks={currentDisplayBlocks}
                taskCategories={taskCategories}
                activeSection={activeSection}
                activeFilter={activeFilter}
                presets={taskPresets || []}
                onCreateBlock={addTacticBlock}
                onDeleteBlock={deleteTacticBlock}
                onMoveBlock={moveBlock}
                onReorderBlocks={reorderBlocks}
                onAddTask={(bid, text, cName, cEmoji, cColor) => addTacticTask(bid, text, cName, cEmoji, cColor)}
                onDeleteTask={deleteTask}
                onUpdateTask={updateTask}
                onCompleteTask={(bid, tid, x, y) => handleCompleteTask(bid, tid, x, y)}
                onUpdateFullBlock={updateFullTacticBlock}
                onSaveAsPreset={savePreset}
                onApplyPreset={(presetId, blockId) => applyPreset(presetId, blockId)}
                onDeletePreset={deletePreset}
                onStartStageTimer={startStageTimer}
                onStopStageTimer={stopStageTimer}
                onToggleStageTask={toggleStageTask}
                onAddTaskToStage={addTaskToStage}
                onConvertToWebProject={convertToWebProject}
                onHibernateBlock={hibernateBlock}
                onMoveTaskToSection={moveTaskToSection}
                hibernatedBlocks={hibernatedBlocks}
                AVAILABLE_ICONS={AVAILABLE_ICONS}
             />
          )}

          {activeSection === 'NOTES' && (
             <TacticalNotes 
                notes={tacticalNotes} 
                onAddNote={addNote} 
                onUpdateNote={updateNote} 
                onDeleteNote={deleteNote} 
             />
          )}

          {activeSection === 'COMPLETED' && (
             <TaskHistory
                completedTasks={completedTasks}
                onUncompleteTask={handleUncompleteTask}
                onClearHistory={clearCompletedTasks}
                onBack={() => onSectionChange('TODAY')}
             />
          )}

          {activeSection === 'PLANNING' && (
             <PriorityPlanner game={game} />
          )}
          {/* ROUTINE view is now handled globally and via modal triggers */}
       </div>
          </div>
          </div>

       </div>
    </div>
  );
};
