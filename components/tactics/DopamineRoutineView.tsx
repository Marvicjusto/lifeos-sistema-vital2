import React, { useState, useEffect, useMemo } from 'react';
import { 
  Flame, Check, Play, Settings, X, Zap, Smartphone, Coffee, Plus, RefreshCw, Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { useIsMobile } from '../../hooks/useIsMobile';
import { SoundService } from '../../services/soundService';
import { getRoutineStepStyle } from '../../utils/routineIcons';
import { PriorityPlanner } from './PriorityPlanner';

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
  const { state, startRoutinePrep, toggleRoutineStep, setRoutineCustomSteps, completeSprint, skipSprint, confirmDisconnect, nextFocusSegment, abortRoutine } = game;
  const routine = state.routine || {
    phase: 'IDLE',
    customSteps: [],
    focusSegment: 0,
    blocksCompleted: 0,
    streak: 0
  };

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [newStepText, setNewStepText] = useState('');

  // SPRINT TIMER LOGIC (10 mins)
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

  // PC FOCUS TIMER LOGIC
  const [focusSecs, setFocusSecs] = useState(0);
  const isFocus = routine.focusSegment % 2 === 0; 
  const currentSegmentDuration = isFocus ? 30 * 60 : 5 * 60;

  useEffect(() => {
    let int: any;
    if (routine.phase === 'PC_FOCUS' && routine.focusStartTime) {
       int = setInterval(() => {
          const passed = Math.floor((Date.now() - routine.focusStartTime!) / 1000);
          setFocusSecs(Math.max(0, currentSegmentDuration - passed));
          if (passed >= currentSegmentDuration) {
             SoundService.play('SUCCESS');
             nextFocusSegment();
          }
       }, 1000);
    }
    return () => clearInterval(int);
  }, [routine.phase, routine.focusStartTime, routine.focusSegment]);

  const handleAddStep = () => {
     if (!newStepText.trim()) return;
     const newSteps = [...routine.customSteps, { id: Date.now().toString(), label: newStepText, isCompleted: false }];
     setRoutineCustomSteps(newSteps);
     setNewStepText('');
  };

  const handleRemoveStep = (id: string) => {
     setRoutineCustomSteps(routine.customSteps.filter(s => s.id !== id));
  };

  const topUrgentBlock = useMemo(() => {
    const todayBlocks = state.taskBlocks.filter(b => b.section === 'TODAY');
    if (todayBlocks.length === 0) return null;
    return todayBlocks.sort((a, b) => (a.priorityLevel || 99) - (b.priorityLevel || 99))[0];
  }, [state.taskBlocks]);

  if (routine.phase === 'IDLE' || isConfigOpen) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 animate-fade-in text-center max-w-2xl mx-auto">
         <div className="w-32 h-32 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/30 mb-8 animate-bounce-subtle">
            <Flame className="w-16 h-16 text-white" />
         </div>
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tight mb-2">Rutina de Poder</h2>
         <p className="text-slate-500 mb-8 font-medium">Configura tus pasos iniciales y arranca el motor dopamínico.</p>
         
         <div className="w-full bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm text-left mb-8">
            <div className="flex items-center justify-between mb-4">
               <h3 className="font-black text-slate-700 uppercase tracking-widest text-sm">Pasos de Preparación</h3>
               <Settings className="w-5 h-5 text-slate-400" />
            </div>
            
            <div className="space-y-3 mb-4">
               {routine.customSteps.map(step => {
                  const style = getRoutineStepStyle(step.label);
                  const Icon = style.icon;
                  return (
                  <div key={step.id} className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all group ${style.bgLightClass} ${style.borderClass}`}>
                     <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${style.bgClass} text-white`}>
                       <Icon className="w-4 h-4" />
                     </div>
                     <span className={`flex-1 font-bold ${style.textClass}`}>{step.label}</span>
                     <button onClick={() => handleRemoveStep(step.id)} className={`opacity-0 group-hover:opacity-100 p-2 transition-all ${style.textClass} hover:opacity-70`}><X className="w-4 h-4" /></button>
                  </div>
                  );
               })}
            </div>

            <div className="flex gap-2">
               <input 
                  value={newStepText} onChange={e => setNewStepText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddStep()}
                  placeholder="Añadir paso (ej. Bañarme)..."
                  className="flex-1 bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
               />
               <button onClick={handleAddStep} className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:bg-slate-800 active:scale-95 transition-transform"><Plus className="w-5 h-5" /></button>
            </div>
         </div>

         <button 
           onClick={() => { setIsConfigOpen(false); startRoutinePrep(); }}
           className="w-full py-6 bg-slate-900 hover:bg-black text-white rounded-[32px] font-black uppercase tracking-widest text-lg shadow-2xl shadow-slate-900/30 active:scale-95 transition-all flex items-center justify-center gap-3"
         >
            <Play className="w-6 h-6 text-amber-400 fill-current" />
            INICIAR RUTINA
         </button>
      </div>
    );
  }

  if (routine.phase === 'MOBILE_PREP') {
     return (
        <div className="flex flex-col h-full p-6 animate-fade-in max-w-md mx-auto relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
              <motion.div className="h-full bg-orange-500" initial={{ width: 0 }} animate={{ width: `${(routine.customSteps.filter(s => s.isCompleted).length / routine.customSteps.length) * 100}%` }} />
           </div>
           
           <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tight mt-8 mb-2">Activación</h2>
           <p className="text-slate-500 mb-8 font-bold">Completa la secuencia de inicio.</p>

           <div className="space-y-4 flex-1">
              {routine.customSteps.map(step => {
                 const style = getRoutineStepStyle(step.label);
                 const Icon = style.icon;
                 
                 return (
                 <motion.button 
                    key={step.id}
                    layout
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { SoundService.play('SUCCESS'); toggleRoutineStep(step.id); }}
                    className={`w-full text-left p-6 rounded-[2rem] border-2 transition-all flex items-center gap-4 ${
                      step.isCompleted 
                        ? `bg-gradient-to-r ${style.gradient} border-transparent text-white shadow-xl ${style.shadowClass}` 
                        : `bg-white border-slate-200 text-slate-700 hover:${style.bgLightClass}`
                    }`}
                 >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${step.isCompleted ? 'bg-white/20' : style.bgLightClass + ' ' + style.textClass}`}>
                       {step.isCompleted ? <Check className="w-6 h-6" strokeWidth={3} /> : <Icon className="w-6 h-6" />}
                    </div>
                    <span className="text-xl font-black flex-1">{step.label}</span>
                 </motion.button>
                 );
              })}
           </div>
           <button onClick={abortRoutine} className="w-full py-4 text-slate-400 hover:text-slate-600 font-bold uppercase tracking-widest text-xs mt-4 transition-colors">Abortar Secuencia</button>
        </div>
     );
  }

  if (routine.phase === 'MOBILE_SPRINT') {
     return (
        <div className="flex flex-col h-[100dvh] w-full bg-[#fdfbf2] animate-fade-in relative overflow-hidden">
           {/* FLOATING SPRINT TIMER OVERLAY */}
           <div className="absolute top-4 left-4 right-4 z-50 pointer-events-none">
             <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-3xl p-4 flex items-center justify-between shadow-2xl shadow-orange-500/40 pointer-events-auto border border-orange-400">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center animate-pulse">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm uppercase tracking-widest">Organiza tu día</h3>
                    <p className="text-orange-100 text-xs font-bold">Usa la Planificación Élite</p>
                  </div>
                </div>
                <div className="text-3xl font-black font-mono tracking-tighter tabular-nums drop-shadow-md">
                   {formatTime(sprintSecs)}
                </div>
             </div>
           </div>

           {/* MAIN PRIORITY PLANNER EMBED */}
           <div className="flex-1 pt-24 pb-20 overflow-y-auto">
             <PriorityPlanner game={game} />
           </div>

           {/* FLOATING ACTION BUTTONS */}
           <div className="absolute bottom-6 left-6 right-6 flex gap-3 z-50">
              <button onClick={skipSprint} className="py-4 px-6 bg-white border-2 border-slate-200 text-slate-500 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all active:bg-slate-50">
                 Saltar
              </button>
              <button onClick={completeSprint} className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-slate-900/30 active:scale-95 transition-all">
                 ¡Listo, todo en orden!
              </button>
           </div>
        </div>
     );
  }

  if (routine.phase === 'MOBILE_DISCONNECT') {
     return (
        <div className="flex flex-col h-full p-6 items-center justify-center animate-fade-in bg-gradient-to-br from-indigo-600 to-violet-800 text-white text-center">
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
     );
  }

  if (routine.phase === 'PC_FOCUS') {
     const isRest = !isFocus;
     const maxSecs = isRest ? 5 * 60 : 30 * 60;
     const progress = ((maxSecs - focusSecs) / maxSecs) * 100;
     
     return (
        <div className="flex flex-col h-[100dvh] w-full bg-slate-950 text-white animate-fade-in relative overflow-hidden">
           {/* IMMERSIVE BACKGROUND */}
           <div className={`absolute inset-0 opacity-20 pointer-events-none transition-colors duration-1000 ${isRest ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500 via-slate-950 to-slate-950' : 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-600 via-slate-950 to-slate-950'}`} />

           <div className="relative z-10 flex flex-col h-full p-8 max-w-6xl mx-auto w-full">
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                   <div className={`w-16 h-16 rounded-[2rem] flex items-center justify-center shadow-2xl ${isRest ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-indigo-600 shadow-indigo-600/20'}`}>
                      {isRest ? <Coffee className="w-8 h-8 text-white" /> : <Flame className="w-8 h-8 text-white" />}
                   </div>
                   <div>
                      <h2 className="text-4xl font-black text-white uppercase tracking-tight">
                         {isRest ? 'Descanso' : `Bloque Profundo ${Math.floor(routine.focusSegment/2) + 1}/3`}
                      </h2>
                      <p className={`font-black uppercase tracking-widest text-sm mt-1 ${isRest ? 'text-emerald-400' : 'text-indigo-400'}`}>
                        {isRest ? 'Relaja la mente y estírate' : 'Enfoque absoluto'}
                      </p>
                   </div>
                </div>
                <button onClick={abortRoutine} className="p-4 text-slate-500 hover:text-rose-500 bg-white/5 hover:bg-rose-500/10 rounded-2xl transition-all">
                   <X className="w-8 h-8" />
                </button>
             </div>

             <div className="flex-1 flex flex-col items-center justify-center text-center">
                {/* CURRENT URGENT TASK TAKEOVER */}
                {!isRest && topUrgentBlock && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
                     <span className="text-indigo-400 font-black uppercase tracking-[0.3em] text-sm mb-4 block">Misión Actual (Prioridad #1)</span>
                     <h1 className="text-6xl md:text-8xl font-black text-white leading-tight tracking-tighter max-w-4xl mx-auto">
                        {topUrgentBlock.title}
                     </h1>
                  </motion.div>
                )}
                
                {!isRest && !topUrgentBlock && (
                  <div className="mb-12 text-slate-500 font-black uppercase tracking-widest">
                    No hay tareas marcadas para hoy. ¡Aún así puedes enfocarte!
                  </div>
                )}

                {isRest && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-12">
                     <h1 className="text-6xl md:text-8xl font-black text-emerald-400 leading-tight tracking-tighter">
                        Respira.
                     </h1>
                  </motion.div>
                )}

                <div className="text-[15rem] md:text-[20rem] font-black font-mono tracking-tighter leading-none text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.1)]">
                   {formatTime(focusSecs)}
                </div>

                {/* DOPAMINE PROGRESS BAR */}
                <div className="w-full max-w-4xl h-8 bg-white/5 rounded-full overflow-hidden shadow-inner p-1 mt-8">
                   <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className={`h-full rounded-full relative overflow-hidden ${isRest ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}
                   >
                      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIi8+PC9zdmc+')] opacity-50" />
                   </motion.div>
                </div>
                
                <div className="mt-8 flex gap-4">
                   {[0,1,2].map(i => (
                      <div key={i} className={`w-4 h-4 rounded-full transition-all ${Math.floor(routine.focusSegment/2) > i ? 'bg-indigo-500' : Math.floor(routine.focusSegment/2) === i ? 'bg-indigo-500 animate-pulse scale-150' : 'bg-white/10'}`} />
                   ))}
                </div>
             </div>

             <div className="mt-auto flex justify-center pb-8">
                <button onClick={nextFocusSegment} className="py-5 px-10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white rounded-3xl font-black uppercase tracking-widest text-sm transition-all flex items-center gap-3">
                   <RefreshCw className="w-5 h-5" />
                   Forzar Avance de Fase
                </button>
             </div>
           </div>
        </div>
     );
  }

  return null;
};
