import { Dispatch, SetStateAction } from 'react';
import { GameState, RoutinePhase, RoutineStep } from '../types';

export const createRoutineActions = ({
  state,
  setState,
  updateIdentity,
  createLog
}: {
  state: GameState;
  setState: Dispatch<SetStateAction<GameState>>;
  updateIdentity: (change: number) => void;
  createLog: (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', points?: number) => any;
}) => {
  const getRoutine = () => {
    return state.routine || {
      phase: 'IDLE' as RoutinePhase,
      customSteps: [
         { id: '1', label: 'Tomar agua', isCompleted: false, durationMins: 2 },
         { id: '2', label: 'Preparar café', isCompleted: false, durationMins: 5 },
         { id: '3', label: 'Hacer ejercicio', isCompleted: false, durationMins: 15 },
         { id: '4', label: 'Servir café', isCompleted: false, durationMins: 2 },
         { id: '5', label: 'Organizar escritorio', isCompleted: false, durationMins: 3 },
         { id: '6', label: 'Escribirle a Papi', isCompleted: false, durationMins: 5 },
         { id: '7', label: 'Escribirle a Mami', isCompleted: false, durationMins: 5 }
      ],
      focusSegment: 0,
      blocksCompleted: 0,
      streak: 0,
      isPaused: false
    };
  };

  const saveRoutine = (newRoutine: any) => {
    setState(prev => ({ ...prev, routine: { ...getRoutine(), ...newRoutine } }));
  };

  return {
    startRoutinePrep: () => {
       const current = getRoutine();
       const resetSteps = current.customSteps.map(s => ({ ...s, isCompleted: false }));
       saveRoutine({ phase: 'MOBILE_PREP', customSteps: resetSteps, isPaused: false });
    },
    
    toggleRoutineStep: (stepId: string) => {
       const current = getRoutine();
       const newSteps = current.customSteps.map(s => s.id === stepId ? { ...s, isCompleted: true } : s);
       saveRoutine({ customSteps: newSteps });
       
       const allDone = newSteps.every(s => s.isCompleted);
       if (allDone) {
          saveRoutine({ phase: 'MOBILE_SPRINT', sprintStartTime: Date.now() });
       }
    },
    
    setRoutineCustomSteps: (steps: RoutineStep[]) => {
       saveRoutine({ customSteps: steps });
    },

    completeSprint: () => {
       const alreadyCompleted = state.morningRoutineCompleted;
       const pointsEarned = alreadyCompleted ? 0 : 150;
       if (pointsEarned > 0) {
          updateIdentity(pointsEarned);
          setState(prev => ({ 
             ...prev, 
             morningRoutineCompleted: true,
             dayLog: [...prev.dayLog, createLog('Rutina Matutina de Poder completada', 'TACTIC', 'POSITIVE', pointsEarned)] 
          }));
       } else {
          setState(prev => ({ 
             ...prev, 
             dayLog: [...prev.dayLog, createLog('Rutina de Poder ejecutada (Modo de prueba)', 'TACTIC', 'NEUTRAL', 0)] 
          }));
       }
       saveRoutine({ phase: 'MOBILE_DISCONNECT' });
    },
    
    skipSprint: () => {
       saveRoutine({ phase: 'MOBILE_DISCONNECT' });
    },

    confirmDisconnect: () => {
       saveRoutine({ phase: 'PC_FOCUS', focusSegment: 0, focusStartTime: Date.now(), isPaused: false });
    },

    nextFocusSegment: () => {
       const current = getRoutine();
       let nextSeg = current.focusSegment + 1;
       
       if (nextSeg > 4) { // 0=focus, 1=rest, 2=focus, 3=rest, 4=focus -> DONE
          const countCompletedToday = current.blocksCompleted || 0;
          const pointsEarned = countCompletedToday >= 2 ? 100 : 50;
          updateIdentity(pointsEarned);
          setState(prev => ({ 
             ...prev, 
             dayLog: [...prev.dayLog, createLog(`Bloque Profundo (90m) #${countCompletedToday + 1} completado`, 'TACTIC', 'POSITIVE', pointsEarned)] 
          }));
          saveRoutine({ 
             phase: 'IDLE', 
             focusSegment: 0, 
             blocksCompleted: countCompletedToday + 1,
             isPaused: false
          });
       } else {
          saveRoutine({ focusSegment: nextSeg, focusStartTime: Date.now(), isPaused: false });
       }
    },

    togglePauseFocus: (timeRemainingMs: number) => {
       const current = getRoutine();
       if (current.isPaused) {
          // Reanudar
          saveRoutine({ isPaused: false, focusStartTime: Date.now(), timeRemainingMs: undefined });
       } else {
          // Pausar
          saveRoutine({ isPaused: true, timeRemainingMs });
       }
    },
    
    abortRoutine: () => {
       saveRoutine({ phase: 'IDLE', focusSegment: 0, isPaused: false, timeRemainingMs: undefined });
    }
  };
};
