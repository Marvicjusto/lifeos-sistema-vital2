import React, { useState, useEffect } from 'react';
import { 
  Flame, Check, Play, Settings, X, Zap, Smartphone, Coffee, Plus, Bell, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { useIsMobile } from '../../hooks/useIsMobile';
import { SoundService } from '../../services/soundService';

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

  if (routine.phase === 'IDLE' || isConfigOpen) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-6 animate-fade-in text-center max-w-2xl mx-auto">
         <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full flex items-center justify-center shadow-xl shadow-orange-500/30 mb-8 animate-bounce-subtle">
            <Flame className="w-12 h-12 text-white" />
         </div>
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tight mb-2">Rutina de Poder</h2>
         <p className="text-slate-500 mb-8 font-medium">Configura tus pasos iniciales y arranca el motor dopamínico.</p>
         
         <div className="w-full bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm text-left mb-8">
            <div className="flex items-center justify-between mb-4">
               <h3 className="font-black text-slate-700 uppercase tracking-widest text-sm">Pasos de Preparación</h3>
               <Settings className="w-5 h-5 text-slate-400" />
            </div>
            
            <div className="space-y-3 mb-4">
               {routine.customSteps.map(step => (
                  <div key={step.id} className="flex items-center gap-3 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 group">
                     <span className="flex-1 font-bold text-slate-700">{step.label}</span>
                     <button onClick={() => handleRemoveStep(step.id)} className="opacity-0 group-hover:opacity-100 p-2 text-rose-400 hover:text-rose-600 transition-all"><X className="w-4 h-4" /></button>
                  </div>
               ))}
            </div>

            <div className="flex gap-2">
               <input 
                  value={newStepText} onChange={e => setNewStepText(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddStep()}
                  placeholder="Añadir paso (ej. Bañarme)..."
                  className="flex-1 bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl font-bold text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
               />
               <button onClick={handleAddStep} className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:bg-slate-800"><Plus className="w-5 h-5" /></button>
            </div>
         </div>

         <button 
           onClick={() => { setIsConfigOpen(false); startRoutinePrep(); }}
           className="w-full py-6 bg-slate-900 hover:bg-black text-white rounded-[32px] font-black uppercase tracking-widest text-lg shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3"
         >
            <Play className="w-6 h-6 text-amber-400" />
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
           
           <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight mt-8 mb-2">Preparación</h2>
           <p className="text-slate-500 mb-8 font-medium">Completa estos pasos para activar tu mente.</p>

           <div className="space-y-4 flex-1">
              {routine.customSteps.map(step => (
                 <motion.button 
                    key={step.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { SoundService.play('CLICK'); toggleRoutineStep(step.id); }}
                    className={`w-full text-left p-6 rounded-[32px] border-2 transition-all flex items-center justify-between ${step.isCompleted ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/30' : 'bg-white border-slate-200 text-slate-700'}`}
                 >
                    <span className="text-xl font-black">{step.label}</span>
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${step.isCompleted ? 'border-white bg-white/20' : 'border-slate-300'}`}>
                       {step.isCompleted && <Check className="w-4 h-4 text-white" />}
                    </div>
                 </motion.button>
              ))}
           </div>
           <button onClick={abortRoutine} className="w-full py-4 text-slate-400 font-bold uppercase tracking-widest text-xs mt-4">Cancelar Rutina</button>
        </div>
     );
  }

  if (routine.phase === 'MOBILE_SPRINT') {
     return (
        <div className="flex flex-col h-full p-6 items-center justify-center animate-fade-in bg-slate-900 text-white text-center relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-slate-900 pointer-events-none opacity-50" />
           <div className="relative z-10 w-full max-w-md mx-auto">
              <div className="w-20 h-20 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-indigo-500/30 animate-pulse">
                 <Zap className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-black uppercase tracking-tight mb-2">Sprint de 10 min</h2>
              <p className="text-indigo-200 mb-12 font-medium">¡Ataca la tarea más difícil de tu lista ahora mismo!</p>

              <div className="text-8xl font-black font-mono tracking-tighter mb-12 text-transparent bg-clip-text bg-gradient-to-b from-white to-indigo-200 drop-shadow-2xl">
                 {formatTime(sprintSecs)}
              </div>

              <div className="flex flex-col gap-4">
                 <button onClick={completeSprint} className="w-full py-6 bg-indigo-500 hover:bg-indigo-400 text-white rounded-[32px] font-black uppercase tracking-widest text-lg shadow-xl shadow-indigo-500/30 transition-all active:scale-95">
                    ¡Lo logré!
                 </button>
                 <button onClick={skipSprint} className="w-full py-4 text-slate-400 hover:text-white font-bold uppercase tracking-widest text-xs transition-colors">
                    Saltar sprint
                 </button>
              </div>
           </div>
        </div>
     );
  }

  if (routine.phase === 'MOBILE_DISCONNECT') {
     return (
        <div className="flex flex-col h-full p-6 items-center justify-center animate-fade-in bg-amber-500 text-white text-center">
           <div className="w-32 h-32 bg-white/20 rounded-[40px] flex items-center justify-center mb-8 animate-bounce">
              <Smartphone className="w-16 h-16 text-white" />
           </div>
           <h2 className="text-4xl font-black uppercase tracking-tight mb-4">Desconexión</h2>
           <p className="text-amber-100 text-lg mb-12 max-w-sm">Revisa rápidamente WhatsApp y ajusta tu lista. Luego, pon tu celular en silencio y déjalo lejos.</p>

           <button onClick={confirmDisconnect} className="w-full max-w-sm py-6 bg-white text-amber-600 rounded-[32px] font-black uppercase tracking-widest text-xl shadow-2xl active:scale-95 transition-all">
              Voy a la PC
           </button>
        </div>
     );
  }

  if (routine.phase === 'PC_FOCUS') {
     const isRest = !isFocus;
     const maxSecs = isRest ? 5 * 60 : 30 * 60;
     const progress = ((maxSecs - focusSecs) / maxSecs) * 100;
     
     return (
        <div className="flex flex-col h-full p-8 animate-fade-in relative max-w-4xl mx-auto w-full">
           <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${isRest ? 'bg-emerald-500' : 'bg-indigo-600'}`}>
                    {isRest ? <Coffee className="w-7 h-7 text-white" /> : <Flame className="w-7 h-7 text-white" />}
                 </div>
                 <div>
                    <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight">
                       {isRest ? 'Descanso' : `Bloque Profundo ${Math.floor(routine.focusSegment/2) + 1}/3`}
                    </h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Mantén el enfoque en la Planificación de Élite</p>
                 </div>
              </div>
              <button onClick={abortRoutine} className="p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                 <X className="w-6 h-6" />
              </button>
           </div>

           <div className="flex-1 flex flex-col items-center justify-center">
              <div className="text-[12rem] font-black font-mono tracking-tighter leading-none text-slate-900 mb-12">
                 {formatTime(focusSecs)}
              </div>

              {/* DOPAMINE PROGRESS BAR */}
              <div className="w-full max-w-2xl h-6 bg-slate-100 rounded-full overflow-hidden shadow-inner p-1">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={`h-full rounded-full relative overflow-hidden ${isRest ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}
                 >
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIi8+PC9zdmc+')] opacity-50" />
                 </motion.div>
              </div>
              <div className="mt-4 flex gap-2">
                 {[0,1,2].map(i => (
                    <div key={i} className={`w-3 h-3 rounded-full ${Math.floor(routine.focusSegment/2) > i ? 'bg-indigo-500' : Math.floor(routine.focusSegment/2) === i ? 'bg-indigo-500 animate-pulse' : 'bg-slate-200'}`} />
                 ))}
              </div>
           </div>

           <div className="mt-12 flex justify-center">
              <button onClick={nextFocusSegment} className="py-4 px-8 bg-slate-100 text-slate-500 hover:bg-slate-200 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2">
                 <RefreshCw className="w-4 h-4" />
                 Avanzar fase manualmente
              </button>
           </div>
        </div>
     );
  }

  return null;
};
