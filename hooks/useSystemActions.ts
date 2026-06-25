/**
 * useSystemActions — Lógica del ciclo diario, algoritmo circadiano y tareas
 * Consumer: useLifeGame.ts
 */

import { GameState, DailyHabit, AntiHabit, DayLogEntry, SimpleTaskItem, SimpleTaskBlock } from '../types';
import { SoundService } from '../services/soundService';
import { ConfettiService } from '../services/confettiService';

interface SystemContext {
  state: GameState;
  setState: (updater: (prev: any) => any) => void;
  setHabits: (updater: (prev: DailyHabit[]) => DailyHabit[]) => void;
  setAntiHabits: (updater: (prev: AntiHabit[]) => AntiHabit[]) => void;
  updateIdentity: (change: number) => void;
  createLog: (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', points?: number) => DayLogEntry;
  setIsBooting: (val: boolean) => void;
}

export const createSystemActions = (ctx: SystemContext) => {
  const { state, setState, setHabits, setAntiHabits, updateIdentity, createLog, setIsBooting } = ctx;

  const handleStartDay = () => {
    SoundService.play('STARTUP');
    setIsBooting(true);

    const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const todayIndex = new Date().getDay();
    let stagnationPenalty = 0;
    const stagnationLogs: DayLogEntry[] = [];
    const isTacticsVisible = state.dashboardLayout?.find((w: any) => w.id === 'TASKS_PREVIEW')?.isVisible !== false;
    if (isTacticsVisible) {
      state.taskBlocks.forEach(block => {
        let lastActive = (block as any).lastInteraction;
        if (!lastActive) {
          const createdTime = parseInt(block.id);
          lastActive = (!isNaN(createdTime) && createdTime > 1600000000000) ? createdTime : now;
        }
        const age = now - lastActive;
        if (age > FIFTEEN_DAYS_MS && block.tasks.some(t => !t.isCompleted)) {
          stagnationPenalty += 1;
          stagnationLogs.push(createLog(`Estancamiento: ${block.title}`, 'SYSTEM', 'NEGATIVE', -1));
        }
      });
    }

    setTimeout(() => {
      setHabits(prev => prev.map(h => ({
        ...h, completed: false, checklist: h.checklist.map(item => ({ ...item, completed: false }))
      })));
      setAntiHabits(prev => prev.map(ah => ({ ...ah, count: 0 })));

      setState(prev => {
        const newIdentityScore = -stagnationPenalty;
        if (stagnationPenalty > 0) SoundService.play('DAMAGE');

        const updatedBlocks = prev.taskBlocks.map(block => ({
          ...block,
          section: block.section === 'TOMORROW' ? 'TODAY' : block.section,
          priorityType: undefined,
          priorityLevel: undefined,
          tasks: block.tasks.map(task => {
            let nextTask = { ...task, priorityType: undefined, priorityLevel: undefined };
            if (task.isCompleted && task.recurrence) {
              const matches = task.recurrence.type === 'DAILY' || 
                (task.recurrence.type === 'SPECIFIC' && task.recurrence.days?.includes(todayIndex));
              if (matches) {
                nextTask.isCompleted = false;
                nextTask.completedAt = undefined;
              }
            }
            return nextTask;
          }),
          stages: (block.stages || []).map(stage => ({
            ...stage,
            tasks: stage.tasks.map(task => {
              let nextTask = { ...task, priorityType: undefined, priorityLevel: undefined };
              if (task.isCompleted && task.recurrence) {
                const matches = task.recurrence.type === 'DAILY' || 
                  (task.recurrence.type === 'SPECIFIC' && task.recurrence.days?.includes(todayIndex));
                if (matches) {
                  nextTask.isCompleted = false;
                  nextTask.completedAt = undefined;
                }
              }
              return nextTask;
            })
          }))
        }));

        return {
          ...prev, dayStatus: 'ACTIVE', lastLogin: Date.now(), dayLog: [...stagnationLogs],
          identityScore: newIdentityScore, comboStreak: 0, dailyComboUsed: false,
          currentDay: new Date().getDate(), taskBlocks: updatedBlocks,
          morningRoutineCompleted: false,
          routine: prev.routine ? { ...prev.routine, phase: 'IDLE', focusSegment: 0, blocksCompleted: 0, isPaused: false } : undefined
        };
      });
      setIsBooting(false);
    }, 1500);
  };

  const handleCompleteTask = (blockId: string, taskId: string, clientX?: number, clientY?: number) => {
    let taskFound: SimpleTaskItem | null = null;
    let blockTitle = '';
    let foundInStageId: string | null = null;

    state.taskBlocks.forEach(b => {
      if (b.id === blockId) {
        let t = b.tasks.find(task => task.id === taskId);
        if (t) { 
           taskFound = t; blockTitle = b.title; 
        } else if (b.stages) {
           b.stages.forEach(s => {
              const st = s.tasks.find(task => task.id === taskId);
              if (st) {
                 taskFound = st; blockTitle = b.title; foundInStageId = s.id;
              }
           });
        }
      }
    });

    if (!taskFound) return;
    if (taskFound.isCompleted) return; // Logic to uncomplete task potentially handled elsewhere or ignored here

    const currentHour = state.debugHour !== undefined ? state.debugHour : new Date().getHours();
    let finalPoints = 0.5;
    let isComboBoostable = false;

    if (currentHour >= 5 && currentHour < 7) finalPoints = 2.0;
    else if (currentHour >= 7 && currentHour < 10) finalPoints = 1.5;
    else if (currentHour >= 10 && currentHour < 13) finalPoints = 1.0;
    else if (currentHour >= 13 && currentHour < 18) { finalPoints = 0.5; isComboBoostable = true; }
    else finalPoints = 0.25;

    const now = Date.now();
    const isComboActive = (now - state.lastTaskTime) < 600000;
    const newStreak = isComboActive ? state.comboStreak + 1 : 1;

    if (isComboBoostable) {
      if (newStreak >= 15) finalPoints = 1.5;
      else if (newStreak >= 5) finalPoints = 1.0;
    }

    if (newStreak === 5) SoundService.play('POWER_UP');
    else if (newStreak === 15) SoundService.play('VICTORY');
    else SoundService.play('COMPLETE');

    if (clientX && clientY) {
      ConfettiService.popPoints(clientX, clientY, finalPoints);
      ConfettiService.miniBlast(clientX, clientY);
    }

    setState(prev => {
      const isRecurring = !!taskFound?.recurrence;
      const newBlocks = prev.taskBlocks.map(b => {
        if (b.id !== blockId) return b;
        
        let newTasks = b.tasks;
        let newStages = b.stages || [];

        if (foundInStageId) {
           newStages = newStages.map(s => {
              if (s.id !== foundInStageId) return s;
              return {
                 ...s,
                 tasks: isRecurring
                    ? s.tasks.map(t => t.id === taskId ? { ...t, isCompleted: true, completedAt: Date.now() } : t)
                    : s.tasks.filter(t => t.id !== taskId)
              };
           });
        } else {
           newTasks = isRecurring
              ? b.tasks.map(t => t.id === taskId ? { ...t, isCompleted: true, completedAt: Date.now() } : t)
              : b.tasks.filter(t => t.id !== taskId);
        }

        return {
          ...b, 
          tasks: newTasks,
          stages: newStages,
          lastInteraction: Date.now()
        };
      });

      const completedItem = { ...taskFound!, isCompleted: true, completedAt: Date.now(), blockId, blockTitle, id: isRecurring ? `${taskId}_${Date.now()}` : taskId };
      return {
        ...prev, taskBlocks: newBlocks, completedTasks: [completedItem, ...prev.completedTasks],
        identityScore: Math.min(100, parseFloat((prev.identityScore + finalPoints).toFixed(1))),
        comboStreak: newStreak, lastTaskTime: now,
        dailyStats: { ...prev.dailyStats, tacticsCompletedPoints: prev.dailyStats.tacticsCompletedPoints + finalPoints },
        dayLog: [...prev.dayLog, createLog(`${taskFound!.text} \u2022 ${blockTitle}`, 'TACTIC', 'POSITIVE', finalPoints)]
      };
    });
  };

  const toggleHabit = (id: string, x?: number, y?: number) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const isCompleting = !h.completed;
      
      // Update Identity Score
      updateIdentity(isCompleting ? 10 : -10);
      
      if (isCompleting) {
        SoundService.play('SUCCESS');
        if (x !== undefined && y !== undefined) {
          ConfettiService.popPoints(x, y, 10);
        }
      } else {
        SoundService.play('CLICK');
      }

      return { ...h, completed: isCompleting };
    }));
  };

  const closeBusinessDay = () => {
    SoundService.play('SUCCESS');
    ConfettiService.blast();
    setState(prev => {
      const updatedBlocks = prev.taskBlocks.map(block => {
        if (block.section === 'TODAY') {
          return { ...block, section: 'TOMORROW', lastInteraction: Date.now() };
        }
        return block;
      });
      return {
        ...prev,
        taskBlocks: updatedBlocks,
        dayLog: [...prev.dayLog, createLog('Cierre de Jornada: Tareas pasadas a Mañana', 'SYSTEM', 'NEUTRAL')]
      };
    });
  };

  return { handleStartDay, handleCompleteTask, toggleHabit, closeBusinessDay };
};
