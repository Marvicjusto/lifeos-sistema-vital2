import React, { useState, useMemo, useEffect } from 'react';
import { 
  GripVertical, Star, Flame, ChevronDown, ListTodo, Zap, ShieldAlert,
  ArrowDownToLine, Clock, Target, Rocket, Sun, Check, Moon, X, Play
} from 'lucide-react';
import { 
  DndContext, closestCorners, useSensor, useSensors, 
  PointerSensor, DragOverlay, DragStartEvent, DragEndEvent,
  useDraggable, useDroppable,
  KeyboardSensor,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import { 
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
  sortableKeyboardCoordinates
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';

import { SimpleTaskBlock } from '../../types';
import { SoundService } from '../../services/soundService';
import { getRoutineStepStyle } from '../../utils/routineIcons';

interface PriorityPlannerProps {
  game: any;
}

// ─── Subcomponents for DnD ──────────────────────────────────────────────────

const SortableBlock = ({ id, block, index, handleMoveUp, handleMoveDown, handleMoveToSection }: any) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id, 
    data: { type: 'PRIORITIZED_BLOCK', block } 
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  let listType = 'NORMAL';
  if (index < 3) listType = 'URGENT';
  else if (index < 5) listType = 'IMPORTANT';

  const bgClass = listType === 'URGENT' ? 'bg-red-50/80 border-red-200 shadow-red-100/50' : listType === 'IMPORTANT' ? 'bg-amber-50/80 border-amber-200 shadow-amber-100/50' : 'bg-indigo-50/80 border-indigo-200 shadow-indigo-100/50';
  const textClass = listType === 'URGENT' ? 'text-red-500' : listType === 'IMPORTANT' ? 'text-amber-500' : 'text-indigo-500';
  const hoverClass = listType === 'URGENT' ? 'hover:bg-red-100' : listType === 'IMPORTANT' ? 'hover:bg-amber-100' : 'hover:bg-indigo-100';
  const badgeClass = listType === 'URGENT' ? 'bg-red-500' : listType === 'IMPORTANT' ? 'bg-amber-500' : 'bg-indigo-500';

  const taskCount = block.tasks.length + (block.stages || []).reduce((acc: number, s: any) => acc + s.tasks.length, 0);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      ref={setNodeRef} 
      style={style} 
      className={`relative group min-h-[64px] ${bgClass} border rounded-2xl flex items-center gap-4 px-4 shadow-sm hover:shadow-md transition-all duration-200 
        ${isDragging ? 'opacity-0 scale-95 border-dashed border-2 border-indigo-200 bg-indigo-50/20' : ''}`}
    >
      {!isDragging && (
        <>
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 -ml-2 text-slate-300 hover:text-slate-500 transition-colors">
            <GripVertical className="w-5 h-5" />
          </div>

          <div className={`w-8 h-8 ${badgeClass} text-white rounded-xl flex items-center justify-center font-black text-sm shrink-0 shadow-lg shadow-current/20`}>
            {index + 1}
          </div>

          <div className="flex-1 min-w-0 py-2">
            <p className="text-sm font-black text-slate-800 truncate tracking-tight">{block.title}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className={`px-1.5 py-0.5 rounded-md ${bgClass} border border-current/10 flex items-center gap-1`}>
                 <span className={`text-[8px] font-black uppercase tracking-widest ${textClass}`}>{taskCount} TAREAS</span>
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter opacity-60">| {block.category}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
             <button onClick={() => handleMoveToSection('TODAY')} className={`p-2 rounded-xl ${hoverClass} ${textClass} transition-colors`} title="Mover a Hoy">
               <Sun className="w-4 h-4 fill-current" />
             </button>
             <button onClick={() => handleMoveToSection('POSTPONED')} className={`p-2 rounded-xl ${hoverClass} ${textClass} transition-colors`} title="Mover a Mañana">
               <Moon className="w-4 h-4 fill-current" />
             </button>
          </div>
        </>
      )}
    </motion.div>
  );
};

