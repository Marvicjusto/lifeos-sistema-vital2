import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Flame, Check, Play, Settings, X, Zap, Smartphone, Coffee, Plus, RefreshCw, Target, Pause, SkipForward, PowerOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { useIsMobile } from '../../hooks/useIsMobile';
import { SoundService } from '../../services/soundService';
import { getRoutineStepStyle } from '../../utils/routineIcons';
import { PriorityPlanner } from './PriorityPlanner';
import { PriorityPlannerMobile } from './PriorityPlannerMobile';

interface DopamineRoutineViewProps {
  game: LifeGameHook;
}

const formatTime = (secs: number) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export const DopamineRoutineView: React.FC<DopamineRoutineViewProps> = ({ game }) => {
  const isMobile = useIsMobile(1024);
  const { state, startRoutinePrep, toggleRoutineStep, setRoutineCustomSteps, completeSprint, skipSprint, confirmDisconnect, nextFocusSegment, abortRoutine, togglePauseFocus } = game as any;
  
  const routine = state.routine || {
    phase: 'IDLE',
    customSteps: [],
    focusSegment: 0,
    blocksCompleted: 0,
    streak: 0,
    isPaused: false
  };

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [newStepText, setNewStepText] = useState('');
  const [newStepMins, setNewStepMins] = useState(5);
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 30);
  };

  // --- 1. SPRINT TIMER (10 MINS) ---
  const [sprintSecs, setSprintSecs] = useState(10 * 60);
  useEffect(() => {
    let int: any;
    if (routine.phase === 'MOBILE_SPRINT' && routine.sprintStartTime) {
       int = setInterval(() => {
          const passed = Math.floor((Date.now() - routine.sprintStartTime!) / 1000);
          setSprintSecs(Math.max(0, 10 * 60 - passed));
       }, 1000);
    }
    return () => clearInterval(int);
  }, [routine.phase, routine.sprintStartTime]);


  // --- 2. PC FOCUS TIMER (90 MINS CYCLE) ---
  const [focusSecs, setFocusSecs] = useState(0);
  const isFocus = routine.focusSegment % 2 === 0; 
  const currentSegmentDuration = isFocus ? 30 * 60 : 5 * 60;

  useEffect(() => {
    let int: any;
    if (routine.phase === 'PC_FOCUS') {
       if (routine.isPaused) {
          // Si está pausado, mantenemos el timeRemainingMs calculado
          setFocusSecs(Math.floor((routine.timeRemainingMs || currentSegmentDuration * 1000) / 1000));
       } else if (routine.focusStartTime) {
          int = setInterval(() => {
             const baseDurationMs = routine.timeRemainingMs || (currentSegmentDuration * 1000);
             const passedMs = Date.now() - routine.focusStartTime!;
             const remainingMs = Math.max(0, baseDurationMs - passedMs);
             
             setFocusSecs(Math.floor(remainingMs / 1000));
             
             if (remainingMs === 0) {
                SoundService.play('SUCCESS');
                nextFocusSegment();
             }
          }, 1000);
       }
    }
    return () => clearInterval(int);
  }, [routine.phase, routine.focusStartTime, routine.focusSegment, routine.isPaused, routine.timeRemainingMs]);


  // --- 3. MOBILE PREP FULL-SCREEN TIMER ---
  const currentPrepStep = useMemo(() => routine.customSteps.find(s => !s.isCompleted), [routine.customSteps]);
  const [prepSecs, setPrepSecs] = useState(0);

  useEffect(() => {
    if (routine.phase === 'MOBILE_PREP' && currentPrepStep) {
      // Al entrar en un nuevo paso, reiniciamos el contador según sus minutos
      const duration = (currentPrepStep.durationMins || 5) * 60;
      setPrepSecs(duration);
    }
  }, [routine.phase, currentPrepStep?.id]);

  useEffect(() => {
    let int: any;
    if (routine.phase === 'MOBILE_PREP' && currentPrepStep && prepSecs > 0) {
      int = setInterval(() => {
        setPrepSecs(s => Math.max(0, s - 1));
      }, 1000);
    }
    return () => clearInterval(int);
  }, [routine.phase, currentPrepStep?.id, prepSecs]);


  // --- ACTIONS ---
  const handleAddStep = () => {
     if (!newStepText.trim()) return;
     const newSteps = [...routine.customSteps, { id: Date.now().toString(), label: newStepText, isCompleted: false, durationMins: newStepMins }];
     setRoutineCustomSteps(newSteps);
     setNewStepText('');
     setNewStepMins(5);
  };

  const handleRemoveStep = (id: string) => {
     setRoutineCustomSteps(routine.customSteps.filter(s => s.id !== id));
  };

  const handleResetSteps = () => {
     setRoutineCustomSteps([
         { id: '1', label: 'Tomar agua', isCompleted: false, durationMins: 2 },
         { id: '2', label: 'Preparar café', isCompleted: false, durationMins: 5 },
         { id: '3', label: 'Hacer ejercicio', isCompleted: false, durationMins: 15 },
         { id: '4', label: 'Servir café', isCompleted: false, durationMins: 2 },
         { id: '5', label: 'Organizar escritorio', isCompleted: false, durationMins: 3 },
         { id: '6', label: 'Escribirle a Papi', isCompleted: false, durationMins: 5 },
         { id: '7', label: 'Escribirle a Mami', isCompleted: false, durationMins: 5 }
     ]);
  };

  useEffect(() => {
    if (routine.phase === 'IDLE' && routine.customSteps.some(s => s.label === 'Escribirle a Papu y a Mimui')) {
      handleResetSteps();
    }
  }, [routine.phase, routine.customSteps]);

  const handlePauseToggle = () => {
     const remainingMs = focusSecs * 1000;
     togglePauseFocus(remainingMs);
  };

  const handleCompleteSubtask = (taskId: string) => {
    if (!topUrgentBlock) return;
    SoundService.play('SUCCESS');
    game.handleCompleteTask(topUrgentBlock.id, taskId);
  };

  const handleNextMission = () => {
    if (!topUrgentBlock) return;
    SoundService.play('SUCCESS');
    
    let allPending: any[] = [];
    if (topUrgentBlock.tasks) {
       allPending.push(...topUrgentBlock.tasks.filter((t: any) => !t.isCompleted && !t.completed));
    }
    if (topUrgentBlock.stages) {
       topUrgentBlock.stages.forEach((s: any) => {
          if (s.tasks) allPending.push(...s.tasks.filter((t: any) => !t.isCompleted && !t.completed));
       });
    }

    if (allPending.length > 0) {
       game.handleCompleteTask(topUrgentBlock.id, allPending[0].id);
    } else {
       game.moveBlock(topUrgentBlock.id, 'COMPLETED');
    }
  };

  const handleSkipMission = () => {
    if (!topUrgentBlock) return;
    SoundService.play('CLICK');
    game.moveBlock(topUrgentBlock.id, 'POSTPONED');
  };

  const topUrgentBlock = useMemo(() => {
    const todayBlocks = state.taskBlocks.filter(b => b.section === 'TODAY');
    if (todayBlocks.length === 0) return null;
    return todayBlocks.sort((a, b) => (a.priorityLevel || 99) - (b.priorityLevel || 99))[0];
  }, [state.taskBlocks]);

  // UI Renders

  if (routine.phase === 'IDLE' || isConfigOpen) {
    return (
      <div className="flex flex-col min-h-full items-center p-6 animate-fade-in text-center pb-32">
         <div className="w-32 h-32 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/30 mb-8 animate-bounce-subtle shrink-0 mt-8">
            <Flame className="w-16 h-16 text-white" />
         </div>
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tight mb-2">Rutina de Poder</h2>
         <p className="text-slate-500 mb-8 font-medium">Configura tus pasos iniciales y arranca.</p>
         
         <div className="w-full max-w-lg bg-white border border-slate-200 rounded-[32px] p-6 shadow-xl text-left mb-8">
            <div className="flex items-center justify-between mb-4">
               <h3 className="font-black text-slate-700 uppercase tracking-widest text-sm">Preparación ({routine.customSteps.length})</h3>
               <div className="flex items-center gap-3">
                 <button onClick={handleResetSteps} className="text-slate-400 hover:text-indigo-500 transition-colors" title="Restaurar a pasos por defecto">
                   <RefreshCw className="w-5 h-5" />
                 </button>
                 <Settings className="w-5 h-5 text-slate-400" />
               </div>
            </div>
            
            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
               {routine.customSteps.map(step => {
                  const style = getRoutineStepStyle(step.label);
                  const Icon = style.icon;
                  return (
                  <div key={step.id} className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all group ${style.bgLightClass} ${style.borderClass}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${style.bgClass} text-white`}>
                       <Icon className="w-4 h-4" />
                     </div>
                     <div className="flex-1 min-w-0">
                       <p className={`font-black truncate ${style.textClass}`}>{step.label}</p>
                       <p className={`text-[10px] font-bold uppercase tracking-widest opacity-60 ${style.textClass}`}>{step.durationMins || 5} min</p>
                     </div>
                     <button onClick={() => handleRemoveStep(step.id)} className={`opacity-0 group-hover:opacity-100 p-2 transition-all ${style.textClass} hover:opacity-70`}><X className="w-4 h-4" /></button>
                  </div>
                  );
               })}
            </div>

            <div className="flex gap-2 bg-slate-50 p-2 rounded-[24px] border border-slate-200">
               <input 
                  value={newStepText} onChange={e => setNewStepText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddStep()}
                  placeholder="Ej. Bañarme..."
                  className="flex-1 bg-transparent px-4 py-3 font-black text-slate-700 outline-none placeholder:text-slate-400"
               />
               <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                 <input 
                    type="number" min="1" max="60"
                    value={newStepMins} onChange={e => setNewStepMins(Number(e.target.value))}
                    className="w-12 bg-transparent font-black text-slate-700 outline-none text-center"
                 />
                 <span className="text-[10px] font-black text-slate-400 uppercase mr-2">min</span>
               </div>
               <button onClick={handleAddStep} className="w-12 h-12 bg-slate-900 text-white rounded-[20px] flex items-center justify-center hover:bg-slate-800 active:scale-95 transition-transform"><Plus className="w-5 h-5" /></button>
            </div>
         </div>

         <div className="w-full max-w-lg mt-auto pb-8">
           <button 
             onClick={() => { setIsConfigOpen(false); startRoutinePrep(); }}
             className="w-full py-6 bg-slate-900 hover:bg-black text-white rounded-[32px] font-black uppercase tracking-widest text-lg shadow-2xl shadow-slate-900/30 active:scale-95 transition-all flex items-center justify-center gap-3"
           >
              <Play className="w-6 h-6 text-amber-400 fill-current" />
              INICIAR RUTINA
           </button>
         </div>
      </div>
    );
  }

  // --- MOBILE PREP FULL SCREEN IMMERSIVE ---
  if (routine.phase === 'MOBILE_PREP') {
     if (!currentPrepStep) return null;

     const style = getRoutineStepStyle(currentPrepStep.label);
     const Icon = style.icon;
     const maxSecs = (currentPrepStep.durationMins || 5) * 60;
     const progress = ((maxSecs - prepSecs) / maxSecs) * 100;

     return createPortal(
        <motion.div 
          initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.95 }}
          animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center px-6 py-12 bg-gradient-to-b ${style.gradient} text-white`}
        >
           
           {/* RESET BUTTON */}
           <button onClick={abortRoutine} className="absolute top-8 right-8 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all backdrop-blur-md">
             <PowerOff className="w-5 h-5 text-white" />
           </button>

           <div className="absolute top-8 left-8 flex gap-2">
             {routine.customSteps.map(s => (
                <div key={s.id} className={`w-3 h-3 rounded-full ${s.isCompleted ? 'bg-white' : s.id === currentPrepStep.id ? 'bg-white/50 animate-pulse' : 'bg-white/20'}`} />
             ))}
           </div>
           
           <motion.div 
             key={currentPrepStep.id}
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="flex-1 flex flex-col items-center justify-center w-full"
           >
             <div className="w-24 h-24 md:w-32 md:h-32 bg-white/20 rounded-[2rem] md:rounded-[3rem] backdrop-blur-xl flex items-center justify-center mb-6 md:mb-10 shadow-2xl border border-white/30">
               <Icon className="w-12 h-12 md:w-16 md:h-16 text-white" strokeWidth={1.5} />
             </div>
             
             <h2 className="text-3xl md:text-5xl lg:text-7xl font-black text-center leading-tight tracking-tighter mb-2 md:mb-4 drop-shadow-lg px-4">
               {currentPrepStep.label}
             </h2>

             <div className="text-6xl md:text-8xl lg:text-[10rem] font-black font-mono tracking-tighter tabular-nums drop-shadow-2xl opacity-90 my-4 md:my-8">
               {formatTime(prepSecs)}
             </div>

             <div className="w-full max-w-sm h-4 bg-black/20 rounded-full overflow-hidden shadow-inner p-1 mb-16">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-white rounded-full relative overflow-hidden"
                 >
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIi8+PC9zdmc+')] opacity-20" />
                 </motion.div>
             </div>
             
             <button 
               onClick={() => { SoundService.play('SUCCESS'); toggleRoutineStep(currentPrepStep.id); }}
               className="w-full max-w-[16rem] md:max-w-xs py-4 md:py-6 bg-white text-slate-900 rounded-[24px] md:rounded-[32px] font-black uppercase tracking-widest text-xl md:text-2xl shadow-2xl active:scale-95 transition-transform flex items-center justify-center gap-3"
             >
                <Check className="w-6 h-6 md:w-8 md:h-8" strokeWidth={3} />
                Hecho
              </button>
           </motion.div>
        </motion.div>,
        document.body
     );
  }

  // --- MOBILE SPRINT EMBED ---
  if (routine.phase === 'MOBILE_SPRINT') {
     return createPortal(
        <div className="fixed inset-0 z-[99999] bg-[#fdfbf2] animate-fade-in flex flex-col">
           {/* FLOATING SPRINT TIMER OVERLAY (DYNAMIC ISLAND) */}
           <div className="absolute top-4 left-0 right-0 z-50 pointer-events-none flex justify-center px-4">
             <motion.div 
               layout
               initial={false}
               animate={{ 
                 width: isScrolled ? 'auto' : '100%',
                 borderRadius: isScrolled ? 9999 : 24,
                 padding: isScrolled ? '8px 24px' : '16px'
               }}
               className="bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-2xl shadow-orange-500/40 pointer-events-auto border border-orange-400 flex items-center justify-between overflow-hidden"
             >
                <AnimatePresence mode="popLayout">
                  {!isScrolled && (
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20, scale: 0.8 }}
                      className="flex items-center gap-3 mr-4 whitespace-nowrap"
                    >
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center animate-pulse shrink-0">
                        <Zap className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-black text-sm uppercase tracking-widest">Organiza tu día</h3>
                        <p className="text-orange-100 text-[10px] font-bold">Planificación Élite</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <motion.div 
                  layout
                  className={`font-black font-mono tracking-tighter tabular-nums drop-shadow-md transition-all duration-300 ${isScrolled ? 'text-xl' : 'text-3xl'}`}
                >
                   {formatTime(sprintSecs)}
                </motion.div>
             </motion.div>
           </div>

           {/* MAIN PRIORITY PLANNER EMBED */}
           <div className="flex-1 pt-24 pb-32 overflow-y-auto px-4 custom-scrollbar" onScroll={handleScroll}>
             {isMobile ? <PriorityPlannerMobile game={game} /> : <PriorityPlanner game={game} />}
           </div>

           {/* FLOATING ACTION BUTTONS */}
           <div className="absolute bottom-6 left-6 right-6 flex gap-3 z-50">
              <button onClick={skipSprint} className="py-4 px-6 bg-white border border-slate-200 text-slate-500 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all active:bg-slate-50 shadow-xl">
                 Saltar
              </button>
              <button onClick={completeSprint} className="flex-1 py-4 bg-slate-900 text-white rounded-[24px] font-black uppercase tracking-widest text-sm shadow-xl shadow-slate-900/30 active:scale-95 transition-all">
                 ¡Listo, todo en orden!
              </button>
           </div>
        </div>,
        document.body
     );
  }

  // --- MOBILE DISCONNECT ---
  if (routine.phase === 'MOBILE_DISCONNECT') {
     return createPortal(
        <motion.div 
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          className="fixed inset-0 z-[99999] p-6 flex items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-800 text-white text-center"
        >
           <div className="w-full max-w-md mx-auto flex flex-col items-center">
              <motion.div 
                animate={{ y: [0, -20, 0] }} 
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="w-40 h-40 bg-white/10 backdrop-blur-md rounded-[3rem] border border-white/20 flex items-center justify-center mb-12 shadow-2xl"
              >
                 <Smartphone className="w-20 h-20 text-white opacity-80" />
              </motion.div>
              
              <h2 className="text-5xl font-black uppercase tracking-tight mb-6">Desconexión</h2>
              <p className="text-indigo-100 text-xl mb-12 max-w-sm font-medium leading-relaxed">
                 Es momento de dejar el celular. Ponlo en silencio total, aléjalo de tu vista y dirígete a la PC para iniciar el Bloque Profundo.
              </p>

              <button onClick={confirmDisconnect} className="w-full max-w-sm py-6 bg-white text-indigo-600 rounded-[32px] font-black uppercase tracking-widest text-xl shadow-2xl shadow-indigo-900/50 active:scale-95 transition-all flex items-center justify-center gap-3">
                 <Target className="w-6 h-6" />
                 Estoy en la PC
              </button>
           </div>
        </motion.div>,
        document.body
     );
  }

  // --- PC FOCUS IMMERSIVE ---
  if (routine.phase === 'PC_FOCUS') {
     const isRest = !isFocus;
     const maxSecs = isRest ? 5 * 60 : 30 * 60;
     const progress = ((maxSecs - focusSecs) / maxSecs) * 100;

     let missionText = 'No hay misiones programadas';
     let pendingTasks: any[] = [];
     if (topUrgentBlock) {
         missionText = topUrgentBlock.title;
         if (topUrgentBlock.tasks) {
             pendingTasks.push(...topUrgentBlock.tasks.filter((t: any) => !t.isCompleted && !t.completed));
         }
         if (topUrgentBlock.stages) {
             topUrgentBlock.stages.forEach((s: any) => {
                if (s.tasks) pendingTasks.push(...s.tasks.filter((t: any) => !t.isCompleted && !t.completed));
             });
         }
     }
     
     return createPortal(
        <motion.div 
           initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.95 }}
           animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
           transition={{ duration: 0.5, ease: 'easeOut' }}
           className="fixed inset-0 z-[99999] flex flex-col bg-slate-950 text-white overflow-hidden"
        >
           {/* IMMERSIVE BACKGROUND */}
           <div className={`absolute inset-0 opacity-10 pointer-events-none transition-colors duration-1000 ${isRest ? 'bg-gradient-to-br from-emerald-900 via-slate-950 to-slate-950' : 'bg-gradient-to-br from-indigo-900 via-slate-950 to-slate-950'}`} />

           {/* FLOATING HEADER CONTROLS */}
           <div className="absolute top-8 left-8 right-8 z-50 flex items-center justify-between">
              <div className="flex items-center gap-3 md:gap-4">
                 <div className={`w-12 h-12 md:w-16 md:h-16 rounded-2xl md:rounded-[2rem] flex items-center justify-center shadow-2xl ${isRest ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-indigo-600 shadow-indigo-600/20'}`}>
                    {isRest ? <Coffee className="w-6 h-6 md:w-8 md:h-8 text-white" /> : <Flame className="w-6 h-6 md:w-8 md:h-8 text-white" />}
                 </div>
                 <div>
                    <h2 className="text-xl md:text-3xl lg:text-4xl font-black text-white uppercase tracking-tight">
                       {isRest ? 'Descanso' : `Bloque Profundo ${Math.floor(routine.focusSegment/2) + 1}/3`}
                    </h2>
                    <p className={`font-black uppercase tracking-widest text-[10px] md:text-sm mt-0.5 md:mt-1 ${isRest ? 'text-emerald-400' : 'text-indigo-400'}`}>
                      {isRest ? 'Relaja la mente' : 'Enfoque absoluto'}
                    </p>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <button onClick={abortRoutine} className="px-6 py-4 text-slate-400 hover:text-white bg-white/5 hover:bg-rose-500/20 rounded-[20px] font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2">
                    <PowerOff className="w-4 h-4" /> Abortar
                 </button>
              </div>
           </div>

           {/* MAIN FOCUS CENTER */}
           <div className="relative z-10 flex-1 flex flex-col items-center justify-center mt-24 px-8 pb-32">
              {!isRest && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-2 md:mb-4 w-full max-w-5xl flex flex-col items-center text-center">
                   <span className="text-indigo-400 font-black uppercase tracking-widest md:tracking-[0.3em] text-xs md:text-base mb-1 md:mb-2 block">Misión Actual (Prioridad #1)</span>
                   <h1 className="text-2xl md:text-5xl lg:text-7xl font-black text-white leading-tight tracking-tighter mb-4 px-2">
                      {missionText}
                   </h1>
                   
                     {/* SUBTASKS CHECKLIST */}
                   {pendingTasks.length > 0 && (
                     <div className="w-full max-w-2xl bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm flex flex-col max-h-56">
                       <h3 className="text-left text-xs font-black text-indigo-300 uppercase tracking-widest mb-4 shrink-0">Checklist de Ejecución</h3>
                       <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 flex-1">
                         {pendingTasks.map((task: any, index: number) => (
                           <button 
                             key={task.id}
                             onClick={() => handleCompleteSubtask(task.id)}
                             className="group flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-indigo-500/20 border border-white/5 hover:border-indigo-400/30 transition-all text-left"
                           >
                              <div className="w-8 h-8 rounded-full border-2 border-indigo-400/30 group-hover:bg-indigo-500 flex items-center justify-center shrink-0 transition-colors">
                                <Check className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                              <span className="text-lg font-bold text-slate-200 group-hover:text-white transition-colors">
                                {task.text}
                              </span>
                           </button>
                         ))}
                       </div>
                     </div>
                   )}
                </motion.div>
              )}

              {isRest && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-12">
                   <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-emerald-400 leading-tight tracking-tighter">
                      Respira.
                   </h1>
                </motion.div>
              )}

              {/* TIMER */}
              <div className="relative mt-2 md:mt-6 group">
                <div className={`text-5xl md:text-8xl lg:text-[9rem] font-black font-mono tracking-tighter leading-none transition-all ${routine.isPaused ? 'text-slate-600 animate-pulse' : 'text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]'}`}>
                   {formatTime(focusSecs)}
                </div>
                {/* FAST FORWARD BUTTON */}
                <button 
                  onClick={() => game.nextFocusSegment()} 
                  className="absolute -right-12 md:-right-16 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-white/5 hover:bg-white/20 text-slate-500 hover:text-white rounded-full transition-all opacity-0 group-hover:opacity-100"
                  title="Saltar cronómetro"
                >
                  <SkipForward className="w-5 h-5 md:w-6 md:h-6" />
                </button>
              </div>

              {/* PROGRESS */}
              <div className="w-full max-w-3xl h-6 md:h-8 bg-white/5 rounded-full overflow-hidden shadow-inner p-1 mt-4 md:mt-8 mb-8 md:mb-16">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={`h-full rounded-full relative overflow-hidden ${isRest ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : routine.isPaused ? 'bg-slate-500' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}
                 >
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy5zMy5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIi8+PC9zdmc+')] opacity-50" />
                 </motion.div>
              </div>
              
              {/* BLOCK COUNTERS */}
              <div className="flex gap-4">
                 {[0,1,2].map(i => (
                    <div key={i} className={`w-4 h-4 rounded-full transition-all ${Math.floor(routine.focusSegment/2) > i ? 'bg-indigo-500' : Math.floor(routine.focusSegment/2) === i ? 'bg-indigo-500 animate-pulse scale-150' : 'bg-white/10'}`} />
                 ))}
              </div>
           </div>

           {/* BOTTOM CONTROLS */}
           <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4 z-50 px-4">
              <button 
                onClick={handlePauseToggle} 
                className={`py-5 px-8 rounded-[24px] font-black uppercase tracking-widest text-sm transition-all flex items-center gap-2 ${routine.isPaused ? 'bg-white text-slate-900 shadow-2xl scale-105' : 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-md border border-white/10'}`}
              >
                 {routine.isPaused ? <Play className="w-5 h-5 fill-current" /> : <Pause className="w-5 h-5 fill-current" />}
                 {routine.isPaused ? 'Reanudar' : 'Pausar'}
              </button>

              {!isRest && topUrgentBlock && (
                <button 
                  onClick={handleSkipMission} 
                  className="py-5 px-6 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-[24px] border border-white/5 font-black uppercase tracking-widest text-sm transition-all active:scale-95"
                >
                   Aplazar Misión
                </button>
              )}

              {!isRest && topUrgentBlock && (
                <button 
                  onClick={handleNextMission} 
                  className="py-5 px-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[24px] font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-95 flex items-center gap-2"
                >
                   Misión Cumplida <SkipForward className="w-5 h-5 fill-current" />
                </button>
              )}
           </div>
        </motion.div>,
        document.body
     );
  }

  return null;
};
