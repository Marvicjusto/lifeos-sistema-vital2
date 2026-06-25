/**
 * useLifeGame.ts — LifeOS Core Hook
 * Orquestador principal del estado y acciones del juego.
 * Refactorizado por Antigravity para mejorar la mantenibilidad.
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../firebase';
import { GameState, ConquestLevel, DailyHabit, AntiHabit, DayLogEntry, GameRules } from '../types';
import { SoundService } from '../services/soundService';

// Importación de constantes y fragmentos
import { 
    SAVE_KEY, DEFAULT_LAYOUT, INITIAL_NOTES, INITIAL_BLOCKS, 
    INITIAL_CATEGORIES, DEFAULT_GAME_RULES, INITIAL_FINANCE_CATEGORIES 
} from './constants';
import { createTacticsActions } from './useTactics';
import { createFinanceActions } from './useFinance';
import { createConquestActions } from './useConquest';
import { createSystemActions } from './useSystemActions';
import { createHistoryActions } from './useHistoryActions';
import { createRoutineActions } from './useRoutineActions';

export const useLifeGame = () => {
  // --- ESTADO BASE ---
  const [state, setState] = useState<GameState>({
    dayStatus: 'SLEEPING',
    identityScore: 0,
    backlogScore: 0,
    clientSlots: [{ id: 's1', isOccupied: false }, { id: 's2', isOccupied: false }, { id: 's3', isOccupied: false }, { id: 's4', isOccupied: false }],
    loginStreak: 0,
    eliteStreak: 0, 
    lastLoginDate: '',
    habitLives: 2,
    shields: 0,
    financeDaysLogged: 0,
    lastFinanceDate: '',
    dailyStats: { tacticsAddedPoints: 0, tacticsCompletedPoints: 0 },
    walletBalance: 0, 
    savingsBalance: 0,
    savingsBuckets: [],
    fixedCosts: [],
    lastLogin: Date.now(),
    currentDay: new Date().getDate(), 
    debts: [],
    receivables: [], 
    transactions: [],
    financeCategories: INITIAL_FINANCE_CATEGORIES,
    taskBlocks: INITIAL_BLOCKS,
    taskCategories: INITIAL_CATEGORIES,
    taskPresets: [],
    completedTasks: [],
    tacticalNotes: INITIAL_NOTES,
    history: [],
    dayLog: [],
    dashboardLayout: DEFAULT_LAYOUT,
    gameRules: DEFAULT_GAME_RULES,
    comboStreak: 0,
    lastTaskTime: 0,
    dailyComboUsed: false,
    timeAgenda: [],
    vigorWindows: [
      { id: 'vw1', label: 'Mañana', startTime: '08:00', endTime: '11:00' },
      { id: 'vw2', label: 'Tarde',  startTime: '14:00', endTime: '17:00' },
    ],
    debugHour: undefined,
    debugDate: undefined,
    morningRoutineCompleted: false
  });

  const [dailyFinancials, setDailyFinancials] = useState({ income: 0, expense: 0 });
  const [levels, setLevels] = useState<ConquestLevel[]>([]);
  const [habits, setHabits] = useState<DailyHabit[]>([]);
  const [antiHabits, setAntiHabits] = useState<AntiHabit[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isBooting, setIsBooting] = useState(false);

  // --- HELPERS CORE ---
  const createLog = (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', points?: number): DayLogEntry => ({
     time: Date.now(), text, category, type, points
  });

  const updateIdentity = (change: number) => {
    setState(prev => ({ ...prev, identityScore: Math.min(100, parseFloat((prev.identityScore + change).toFixed(1))) }));
  };

  const migrateState = (loadedData: any) => {
     const baseState = loadedData.state || loadedData;
     const newState = { ...baseState };
     newState.gameRules = { ...DEFAULT_GAME_RULES, ...(newState.gameRules || {}) };
     if (!newState.taskCategories) newState.taskCategories = INITIAL_CATEGORIES;
     // Ensure PAGINAS WEBS exists
     if (!newState.taskCategories.find((c: any) => c.label === 'PAGINAS WEBS')) {
       newState.taskCategories.push({ id: 'cat_web', label: 'PAGINAS WEBS', color: 'blue', iconKey: 'Globe' });
     }
     if (!newState.completedTasks) newState.completedTasks = [];
     if (!newState.history) newState.history = [];
     if (!newState.timeAgenda) newState.timeAgenda = [];
     if (!newState.taskBlocks) newState.taskBlocks = INITIAL_BLOCKS;
     if (!newState.taskPresets) newState.taskPresets = [];
     if (!newState.vigorWindows) newState.vigorWindows = [
       { id: 'vw1', label: 'Mañana', startTime: '08:00', endTime: '11:00' },
       { id: 'vw2', label: 'Tarde',  startTime: '14:00', endTime: '17:00' },
     ];
     // Normalizar timeAgenda items
     if (Array.isArray(newState.timeAgenda)) {
       newState.timeAgenda = newState.timeAgenda.map((a: any) => {
         let text = a.text;
         let blockId = a.blockId;
         let sourceBlockTitle = a.sourceBlockTitle;

         if (a.text === 'Ingresar a las cuentas' || (a.sourceBlockTitle && a.sourceBlockTitle.includes('Tecnicomp'))) {
            // This is the specific legacy item the user is complaining about
            text = '🎯 Planificación'; // Or keep it but link it
            blockId = 'b1'; // Link to the first initial block
            sourceBlockTitle = '🚀 Mi Proyecto';
         }

         return {
           ...a,
           text,
           blockId,
           sourceBlockTitle,
           totalTimeSpent: a.totalTimeSpent ?? 0
         };
       });
     }
     // Normalizar campos de stages y dueDate en bloques existentes
     if (Array.isArray(newState.taskBlocks)) {
        newState.taskBlocks = newState.taskBlocks.map((b: any) => {
           const stages = Array.isArray(b.stages) ? [...b.stages] : [];
           const legacyTasks = Array.isArray(b.tasks) ? b.tasks : [];
           
           // Si hay tareas con categoryName que no están en stages, migrarlas
           const tasksToMigrate = legacyTasks.filter((t: any) => t.categoryName);
           const remainingTasks = legacyTasks.filter((t: any) => !t.categoryName);
           
           tasksToMigrate.forEach((t: any) => {
              let stage = stages.find(s => s.name === t.categoryName);
              if (!stage) {
                 stage = {
                    id: `migrated_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                    name: t.categoryName,
                    allocatedHours: 1,
                    tasks: [],
                    totalTimeSpent: 0,
                    order: stages.length,
                    color: t.categoryColor || 'indigo',
                    emoji: t.categoryEmoji || '📋'
                 };
                 stages.push(stage);
              }
              // Evitar duplicados si ya se migró en una carga anterior
              if (!stage.tasks.some((st: any) => st.id === t.id)) {
                 stage.tasks.push({ ...t, categoryName: undefined }); // Limpiar campo legacy
              }
           });

           // --- LEGACY CLEANUP ---
           if (b.title === '💻 Tecnicomp' || b.title.includes('Tecnicomp')) {
              b.title = '🚀 Mi Proyecto';
              if (b.tasks.some((t: any) => t.text === 'Ingresar a las cuentas')) {
                 b.tasks = b.tasks.filter((t: any) => t.text !== 'Ingresar a las cuentas');
              }
           }

           return {
              ...b,
              tasks: remainingTasks, // Solo quedan las "sin grupo"
              stages: stages.map((s: any) => ({
                 id: s.id,
                 name: s.name,
                 allocatedHours: s.allocatedHours ?? 1,
                 tasks: Array.isArray(s.tasks) ? s.tasks : [],
                 totalTimeSpent: s.totalTimeSpent ?? 0,
                 order: s.order ?? 0,
                 activeTimerStart: s.activeTimerStart,
                 color: s.color,
                 emoji: s.emoji,
                 dueDate: s.dueDate // Ensure dueDate is preserved
              })),
           };
        });
     }
     if (Array.isArray(newState.history)) {
        newState.history = newState.history.map((h: any) => ({ ...h, dailyLog: Array.isArray(h.dailyLog) ? h.dailyLog : [] }));
     } else { newState.history = []; }
     // Migrar nuevos widgets al layout existente (los agrega como ocultos si no están)
     if (Array.isArray(newState.dashboardLayout)) {
       const existingTypes = new Set(newState.dashboardLayout.map((w: any) => w.type));
       const newWidgets = DEFAULT_LAYOUT.filter(w => !existingTypes.has(w.type));
       if (newWidgets.length > 0) {
         newState.dashboardLayout = [...newState.dashboardLayout, ...newWidgets];
       }
     } else {
       newState.dashboardLayout = DEFAULT_LAYOUT;
     }
     return newState;
  };

  // --- PERSISTENCIA & MIGRACIÓN ---
  const lastSyncTimeRef = useRef<number>(0);
  const latestDataRef = useRef({ state, levels, habits, antiHabits });

  useEffect(() => {
    latestDataRef.current = { state, levels, habits, antiHabits };
  }, [state, levels, habits, antiHabits]);

  useEffect(() => {
    const savedData = localStorage.getItem(SAVE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        lastSyncTimeRef.current = parsed.updatedAt || 0;
        const migratedState = migrateState(parsed);
        const { debugHour, debugDate, ...rest } = migratedState;
        
        const savedDay = rest.currentDay;
        const realDay = new Date().getDate();
        let initialStatus = rest.dayStatus;

        if (savedDay !== realDay) {
           const today = new Date(); today.setHours(0, 0, 0, 0);
           const savedDate = new Date(today);
           if (savedDay > realDay) savedDate.setMonth(savedDate.getMonth() - 1);
           savedDate.setDate(savedDay); savedDate.setHours(0, 0, 0, 0);
           const diffDays = Math.round((today.getTime() - savedDate.getTime()) / 86400000);

           if (diffDays === 1 && rest.dayStatus === 'ACTIVE') {
              initialStatus = 'PENDING_CLOSE';
           } else {
              initialStatus = 'SLEEPING';
              if (rest.dayStatus === 'ACTIVE') {
                 const habitsForSnap = parsed.habits || parsed.state?.habits || [];
                 const completedHabits = habitsForSnap.filter((h: any) => h.completed).length;
                 const percentage = habitsForSnap.length > 0 ? completedHabits / habitsForSnap.length : 0;
                 const missedEnd = new Date(savedDate); missedEnd.setHours(23, 59, 59, 0);
                 const dayTxs = (rest.transactions || []).filter((t: any) => t.date >= savedDate.getTime() && t.date <= missedEnd.getTime());
                 const inc = dayTxs.filter((t: any) => t.type === 'INCOME').reduce((s: number, t: any) => s + t.amount, 0);
                 const exp = dayTxs.filter((t: any) => t.type === 'EXPENSE' || t.type === 'DEBT_PAYMENT').reduce((s: number, t: any) => s + t.amount, 0);

                 if (!(rest.history || []).some((h: any) => new Date(h.date).getDate() === savedDay)) {
                    rest.history = [...(rest.history || []), {
                       date: missedEnd.getTime(), identityScore: rest.identityScore,
                       habitsCompleted: completedHabits, status: percentage >= 0.6 ? 'GOOD' : 'BAD',
                       dailyLog: rest.dayLog || [], financials: { income: inc, expense: exp },
                       habitsSnapshot: habitsForSnap, tacticsSnapshot: {},
                    }];
                 }
              }
           }
        }
        setState(prev => ({ ...prev, ...rest, dayStatus: initialStatus, currentDay: initialStatus === 'PENDING_CLOSE' ? savedDay : realDay }));
        if (parsed.levels) setLevels(parsed.levels.map((l: any) => ({ ...l, type: l.type || 'CUSTOM' })));
        if (parsed.habits) setHabits(parsed.habits);
        if (parsed.antiHabits) setAntiHabits(parsed.antiHabits);
      } catch (e) { console.error("Save corrupted", e); }
    }
    setIsDataLoaded(true);
  }, []);

  useEffect(() => {
    if (!isDataLoaded) return;
    const { debugHour, debugDate, ...stateToSave } = state;
    const nowTime = Date.now();
    lastSyncTimeRef.current = nowTime;

    const dataToSave = { 
      state: stateToSave, 
      levels, 
      habits, 
      antiHabits,
      updatedAt: nowTime 
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(dataToSave));

    const currentUser = auth.currentUser;
    if (currentUser) {
      const docRef = doc(db, 'users', currentUser.uid);
      const sanitized = JSON.parse(JSON.stringify(dataToSave));
      setDoc(docRef, sanitized).catch(err => console.error('[Firestore Sync Save]', err));
    }
  }, [state, levels, habits, antiHabits, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded) return;

    const unsubAuth = onAuthStateChanged(auth, user => {
      if (!user) return;

      const docRef = doc(db, 'users', user.uid);
      const unsubDoc = onSnapshot(docRef, docSnap => {
        if (!docSnap.exists()) {
          // Upload local data to Firestore if cloud document is not found
          const { state: curState, levels: curLevels, habits: curHabits, antiHabits: curAntiHabits } = latestDataRef.current;
          const { debugHour, debugDate, ...stateToSave } = curState;
          const initialData = {
            state: stateToSave,
            levels: curLevels,
            habits: curHabits,
            antiHabits: curAntiHabits,
            updatedAt: lastSyncTimeRef.current || Date.now()
          };
          const sanitized = JSON.parse(JSON.stringify(initialData));
          setDoc(docRef, sanitized).catch(err => console.error('[Firestore Sync Init]', err));
          return;
        }

        const cloudData = docSnap.data();
        if (!cloudData || !cloudData.state || typeof cloudData.state !== 'object') {
          // Upload local data to Firestore if cloud document is malformed or missing state
          const { state: curState, levels: curLevels, habits: curHabits, antiHabits: curAntiHabits } = latestDataRef.current;
          const { debugHour, debugDate, ...stateToSave } = curState;
          const initialData = {
            state: stateToSave,
            levels: curLevels,
            habits: curHabits,
            antiHabits: curAntiHabits,
            updatedAt: lastSyncTimeRef.current || Date.now()
          };
          const sanitized = JSON.parse(JSON.stringify(initialData));
          setDoc(docRef, sanitized).catch(err => console.error('[Firestore Sync Fix]', err));
          return;
        }

        const cloudTime = cloudData.updatedAt || 0;

        if (cloudTime > lastSyncTimeRef.current) {
          lastSyncTimeRef.current = cloudTime;
          
          const migrated = migrateState(cloudData.state);
          const { debugHour: _, debugDate: __, ...rest } = migrated;

          setState(prev => ({ ...prev, ...rest }));
          if (cloudData.levels) setLevels(cloudData.levels.map((l: any) => ({ ...l, type: l.type || 'CUSTOM' })));
          if (cloudData.habits) setHabits(cloudData.habits);
          if (cloudData.antiHabits) setAntiHabits(cloudData.antiHabits);
        }
      }, err => {
        console.error('[Firestore Sync Listener]', err);
      });

      return () => unsubDoc();
    });

    return () => unsubAuth();
  }, [isDataLoaded]);

  // --- LÓGICA SISTÉMICA (INTERESES DE DEUDA) ---
  useEffect(() => {
    if (!isDataLoaded) return;
    
    // Disable points/penalties from finance if hidden
    const isFinanceVisible = state.dashboardLayout?.find((w: any) => w.id === 'FINANCE_SUMMARY')?.isVisible !== false;
    if (!isFinanceVisible) return;

    const now = state.debugDate || Date.now();
    const effectiveDate = new Date(now);
    const cDay = effectiveDate.getDate();
    const cMonth = effectiveDate.getMonth();
    const cYear = effectiveDate.getFullYear();

    let hasChanges = false;
    const newLogs: DayLogEntry[] = [];
    const newDebts = state.debts.map(debt => {
      if (debt.type !== 'CARD' || debt.isPaid) return debt;
      if (cDay >= debt.paymentDay) {
         const lastApplied = debt.lastInterestApplied ? new Date(debt.lastInterestApplied) : null;
         if (!lastApplied || (lastApplied.getMonth() !== cMonth || lastApplied.getFullYear() !== cYear)) {
            const interest = debt.currentBalance * (debt.interestRate / 100);
            if (interest > 0) {
               hasChanges = true;
               const roundedInterest = Math.round(interest * 100) / 100;
               const compounds = debt.compoundsInterest !== undefined ? debt.compoundsInterest : true;
               const logText = compounds ? `Tarjeta (${debt.name}): +RD$${roundedInterest.toLocaleString()} Interés` : `Tarjeta (${debt.name}): +RD$${roundedInterest.toLocaleString()} Mora`;
               newLogs.push(createLog(logText, 'FINANCE', 'NEGATIVE', 0));
               return { ...debt, currentBalance: compounds ? debt.currentBalance + roundedInterest : debt.currentBalance, overdueAmount: !compounds ? (debt.overdueAmount || 0) + roundedInterest : debt.overdueAmount, lastInterestApplied: now };
            }
         }
      }
      return debt;
    });
    if (hasChanges) {
       setState(prev => ({ ...prev, debts: newDebts, dayLog: [...prev.dayLog, ...newLogs] }));
       SoundService.play('DAMAGE');
    }
  }, [state.debugDate, state.lastLogin, isDataLoaded, state.debts]); 

  // --- AUTO-RESET GASTOS FIJOS ---
  useEffect(() => {
    if (!isDataLoaded) return;
    const now = state.debugDate || Date.now();
    const d = new Date(now);
    const cDay = d.getDate();
    const cMonth = d.getMonth();

    setState(prev => {
       let hasChanges = false;
       const newFixedCosts = prev.fixedCosts.map((fc: any) => {
          // Si tiene calendario múltiple (píldoras)
          if (fc.customSchedule && fc.customSchedule.length > 0) {
             const newPaidSchedule = [...(fc.paidSchedule || fc.customSchedule.map(() => false))];
             let scheduleChanged = false;

             fc.customSchedule.forEach((day: number, idx: number) => {
                const daysUntil = day - cDay;
                // Si el pago está marcado como realizado pero es de un mes anterior 
                // Y estamos a 7 días o menos de que venza en ESTE mes, lo reseteamos.
                const wasPaidLastMonth = fc.lastPaidScheduleMonths && fc.lastPaidScheduleMonths[idx] !== cMonth;
                if (newPaidSchedule[idx] && (wasPaidLastMonth || fc.lastPaidScheduleMonths === undefined) && daysUntil <= 7) {
                   newPaidSchedule[idx] = false;
                   scheduleChanged = true;
                }
             });

             if (scheduleChanged) {
                hasChanges = true;
                return { ...fc, paidSchedule: newPaidSchedule, isPaid: newPaidSchedule.every((v: boolean) => v) };
             }
          } else {
             // Lógica estándar para pago único
             const daysUntil = fc.dueDay - cDay;
             const wasPaidLastMonth = fc.lastPaidMonth !== undefined && fc.lastPaidMonth !== cMonth;
             
             if (fc.isPaid && (wasPaidLastMonth || fc.lastPaidMonth === undefined) && daysUntil <= 7) {
                hasChanges = true;
                return { ...fc, isPaid: false };
             }
          }
          return fc;
       });

       if (hasChanges) return { ...prev, fixedCosts: newFixedCosts };
       return prev;
    });
  }, [state.debugDate, state.currentDay, isDataLoaded]);

  // --- INYECCIÓN DE ACCIONES (FÁBRICAS) ---
  
  // 1. Tácticas
  const tacticsActions = useMemo(() => createTacticsActions({
    setState, taskBlocks: state.taskBlocks, taskPresets: state.taskPresets, 
    timeAgenda: state.timeAgenda,
    gameRules: state.gameRules, updateIdentity, createLog
  }), [state.taskBlocks, state.taskPresets, state.timeAgenda, state.gameRules]);

  // 2. Finanzas
  const financeActions = useMemo(() => createFinanceActions({
    setState, setDailyFinancials, walletBalance: state.walletBalance, 
    receivables: state.receivables, fixedCosts: state.fixedCosts, 
    debts: state.debts, gameRules: state.gameRules, updateIdentity, createLog
  }), [state.walletBalance, state.receivables, state.fixedCosts, state.debts, state.gameRules]);

  // 3. Conquest
  const conquestActions = useMemo(() => createConquestActions({
    setState, setLevels, levels, walletBalance: state.walletBalance, 
    gameRules: state.gameRules, updateIdentity, createLog, logTransaction: financeActions.logTransaction
  }), [levels, state.walletBalance, state.gameRules, financeActions.logTransaction]);

  // 4. Sistema (Circadiano)
  const systemActions = useMemo(() => createSystemActions({
    state, setState, setHabits, setAntiHabits, updateIdentity, createLog, setIsBooting
  }), [state]);

  // 5. Historial y Retroactividad
  const historyActions = useMemo(() => createHistoryActions({
    state, setState, habits, dailyFinancials
  }), [state, habits, dailyFinancials]);

  // 6. Rutina Dopamínica
  const routineActions = useMemo(() => createRoutineActions({
    state, setState, updateIdentity, createLog
  }), [state]);

  // --- COMPUTED PROPERTIES ---
  const totalAllocatedFunds = useMemo(() => levels.reduce((acc, l) => acc + l.currentAmount, 0), [levels]);
  const totalActiveDebt = useMemo(() => state.debts.reduce((acc, d) => (!d.isPaid ? acc + d.currentBalance : acc), 0), [state.debts]);
  const totalSavings = useMemo(() => state.savingsBuckets ? state.savingsBuckets.reduce((acc, b) => acc + b.amount, 0) : 0, [state.savingsBuckets]);
  const dailyProgress = useMemo(() => habits.length > 0 ? Math.round((habits.filter(h => h.completed).length / habits.length) * 100) : 0, [habits]);

  // --- GLOBAL IMPORT / EXPORT ---
  const onImportState = (data: any) => {
     SoundService.play('SUCCESS');
     const migrated = migrateState(data);
     const realDay = new Date().getDate();
     setState(p => ({ ...p, ...migrated, dayStatus: (migrated.currentDay !== realDay ? 'SLEEPING' : migrated.dayStatus), currentDay: realDay }));
     if(data.levels) setLevels(data.levels); if(data.habits) setHabits(data.habits); if(data.antiHabits) setAntiHabits(data.antiHabits);
  };

  const calculateIdentityGain = () => state.dayLog.reduce((acc, log) => acc + (log.points || 0), 0);

  const updateGameRules = (rules: Partial<GameRules>) => {
    setState(prev => ({
      ...prev,
      gameRules: { ...prev.gameRules, ...rules }
    }));
  };

  return {
    state, setState, levels, setLevels, habits, setHabits, antiHabits, setAntiHabits,
    dailyFinancials, setDailyFinancials, isBooting, setIsBooting,

    // Computed
    totalAllocatedFunds, totalActiveDebt, totalSavings, dailyProgress, calculateIdentityGain,

    // Agenda (expuesta directamente para acceso sin pasar por state)
    timeAgenda: state.timeAgenda,

    // Acciones Combinadas
    ...tacticsActions,
    onAddBulkToAgenda: tacticsActions.addBulkToAgenda,
    ...financeActions,
    ...conquestActions,
    ...systemActions,
    ...historyActions,
    ...routineActions,
    
    // Global Actions
    updateIdentity, createLog, migrateState, onImportState, updateGameRules,
    onHardReset: () => { if(confirm("¿RESET?")) { localStorage.clear(); window.location.reload(); } },
    setDebugHour: (h: number|undefined) => setState(p => ({ ...p, debugHour: h })),
    setDebugDate: (d: number|undefined) => setState(p => ({ ...p, debugDate: d })),
    debugSetCombo: (v: number) => setState(p => ({ ...p, comboStreak: v, lastTaskTime: Date.now() })),
    
    // Aliases para compatibilidad
    handleAddConquest: conquestActions.addLevel,
  };
};

export type LifeGameHook = ReturnType<typeof useLifeGame>;