const DraggableBlock = ({ block }: any) => {
  const isPrioritized = !!block.priorityType;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ 
     id: block.id, 
     data: { type: 'SOURCE_BLOCK', block },
     disabled: isPrioritized
  });

  const taskCount = block.tasks.length + (block.stages || []).reduce((acc: number, s: any) => acc + s.tasks.length, 0);

  let typeBadge = null;
  if (isPrioritized) {
      if (block.priorityLevel <= 3) typeBadge = <div className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-red-100 text-red-600 border border-red-200">Urgente</div>;
      else if (block.priorityLevel <= 5) typeBadge = <div className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-amber-100 text-amber-600 border border-amber-200">Importante</div>;
      else typeBadge = <div className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-indigo-100 text-indigo-600 border border-indigo-200">En Foco</div>;
  }

  return (
    <div 
      ref={setNodeRef} {...attributes} {...listeners}
      className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-200 bg-white border-slate-100 hover:border-indigo-200 hover:shadow-md cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-20 scale-95' : ''}`}
    >
      <div className="text-slate-300 group-hover:text-indigo-300 transition-colors"><GripVertical className="w-4 h-4" /></div>
      <div className="w-9 h-9 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center shrink-0 border border-slate-100">
         <ListTodo className="w-4 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-700 truncate">{block.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{taskCount} Tareas</p>
           <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-tighter opacity-60">| {block.category}</span>
        </div>
      </div>
    </div>
  );
};

const DroppableZone = ({ id, items, children }: any) => {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div 
      ref={setNodeRef} 
      className={`min-h-[640px] p-4 rounded-[32px] border-2 border-dashed transition-all duration-500 flex flex-col gap-3 ${isOver ? 'border-indigo-400 bg-indigo-50/40 shadow-inner' : 'border-slate-200 bg-slate-50/30'}`}
    >
      <AnimatePresence mode="popLayout">
        {items.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 flex flex-col items-center justify-center text-slate-400 py-20"
          >
            <div className="w-16 h-16 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-6 animate-bounce-subtle">
               <ArrowDownToLine className="w-8 h-8 text-indigo-300" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-center leading-relaxed max-w-[200px]">
              Arrastra listas aquí<br/>
              <span className="text-[10px] font-bold text-slate-300 mt-1 block">La cascada inteligente las ordenará por prioridad</span>
            </p>
          </motion.div>
        ) : children}
      </AnimatePresence>
    </div>
  );
};

// ─── Main Component ─────────────────────────────────────────────────────────

