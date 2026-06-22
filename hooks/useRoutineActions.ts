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
         { id: 'rs1', label: 'Tomar un vaso de agua', isCompleted: false },
         { id: 'rs2', label: 'Cepillarme', isCompleted: false },
         { id: 'rs3', label: 'Hacer Café', isCompleted: false },
         { id: 'rs4', label: 'Hacer Ejercicio', isCompleted: false }
      ],
      focusSegment: 0,
      blocksCompleted: 0,
      streak: 0
    };
  };

  const saveRoutine = (newRoutine: any) => {
    setState(prev => ({ ...prev, routine: { ...getRoutine(), ...newRoutine } }));
  };

  return {
    startRoutinePrep: () => {
       const current = getRoutine();
       // Reset prep steps
       const resetSteps = current.customSteps.map(s => ({ ...s, isCompleted: false }));
       saveRoutine({ phase: 'MOBILE_PREP', customSteps: resetSteps });
    },
    
    toggleRoutineStep: (stepId: string) => {
       const current = getRoutine();
       const newSteps = current.customSteps.map(s => s.id === stepId ? { ...s, isCompleted: !s.isCompleted } : s);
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
       saveRoutine({ phase: 'PC_FOCUS', focusSegment: 0, focusStartTime: Date.now() });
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
             blocksCompleted: current.blocksCompleted + 1 
          });
       } else {
          saveRoutine({ focusSegment: nextSeg, focusStartTime: Date.now() });
       }
    },
    
    abortRoutine: () => {
       saveRoutine({ phase: 'IDLE', focusSegment: 0 });
    }
  };
};
