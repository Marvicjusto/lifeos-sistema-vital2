import { GameState, RoutinePhase, RoutineStep } from '../types';

export const createRoutineActions = ({
  state,
  setState,
  updateIdentity,
  createLog
}: {
  state: GameState;
  setState: React.Dispatch<React.SetStateAction<GameState>>;
  updateIdentity: (change: number) => void;
  createLog: (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', points?: number) => any;
}) => {
  const getRoutine = () => {
    return state.routine || {
      phase: 'IDLE' as RoutinePhase,
      customSteps: [
         { id: 'rs1', label: 'Tomar un vaso de agua', isCompleted: false, durationMins: 2 },
         { id: 'rs2', label: 'Hacer Ejercicio', isCompleted: false, durationMins: 15 },
         { id: 'rs3', label: 'Hacer Café', isCompleted: false, durationMins: 5 },
         { id: 'rs4', label: 'Bañarme', isCompleted: false, durationMins: 10 }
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
       updateIdentity(10);
       setState(prev => ({ ...prev, dayLog: [...prev.dayLog, createLog('Sprint de 10 min completado', 'TACTIC', 'POSITIVE', 10)] }));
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
          updateIdentity(50);
          setState(prev => ({ ...prev, dayLog: [...prev.dayLog, createLog('Bloque Profundo (90m) completado', 'TACTIC', 'POSITIVE', 50)] }));
          saveRoutine({ 
             phase: 'IDLE', 
             focusSegment: 0, 
             blocksCompleted: current.blocksCompleted + 1,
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
