
import React, { useState, useEffect, useRef } from 'react';
import { IdentityChronicle } from './IdentityChronicle';
import { ConquestMap } from './ConquestMap';
import { Headquarters } from './Headquarters';
import { TheEngine } from './TheEngine';
import { DailyGauge } from './DailyGauge';
import { TaskTactics } from './TaskTactics';
import { DashboardWidget } from './DashboardWidget';
import { RoutineWidget } from './widgets/RoutineWidget';
import { TasksPreviewWidget } from './widgets/TasksPreviewWidget';
import { FinanceSummaryWidget } from './widgets/FinanceSummaryWidget';
import { ModalExpanded } from './ModalExpanded';
import { GoalTacticalView } from './GoalTacticalView';
import { LayoutDashboard, Plus, Check, Settings } from 'lucide-react';
import { SoundService } from '../services/soundService';
import { ConfettiService } from '../services/confettiService';
import { LifeGameHook } from '../hooks/useLifeGame';

interface DashboardGridProps {
  game: LifeGameHook;
}

const WIDGET_LABELS: Record<string, string> = {
  IDENTITY: 'Identidad',
  GAUGE: 'Progreso',
  MAP: 'Mapa de Conquista',
  HQ: 'Cuartel General',
  ENGINE: 'Motor Diario',
  ROUTINE: 'Rutina',
  TASKS_PREVIEW: 'Tareas de Hoy',
  FINANCE_SUMMARY: 'Resumen Financiero',
};