export const PriorityPlanner: React.FC<PriorityPlannerProps> = ({ game }) => {
  const { state: { taskBlocks }, setPriorityOrder, moveBlock } = game;

  // --- ROUTINE MODAL STATE & TRIGGER ---
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  const routine = game.state.routine || {
    phase: 'IDLE',
    customSteps: []
  };

  useEffect(() => {
    const sessionDismissed = sessionStorage.getItem('dismissed_routine_prompt');
    if (routine.phase === 'IDLE' && !sessionDismissed) {
      setShowRoutineModal(true);
    }
  }, [routine.phase]);

  const handleStartRoutine = () => {
    setShowRoutineModal(false);
    game.startRoutinePrep();
  };

  const handleCloseRoutineModal = () => {
    sessionStorage.setItem('dismissed_routine_prompt', 'true');
    setShowRoutineModal(false);
    SoundService.play('CLICK');
  };

  // --- ELITE AUDIT STATE ---
  const [isAuditing, setIsAuditing] = useState(false);
  const [currentAuditIndex, setCurrentAuditIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [auditScores, setAuditScores] = useState<Record<string, number>>({});
  const [isAuditFinished, setIsAuditFinished] = useState(false);

  const activeBlocks = useMemo(() => {
    return taskBlocks.filter((b: SimpleTaskBlock) => {
      const hasTasks = b.tasks.length > 0 || (b.stages || []).some(s => s.tasks.length > 0);
      return (b.section === 'TODAY' || b.section === 'POSTPONED') && hasTasks;
    });
  }, [taskBlocks]);

  // Stable list of prioritized blocks
  const rawPrioritized = useMemo(() => {
    return activeBlocks
      .filter((b: SimpleTaskBlock) => !!b.priorityType)
      .sort((a: any, b: any) => (a.priorityLevel || 0) - (b.priorityLevel || 0));
  }, [activeBlocks]);

  // Final display order (Audit-aware)
  const prioritizedBlocks = useMemo(() => {
    if (isAuditFinished) {
      return [...rawPrioritized].sort((a, b) => (auditScores[b.id] || 0) - (auditScores[a.id] || 0));
    }
    return rawPrioritized;
  }, [rawPrioritized, isAuditFinished, auditScores]);

  const backpackBlocks = useMemo(() => {
    return activeBlocks.filter((b: SimpleTaskBlock) => !b.priorityType);
  }, [activeBlocks]);

  const handleMoveToSection = (blockId: string, section: 'TODAY' | 'POSTPONED') => {
    SoundService.play('CLICK');
    const newOrder = prioritizedBlocks.filter(b => b.id !== blockId).map(b => b.id);
    setPriorityOrder(newOrder);
    moveBlock(blockId, section);
  };

  const swapPriority = (idx1: number, idx2: number) => {
    if (idx1 < 0 || idx2 < 0 || idx1 >= prioritizedBlocks.length || idx2 >= prioritizedBlocks.length) return;
    const arr = prioritizedBlocks.map(b => b.id);
    const temp = arr[idx1];
    arr[idx1] = arr[idx2];
    arr[idx2] = temp;
    setPriorityOrder(arr);
  };

  // --- AUDIT LOGIC ---
  const auditTasks = useMemo(() => rawPrioritized.slice(0, 5), [rawPrioritized]);
  
  const QUESTIONS = [
    {
      id: 'STATUS',
      title: '¿Cuál es el estado de esta tarea ahora mismo?',
      options: [
        { lab: 'Cliente esperando activamente', score: 100, zone: '🔴 Urgente', desc: 'Alguien te escribió y espera' },
        { lab: 'Tengo trabajo mío pendiente', score: 50, zone: '🟡 Importante', desc: 'Depende solo de ti, sin presión externa' },
        { lab: 'Está bloqueado por algo externo', score: 10, zone: '⚪ Normal', desc: 'No puedes avanzar aunque quieras' },
        { lab: 'Ya está resuelto', score: -1, zone: '✅ Fuera', desc: 'Hecho' }
      ]
    }
  ];

  const handleAnswer = (score: number) => {
    if (!auditTasks[currentAuditIndex]) return;
    
    const currentBlockId = auditTasks[currentAuditIndex].id;
    
    if (score === -1) {
      // "Ya está resuelto" -> Remove from priority
      const newOrder = prioritizedBlocks.filter(b => b.id !== currentBlockId).map(b => b.id);
      setPriorityOrder(newOrder);
      
      // Move to next immediately
      if (currentAuditIndex < auditTasks.length - 1) {
        setCurrentAuditIndex(v => v + 1);
        setCurrentQuestionIndex(0);
        SoundService.play('SUCCESS');
      } else {
        finishAudit();
      }
      return;
    }
    
    setAuditScores(prev => ({
      ...prev,
      [currentBlockId]: score
    }));

    if (currentAuditIndex < auditTasks.length - 1) {
      setCurrentAuditIndex(v => v + 1);
      setCurrentQuestionIndex(0);
      SoundService.play('SUCCESS');
    } else {
      finishAudit();
    }
  };

  const resetAudit = () => {
    setIsAuditing(false);
    setCurrentAuditIndex(0);
    setCurrentQuestionIndex(0);
    setAuditScores({});
    setIsAuditFinished(false);
    SoundService.play('CLICK');
  };

  const finishAudit = () => {
    // Generate final order based on audit scores
    const finalOrder = [...rawPrioritized]
      .sort((a, b) => (auditScores[b.id] || 0) - (auditScores[a.id] || 0))
      .map(b => b.id);
    
    setPriorityOrder(finalOrder); // PERSIST TO GLOBAL STATE
    setIsAuditing(false);
    setIsAuditFinished(true);
    SoundService.play('SUCCESS');
  };

  // ─── DnD Kit Setup ────────────────────────────────────────────────────────
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const [activeDragItem, setActiveDragItem] = useState<any>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    SoundService.play('CLICK');
    setActiveDragItem(active.data.current?.block);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragItem(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    
    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'SOURCE_BLOCK') {
       if (overId === 'main-zone' || overData?.type === 'PRIORITIZED_BLOCK') {
          let insertIndex = prioritizedBlocks.length;
          if (overData?.type === 'PRIORITIZED_BLOCK') {
              insertIndex = prioritizedBlocks.findIndex(b => b.id === overId);
          }
          const newOrder = prioritizedBlocks.map(b => b.id);
          newOrder.splice(insertIndex, 0, activeData.block.id);
          setPriorityOrder(newOrder);
          SoundService.play('SUCCESS');
       }
       return;
    }

    if (activeData?.type === 'PRIORITIZED_BLOCK' && activeId !== overId) {
      const oldIndex = prioritizedBlocks.findIndex((b: any) => b.id === activeId);
      const newIndex = prioritizedBlocks.findIndex((b: any) => b.id === overId);
      if (oldIndex !== -1 && newIndex !== -1) {
         const newOrder = arrayMove(prioritizedBlocks.map(b => b.id), oldIndex, newIndex);
         setPriorityOrder(newOrder);
         SoundService.play('SUCCESS');
      }
    }
  };

  const currentTask = auditTasks[currentAuditIndex];

  return (
    <DndContext 
      sensors={sensors} 
      collisionDetection={closestCorners} 
      onDragStart={handleDragStart} 
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col gap-6 px-6 pb-32 pt-0 animate-fade-in max-w-7xl mx-auto w-full">
        
        {/* ROUTINE TRIGGER MODAL */}
        <AnimatePresence>
          {showRoutineModal && (
            <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: -15 }}
                className="bg-slate-900 border border-white/10 rounded-[32px] p-8 max-w-sm w-full text-center relative shadow-2xl overflow-hidden"
              >
                {/* Decorative background glow */}
                <div className="absolute -top-12 -left-12 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

                <button 
                  onClick={handleCloseRoutineModal}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full transition-all"
                  title="Cerrar"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex flex-col items-center gap-6 mt-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20 relative group">
                    <Flame className="w-8 h-8 text-white fill-white/10 animate-pulse" />
                  </div>
                  
                  <div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">Rutina de Poder</h2>
                  </div>

                  <div className="w-full flex flex-col gap-3 mt-2">
                    <button 
                      onClick={handleStartRoutine}
                      className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-750 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 text-white fill-current" />
                      Comenzar
                    </button>
                    
                    <button 
                      onClick={handleCloseRoutineModal}
                      className="w-full py-2 text-slate-500 hover:text-slate-350 font-bold uppercase text-[9px] tracking-wider transition-all text-center"
                    >
                      Saltar por ahora
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* AUDIT MODAL */}
        <AnimatePresence mode="wait">
          {isAuditing && currentTask && (
            <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-xl">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: -20 }}
                className="bg-white rounded-[40px] shadow-2xl max-w-xl w-full overflow-hidden border border-white/20"
              >
                {/* MODAL HEADER */}
                <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Zap className="w-24 h-24 text-amber-400" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                        <ShieldAlert className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black uppercase tracking-tight leading-none">Filtro de Costo Real</h2>
                        <p className="text-amber-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Costo de no hacerlo hoy</p>
                      </div>
                    </div>
                    
                    {/* TASK TITLE DISPLAY */}
                    <motion.div 
                      key={currentTask.id}
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      className="bg-white/5 border border-white/10 p-4 rounded-2xl"
                    >
                      <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1 opacity-60">Lista Actual:</p>
                      <h3 className="text-xl font-black text-white truncate uppercase tracking-tight">
                        {currentTask.title}
                      </h3>
                    </motion.div>
                  </div>
                </div>

                {/* PROGRESS BAR */}
                <div className="h-1.5 w-full bg-slate-100 flex">
                   <motion.div 
                     className="h-full bg-amber-500" 
                     animate={{ width: `${((currentAuditIndex * QUESTIONS.length + currentQuestionIndex + 1) / (auditTasks.length * QUESTIONS.length)) * 100}%` }}
                   />
                </div>

                {/* QUESTION AREA */}
                <div className="p-10">
                  <AnimatePresence mode="wait">
                    <motion.div 
                      key={`${currentAuditIndex}-${currentQuestionIndex}`}
                      initial={{ x: 50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -50, opacity: 0 }}
                      transition={{ type: "spring", damping: 25, stiffness: 200 }}
                      className="flex flex-col gap-6"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-[10px] font-black border border-indigo-100">
                          {currentQuestionIndex + 1}
                        </div>
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">
                          {QUESTIONS[currentQuestionIndex].title}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {QUESTIONS[currentQuestionIndex].options.map((opt) => (
                          <button 
                            key={opt.lab} 
                            onClick={() => handleAnswer(opt.score)}
                            className="group p-5 rounded-2xl border-2 border-slate-100 hover:border-amber-500 hover:bg-amber-50 transition-all text-left flex items-center justify-between"
                          >
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="font-black text-slate-800 group-hover:text-amber-800 transition-colors uppercase text-sm tracking-tight">
                                  {opt.lab}
                                </span>
                                <span className="text-xs font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 group-hover:bg-amber-100 group-hover:text-amber-600 transition-colors">
                                  {opt.zone}
                                </span>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 group-hover:text-amber-600/70 transition-colors">
                                {opt.desc}
                              </p>
                            </div>
                            <div className="w-8 h-8 rounded-full border-2 border-slate-200 group-hover:border-amber-500 group-hover:bg-white flex items-center justify-center transition-all shrink-0">
                               <div className="w-3 h-3 rounded-full bg-amber-500 opacity-0 group-active:opacity-100 transition-opacity" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* FOOTER */}
                <div className="px-10 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                   <button 
                     onClick={resetAudit}
                     className="px-4 py-2 text-slate-400 font-bold uppercase text-[10px] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                   >
                     Abortar Auditoría
                   </button>
                   <div className="flex items-center gap-4">
                      <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">
                        Lista {currentAuditIndex + 1} de {auditTasks.length}
                      </span>
                   </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* HEADER */}
        <div className="bg-slate-900 p-8 rounded-[40px] shadow-2xl overflow-hidden relative border border-white/5">
          <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
             <Rocket className="w-48 h-48 text-indigo-400 rotate-12" />
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-indigo-500/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 text-white rounded-[24px] flex items-center justify-center shadow-xl shadow-red-500/20 ring-4 ring-white/10">
                <Flame className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-none">Planificación de Élite</h2>
                  <button
                    onClick={() => {
                      sessionStorage.removeItem('dismissed_routine_prompt');
                      setShowRoutineModal(true);
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-lg shadow-orange-500/25 active:scale-95 transition-all flex items-center gap-1.5"
                    title="Reiniciar/Simular Rutina de Poder"
                  >
                    <Flame className="w-3.5 h-3.5 text-white fill-current animate-pulse" />
                    Rutina de Poder
                  </button>
                </div>
                <div className="flex items-center gap-2">
                   <Target className="w-4 h-4 text-indigo-400" />
                   <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest opacity-80">Cascada Dinámica de Prioridades</p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 bg-white/5 p-2 rounded-2xl border border-white/10">
               <div className="px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Capacidad Urgente</p>
                  <p className="text-lg font-black text-white">3</p>
               </div>
               <div className="w-px h-10 bg-white/10 self-center" />
               <div className="px-4 py-2 text-center">
                  <p className="text-[10px] font-black text-amber-300 uppercase tracking-widest">Capacidad Importante</p>
                  <p className="text-lg font-black text-white">2</p>
               </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* LEFT: CONTINUOUS PRIORITY LIST */}
          <div className="flex flex-col gap-5 sticky top-4">
            <div className="flex items-center justify-between px-3">
               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-500/10 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-500/20">
                     <ShieldAlert className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Orden de Élite</h3>
               </div>
               <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">{prioritizedBlocks.length} SELECCIONADAS</span>
               </div>
            </div>

            <DroppableZone id="main-zone" items={prioritizedBlocks}>
               <SortableContext items={prioritizedBlocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                  <div className="flex flex-col gap-2">
                     {prioritizedBlocks.map((block, idx) => {
                        let header = null;
                        if (idx === 0) {
                           header = (
                             <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 mt-2 mb-2 pl-2">
                               <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                               <h3 className="text-xs font-black text-red-600 uppercase tracking-widest">Zona Roja: Críticos</h3>
                             </motion.div>
                           );
                        } else if (idx === 3) {
                           header = (
                             <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 mt-6 mb-2 pl-2 border-t border-slate-200/50 pt-6">
                               <div className="w-2 h-2 rounded-full bg-amber-500" />
                               <h3 className="text-xs font-black text-amber-600 uppercase tracking-widest">Zona Ambar: Importantes</h3>
                             </motion.div>
                           );
                        } else if (idx === 5) {
                           header = (
                             <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 mt-6 mb-2 pl-2 border-t border-slate-200/50 pt-6">
                               <div className="w-2 h-2 rounded-full bg-indigo-500" />
                               <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest">Zona Azul: En Foco</h3>
                             </motion.div>
                           );
                        }

                        return (
                           <React.Fragment key={block.id}>
                              {header}
                              <SortableBlock 
                                 id={block.id} 
                                 block={block} 
                                 index={idx} 
                                 handleMoveUp={() => swapPriority(idx, idx - 1)}
                                 handleMoveDown={() => swapPriority(idx, idx + 1)}
                                 handleMoveToSection={(section) => handleMoveToSection(block.id, section)}
                              />
                           </React.Fragment>
                        );
                     })}
                  </div>
               </SortableContext>
            </DroppableZone>

            {/* AUDIT TRIGGER BUTTON */}
            {prioritizedBlocks.length > 0 && !isAuditFinished && (
               <motion.button
                 initial={{ y: 20, opacity: 0 }}
                 animate={{ y: 0, opacity: 1 }}
                 onClick={() => setIsAuditing(true)}
                 className="w-full py-6 bg-slate-900 text-white rounded-[32px] font-black uppercase tracking-widest shadow-2xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-4 group"
               >
                 <Zap className="w-6 h-6 text-amber-400 group-hover:scale-125 transition-transform" />
                 Aplicar Filtro de Costo Real
               </motion.button>
            )}

            {isAuditFinished && (
               <div className="flex flex-col gap-3">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-3xl flex items-center gap-4">
                     <div className="w-10 h-10 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg">
                        <Check className="w-6 h-6" />
                     </div>
                     <div>
                        <p className="text-xs font-black text-emerald-700 uppercase tracking-widest">Orden Optimizado</p>
                        <p className="text-[10px] font-bold text-emerald-500 uppercase">La Auditoría ha priorizado tus tareas por impacto real.</p>
                     </div>
                  </div>
                  <button 
                    onClick={resetAudit}
                    className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all"
                  >
                    Reiniciar Auditoría / Volver Atrás
                  </button>
               </div>
            )}
          </div>

          {/* RIGHT: ALL LISTS */}
          <div className="flex flex-col gap-5 sticky top-4">
            <div className="flex items-center justify-between px-3">

               <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center border border-slate-200">
                     <ListTodo className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Mochila de Hoy</h3>
               </div>
               <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">{activeBlocks.length} TOTAL</span>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200 shadow-xl shadow-slate-200/20 overflow-hidden flex flex-col h-[640px]">
              <div className="overflow-y-auto p-4 custom-scrollbar flex flex-col gap-2">
                {backpackBlocks.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center text-slate-300 italic text-sm font-medium">
                    No hay listas disponibles
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    {/* TODAY SECTION */}
                    {backpackBlocks.some((b: any) => b.section === 'TODAY') && (
                      <div className="flex items-center gap-2 px-1 mb-3 pt-2">
                        <Sun className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
                        <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Listas de Hoy</span>
                      </div>
                    )}
                    <div className="flex flex-col gap-2">
                       {backpackBlocks.filter((b: any) => b.section === 'TODAY').map((block: any) => (
                          <DraggableBlock key={block.id} block={block} />
                       ))}
                    </div>

                    {/* GENERAL / POSTPONED SECTION */}
                    {backpackBlocks.some((b: any) => b.section !== 'TODAY') && (
                      <div className="flex items-center gap-2 px-1 mt-6 mb-3 pt-4 border-t border-slate-100">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Archivo / Pospuestas</span>
                      </div>
                    )}
                    <div className="flex flex-col gap-2">
                       {backpackBlocks.filter((b: any) => b.section !== 'TODAY').map((block: any) => (
                          <DraggableBlock key={block.id} block={block} />
                       ))}
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>

        {/* Drag Overlay for smooth animations */}
        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}>
           {activeDragItem ? (
              <div className="flex items-center gap-4 p-4 rounded-2xl border-2 border-indigo-400 bg-white shadow-2xl opacity-100 scale-105 rotate-2 cursor-grabbing ring-4 ring-indigo-500/10">
                 <div className="text-indigo-500"><GripVertical className="w-5 h-5" /></div>
                 <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                    <ListTodo className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-sm font-black text-slate-800 tracking-tight">{activeDragItem.title}</p>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{activeDragItem.category}</p>
                 </div>
              </div>
           ) : null}
        </DragOverlay>

      </div>
    </DndContext>
  );
};

