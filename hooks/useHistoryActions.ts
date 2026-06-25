/**
 * useHistoryActions — Gestión del historial, días perdidos y retroactividad
 * Consumer: useLifeGame.ts
 */

import { GameState, DailyHabit, DayLogEntry, SimpleTaskItem } from '../types';
import { SoundService } from '../services/soundService';

interface HistoryContext {
  state: GameState;
  setState: (updater: (prev: any) => any) => void;
  habits: DailyHabit[];
  dailyFinancials: { income: number; expense: number };
}

export const createHistoryActions = (ctx: HistoryContext) => {
  const { state, setState, habits, dailyFinancials } = ctx;

  const confirmMissedDayClose = (updatedHabits: DailyHabit[]) => {
    if (!state.missedDaySnapshot) return;
    const snap = state.missedDaySnapshot;
    const habitsCompleted = updatedHabits.filter(h => h.completed).length;
    const totalHabits = updatedHabits.length;
    const percentage = totalHabits > 0 ? habitsCompleted / totalHabits : 0;

    const snapDate = new Date(snap.date);
    const dayStart = new Date(snapDate); dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(snapDate); dayEnd.setHours(23, 59, 59, 999);

    const dayTxs = state.transactions.filter(t => t.date >= dayStart.getTime() && t.date <= dayEnd.getTime());
    const inc = dayTxs.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const exp = dayTxs.filter(t => t.type === 'EXPENSE' || t.type === 'DEBT_PAYMENT').reduce((s, t) => s + t.amount, 0);

    const historyEntry = {
      date: snap.date, identityScore: snap.identityScore, habitsCompleted,
      status: (percentage >= 0.6 ? 'GOOD' : 'BAD') as 'GOOD' | 'BAD',
      dailyLog: snap.dayLog, financials: { income: inc, expense: exp },
      habitsSnapshot: updatedHabits, tacticsSnapshot: {},
    };

    SoundService.play('COMPLETE');
    setState(prev => ({ ...prev, history: [...prev.history, historyEntry], missedDaySnapshot: undefined }));
  };

  const saveRetroDay = (date: number, dayNumber: number, updatedHabits: DailyHabit[]) => {
    const habitsCompleted = updatedHabits.filter(h => h.completed).length;
    const totalHabits = updatedHabits.length;
    const percentage = totalHabits > 0 ? habitsCompleted / totalHabits : 0;

    const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);

    const dayTxs = state.transactions.filter(t => t.date >= dayStart.getTime() && t.date <= dayEnd.getTime());
    const inc = dayTxs.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const exp = dayTxs.filter(t => t.type === 'EXPENSE' || t.type === 'DEBT_PAYMENT').reduce((s, t) => s + t.amount, 0);

    const getCircadianPts = (ts: number) => {
      const h = new Date(ts).getHours();
      if (h >= 5 && h < 7) return 2.0;
      if (h >= 7 && h < 10) return 1.5;
      if (h >= 10 && h < 13) return 1.0;
      if (h >= 13 && h < 18) return 0.5;
      return 0.25;
    };
    const taskPts = state.completedTasks.filter(t => t.completedAt && t.completedAt >= dayStart.getTime() && t.completedAt <= dayEnd.getTime())
      .reduce((s, t) => s + getCircadianPts(t.completedAt!), 0);
    const habitPts = habitsCompleted * (state.gameRules.pointsPerHabit || 5);
    const reconstructedScore = parseFloat((taskPts + habitPts).toFixed(1));

    const existingIdx = state.history.findIndex(h => {
      const hd = new Date(h.date);
      return hd.getDate() === dayNumber && hd.getMonth() === dayStart.getMonth() && hd.getFullYear() === dayStart.getFullYear();
    });

    const entry = {
      date, identityScore: reconstructedScore, habitsCompleted,
      status: (percentage >= 0.6 ? 'GOOD' : 'BAD') as 'GOOD' | 'BAD',
      dailyLog: [], financials: { income: inc, expense: exp },
      habitsSnapshot: updatedHabits, tacticsSnapshot: {},
    };

    SoundService.play('COMPLETE');
    setState(prev => {
      const newHistory = existingIdx >= 0
        ? prev.history.map((h, i) => i === existingIdx ? entry : h)
        : [...prev.history, entry];
      return { ...prev, history: newHistory, missedDaySnapshot: undefined };
    });
  };

  const confirmEndDay = (silent: boolean = false) => {
    if (!silent) SoundService.play('COMPLETE');
    let entryDate = Date.now();
    let entryFinancials = dailyFinancials;
    if (state.dayStatus === 'PENDING_CLOSE') {
      const d = new Date(); d.setDate(state.currentDay); d.setHours(23, 59, 59, 0);
      entryDate = d.getTime();
      const dayStart = new Date(d); dayStart.setHours(0, 0, 0, 0);
      const dayTxs = state.transactions.filter(t => t.date >= dayStart.getTime() && t.date <= d.getTime());
      const inc = dayTxs.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
      const exp = dayTxs.filter(t => t.type === 'EXPENSE' || t.type === 'DEBT_PAYMENT').reduce((s, t) => s + t.amount, 0);
      entryFinancials = { income: inc, expense: exp };
    }

    const pomodoros = state.routine?.blocksCompleted || 0;
    const morningRoutine = state.morningRoutineCompleted || false;
    let dayConsistencyScore = 0;
    if (morningRoutine) dayConsistencyScore += 30;
    dayConsistencyScore += Math.min(2, pomodoros) * 35;

    const historyEntry = {
      date: entryDate, identityScore: dayConsistencyScore,
      habitsCompleted: habits.filter(h => h.completed).length,
      status: (dayConsistencyScore >= 60 ? 'GOOD' : 'BAD') as 'GOOD' | 'BAD', 
      dailyLog: state.dayLog,
      financials: entryFinancials, habitsSnapshot: habits.map(h => ({ ...h })), tacticsSnapshot: {}
    };
    setState(prev => ({ ...prev, dayStatus: 'SLEEPING', history: [...prev.history, historyEntry] }));
  };

  const handleUncompleteTask = (taskId: string) => {
    const realId = taskId.includes('_') ? taskId.split('_')[0] : taskId;
    let taskInActiveList = false;
    state.taskBlocks.forEach(b => { if (b.tasks.some(t => t.id === realId)) taskInActiveList = true; });

    if (taskInActiveList) {
      setState(prev => ({
        ...prev,
        taskBlocks: prev.taskBlocks.map(b => ({
          ...b, tasks: b.tasks.map(t => t.id === realId ? { ...t, isCompleted: false, completedAt: undefined } : t)
        })),
        completedTasks: prev.completedTasks.filter(t => t.id !== taskId),
        identityScore: parseFloat((prev.identityScore - 0.5).toFixed(1))
      }));
      SoundService.play('CLICK'); return;
    }

    const task = state.completedTasks.find(t => t.id === taskId);
    if (!task) return;

    setState(prev => {
      const newCompleted = prev.completedTasks.filter(t => t.id !== taskId);
      let blockFound = false;
      const newBlocks = prev.taskBlocks.map(b => {
        if (b.id === task.blockId) {
          blockFound = true;
          return { ...b, tasks: [...b.tasks, { ...task, isCompleted: false, completedAt: undefined }] };
        }
        return b;
      });
      if (!blockFound && newBlocks.length > 0) newBlocks[0].tasks.push({ ...task, isCompleted: false, completedAt: undefined });
      return { ...prev, completedTasks: newCompleted, taskBlocks: newBlocks, identityScore: parseFloat((prev.identityScore - 0.5).toFixed(1)) };
    });
    SoundService.play('CLICK');
  };

  const editHistoryEntry = (entryDate: number, newScore: number, newHabitsCompleted?: number) => {
    setState(prev => ({
      ...prev,
      history: prev.history.map(h =>
        h.date === entryDate
          ? { ...h, identityScore: parseFloat(newScore.toFixed(1)), ...(newHabitsCompleted !== undefined ? { habitsCompleted: newHabitsCompleted } : {}) }
          : h
      )
    }));
  };

  const addManualHistoryEntry = (dateTimestamp: number, score: number) => {
    const d = new Date(dateTimestamp);
    d.setHours(23, 59, 0, 0);
    const entryDate = d.getTime();
    setState(prev => {
      const exists = prev.history.some(h => {
        const hd = new Date(h.date);
        return hd.getDate() === d.getDate() && hd.getMonth() === d.getMonth() && hd.getFullYear() === d.getFullYear();
      });
      if (exists) {
        return {
          ...prev,
          history: prev.history.map(h => {
            const hd = new Date(h.date);
            const sameDay = hd.getDate() === d.getDate() && hd.getMonth() === d.getMonth() && hd.getFullYear() === d.getFullYear();
            return sameDay ? { ...h, identityScore: parseFloat(score.toFixed(1)) } : h;
          })
        };
      }
      const newEntry = {
        date: entryDate, identityScore: parseFloat(score.toFixed(1)), habitsCompleted: 0,
        status: (score >= 60 ? 'GOOD' : 'BAD') as 'GOOD' | 'BAD',
        dailyLog: [], financials: { income: 0, expense: 0 },
        habitsSnapshot: [], tacticsSnapshot: {}
      };
      return { ...prev, history: [...prev.history, newEntry] };
    });
    SoundService.play('SUCCESS');
  };

  return { confirmMissedDayClose, saveRetroDay, confirmEndDay, handleUncompleteTask, editHistoryEntry, addManualHistoryEntry };
};