export const DashboardGrid: React.FC<DashboardGridProps> = ({ game }) => {
  const { state, setState, levels, setLevels, habits, setHabits, antiHabits, setAntiHabits } = game;
  
  // -- UI LOCAL STATE FOR DASHBOARD --
  const [isEditMode, setIsEditMode] = useState(false);
  const [expandedWidgetId, setExpandedWidgetId] = useState<string | null>(null);
  const [resizingWidget, setResizingWidget] = useState<{ id: string, startX: number, startWidth: number } | null>(null);
  
  // -- LOCAL STATE FOR LEVEL MODAL (Moved from App.tsx) --
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [selectedLevelLocks, setSelectedLevelLocks] = useState<any[]>([]);
  const selectedLevel = levels.find(l => l.id === selectedLevelId);

  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  // -- RESIZING LOGIC --
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!resizingWidget) return;
      const PIXELS_PER_COL = 60; 
      const deltaX = e.clientX - resizingWidget.startX;
      const colChange = Math.round(deltaX / PIXELS_PER_COL);
      const newSpan = Math.min(12, Math.max(2, resizingWidget.startWidth + colChange)); 

      setState((prev: any) => ({
        ...prev,
        dashboardLayout: prev.dashboardLayout.map((w: any) => 
          w.id === resizingWidget.id ? { ...w, colSpan: newSpan } : w
        )
      }));
    };

    const handleMouseUp = () => {
      if (resizingWidget) {
        setResizingWidget(null);
        SoundService.play('CLICK');
      }
    };

    if (resizingWidget) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingWidget, setState]);

  // -- DRAG & DROP HANDLERS --
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    if (!isEditMode) { e.preventDefault(); return; }
    dragItem.current = position;
    SoundService.play('CLICK');
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    if (!isEditMode) return;
    dragOverItem.current = position;
    const newLayout = [...state.dashboardLayout];
    const draggedItemContent = newLayout[dragItem.current!];
    newLayout.splice(dragItem.current!, 1);
    newLayout.splice(dragOverItem.current!, 0, draggedItemContent);
    dragItem.current = position; 
    dragOverItem.current = null;
    setState((prev: any) => ({ ...prev, dashboardLayout: newLayout }));
    SoundService.play('HOVER');
  };

  const startResizing = (e: React.MouseEvent, widgetId: string, colSpan: number) => {
    e.preventDefault(); e.stopPropagation();
    setResizingWidget({ id: widgetId, startX: e.clientX, startWidth: colSpan });
  };

  const toggleVisibility = (widgetId: string) => {
    setState((prev: any) => ({
      ...prev,
      dashboardLayout: prev.dashboardLayout.map((w: any) => w.id === widgetId ? { ...w, isVisible: !w.isVisible } : w)
    }));
    SoundService.play('CLICK');
  };

  // -- RENDERER --
  const renderWidgetContent = (type: string, isCompact: boolean) => {
    switch(type) {
      case 'IDENTITY': return <IdentityChronicle 
          score={state.identityScore} 
          history={state.history} 
          isCompact={isCompact} 
          dayLog={state.dayLog} 
          pomodorosCompleted={state.routine?.blocksCompleted || 0}
          morningRoutineCompleted={state.morningRoutineCompleted}
      />;
      case 'GAUGE': return <DailyGauge percentage={game.dailyProgress} isCompact={isCompact} />;
      case 'TACTICS': return <TaskTactics 
          game={game} isCompact={isCompact} 
      />;
      case 'MAP': return <ConquestMap 
          levels={levels} 
          onSelectLevel={(l, locks) => { setSelectedLevelId(l.id); setSelectedLevelLocks(locks); }}
          onAddLevel={game.addLevel} 
          onUpdateLevelMeta={(id, up) => setLevels((p: any) => p.map((l: any) => l.id === id ? {...l, ...up} : l))}
          onDeleteLevel={game.deleteLevel}
          isCompact={isCompact} playerStreak={state.loginStreak} playerIdentity={state.identityScore} financeDays={state.financeDaysLogged}
          completedMissionsCount={levels.filter((l: any) => l.isCompleted).length} habits={habits}
          currentSavings={game.totalSavings} currentDebt={game.totalActiveDebt} debts={state.debts} 
      />;
      case 'HQ': return <Headquarters 
          backlogScore={state.backlogScore} slots={state.clientSlots} currentDay={state.currentDay}
          onAddBacklog={(a) => setState((p: any) => ({...p, backlogScore: Math.min(100, p.backlogScore + a)}))}
          onBurnBacklog={() => { setState((p: any) => ({...p, backlogScore: Math.max(0, p.backlogScore - 10)})); game.updateIdentity(2); }}
          onToggleSlot={(id, name) => {
             if(name) { SoundService.play('SUCCESS'); ConfettiService.blast(); }
             setState((p: any) => ({...p, clientSlots: p.clientSlots.map((s: any) => s.id === id ? { ...s, isOccupied: !!name, clientName: name } : s)}));
          }}
          isCompact={isCompact}
          showClients={state.gameRules?.showClients !== false}
          showCognitiveLoad={state.gameRules?.showCognitiveLoad !== false}
        />;
      case 'ENGINE': return <TheEngine
          habits={habits} antiHabits={antiHabits}
          onToggleCheck={(hid, idx, x, y) => {
             SoundService.play('CLICK');
             setHabits((prev: any) => prev.map((h: any) => {
               if (h.id === hid) {
                 const newC = [...h.checklist]; newC[idx].completed = !newC[idx].completed;
                 const allDone = newC.every(c => c.completed);
                 if (newC[idx].completed) { game.updateIdentity(1); ConfettiService.popPoints(x,y,1); } else { game.updateIdentity(-1); }
                 if (allDone && !h.completed) { SoundService.play('COMPLETE'); game.updateIdentity(10); ConfettiService.popPoints(x,y,10); }
                 return { ...h, checklist: newC, completed: allDone };
               }
               return h;
             }));
          }}
          onEditHabit={(id, l, c, i) => setHabits((p: any) => p.map((h: any) => h.id === id ? {...h, label: l, checklist: c, icon: i || h.icon} : h))}
          onAddHabit={() => setHabits((p: any) => [...p, {id: Date.now().toString(), label: 'Nuevo Hábito', icon: 'STAR', completed: false, streak: 0, mastered: false, checklist: [{label:'Tarea', completed: false}]}])}
          onDeleteHabit={game.deleteHabit}
          onCommitAntiHabit={(id) => {
             SoundService.play('DAMAGE');
             setAntiHabits((p: any) => p.map((ah: any) => ah.id === id ? {...ah, count: ah.count + 1, lastCommitted: Date.now()} : ah));
             const ah = antiHabits.find((a: any) => a.id === id); if(ah) game.updateIdentity(-ah.penalty);
          }}
          onUpdateAntiHabit={game.updateAntiHabit}
          onAddAntiHabit={game.onAddAntiHabit}
          onDeleteAntiHabit={game.deleteAntiHabit}
          isCompact={isCompact}
        />;
      case 'ROUTINE': return <RoutineWidget
          routine={state.routine}
          isCompact={isCompact}
        />;
      case 'TASKS_PREVIEW': return <TasksPreviewWidget
          taskBlocks={state.taskBlocks}
          isCompact={isCompact}
        />;
      case 'FINANCE_SUMMARY': return <FinanceSummaryWidget
          walletBalance={state.walletBalance}
          totalSavings={game.totalSavings}
          totalActiveDebt={game.totalActiveDebt}
          dailyIncome={game.dailyFinancials.income}
          dailyExpense={game.dailyFinancials.expense}
          isCompact={isCompact}
        />;
      default: return null;
    }
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in relative">
       
       {/* FLOATING CUSTOMIZATION FAB (Zero-layout space) */}
       {!isEditMode && (
         <button 
           onClick={() => { setIsEditMode(true); SoundService.play('CLICK'); }}
           className="fixed bottom-24 right-6 z-50 w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 group border border-slate-700/50"
           title="Personalizar distribución y ocultar/mostrar paneles del Inicio"
         >
           <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" />
         </button>
       )}
       
       {/* EXPANDED MODAL */}
       <ModalExpanded isOpen={!!expandedWidgetId} onClose={() => setExpandedWidgetId(null)}>
         {expandedWidgetId && renderWidgetContent(state.dashboardLayout.find((w: any) => w.id === expandedWidgetId)?.type || '', false)}
       </ModalExpanded>

       {/* GRID */}
       <div className={`grid grid-cols-12 gap-4 md:gap-6 pb-20 md:grid flex overflow-x-auto snap-x snap-mandatory no-scrollbar md:overflow-visible ${resizingWidget ? 'cursor-ew-resize select-none' : ''}`}>
           {state.dashboardLayout.map((widget: any, index: number) => {
              const isHqHiddenBySettings = widget.type === 'HQ' && 
                state.gameRules?.showClients === false && 
                state.gameRules?.showCognitiveLoad === false;
              if (isHqHiddenBySettings && !isEditMode) return null;

              return (
                <DashboardWidget 
                  key={widget.id} 
                  widget={widget} 
                  index={index} 
                  isEditMode={isEditMode} 
                  onDragStart={handleDragStart} 
                  onDragEnter={handleDragEnter} 
                  onToggleVisibility={toggleVisibility} 
                  onResizeStart={startResizing} 
                  onClick={(w) => { if(!isEditMode && w.colSpan <= 3) { setExpandedWidgetId(w.id); SoundService.play('HOVER'); } }}
                >
                   {renderWidgetContent(widget.type, widget.colSpan <= 3)}
                </DashboardWidget>
              );
           })}
           
           {/* EMPTY STATE */}
           {!state.dashboardLayout.some((w: any) => w.isVisible) && !isEditMode && (
              <div className="col-span-12 py-32 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-300 rounded-3xl min-w-[85vw] snap-center">
                 <LayoutDashboard className="w-16 h-16 mb-4 opacity-50" /><h3 className="text-lg font-bold">Escritorio Limpio</h3><button onClick={() => setIsEditMode(true)} className="mt-4 px-6 py-2 bg-slate-800 text-white rounded-full font-bold text-sm">Personalizar</button>
              </div>
           )}
       </div>

       {/* MISSION MODAL - MANAGED INTERNALLY */}
       {selectedLevel && (
         <GoalTacticalView 
            level={selectedLevel} allLevels={levels} isOpen={!!selectedLevel} onClose={() => setSelectedLevelId(null)} 
            locks={selectedLevelLocks} linkedDebts={selectedLevel.type === 'DEBT' ? state.debts.filter((d: any) => selectedLevel.linkedDebtIds?.includes(d.id)) : []} allDebts={selectedLevel.type === 'DEBT' ? state.debts : []} habits={habits} walletBalance={state.walletBalance}
            onSelectLevel={(level, locks) => { setSelectedLevelId(level.id); setSelectedLevelLocks(locks); }} 
            onUpdateLevel={game.updateConquestLevel} 
            onCompleteLevel={game.completeMission} 
            onAllocateFunds={game.investInMission}
            onEarnPoints={game.updateIdentity}
         />
       )}

       {/* EDIT MODE BAR */}
       {isEditMode && (
         <div className="fixed bottom-0 left-0 right-0 z-[60] bg-white border-t border-slate-200 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 animate-[fadeIn_0.3s_ease-out]">
            <div className="max-w-7xl mx-auto flex justify-between items-center flex-col md:flex-row gap-4">
               <div className="text-center md:text-left"><h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Constructor de Interfaz</h3><p className="text-xs text-slate-500">Arrastra para reordenar. (Resize solo en Desktop)</p></div>
               <div className="flex gap-2 flex-wrap justify-center">
                  {state.dashboardLayout.filter((w: any) => !w.isVisible).map((w: any) => (
                     <button key={w.id} onClick={() => toggleVisibility(w.id)} className="px-4 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs flex items-center gap-2 border border-indigo-100 shadow-sm hover:bg-indigo-100"><Plus className="w-4 h-4" /> {WIDGET_LABELS[w.type] ?? w.type}</button>
                  ))}
                  <button onClick={() => { setIsEditMode(false); SoundService.play('SUCCESS'); }} className="px-8 py-3 bg-black text-white rounded-xl font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:scale-105 transition-transform"><Check className="w-4 h-4" /> Guardar</button>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};
