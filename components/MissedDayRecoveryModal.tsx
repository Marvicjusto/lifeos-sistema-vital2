
import React, { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Circle, DollarSign, X, Save, ListChecks, Zap } from 'lucide-react';
import { MissedDaySnapshot, DailyHabit, SimpleTaskItem, Transaction } from '../types';

interface Props {
  snapshot: MissedDaySnapshot;
  completedTasks?: SimpleTaskItem[];
  transactions?: Transaction[];
  pointsPerHabit?: number;
  onConfirm: (updatedHabits: DailyHabit[]) => void;
  onDismiss: () => void;
}

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTH_NAMES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export const MissedDayRecoveryModal: React.FC<Props> = ({ snapshot, completedTasks = [], transactions = [], pointsPerHabit = 5, onConfirm, onDismiss }) => {
  const [habits, setHabits] = useState<DailyHabit[]>(snapshot.habits);

  const missedDate = new Date(snapshot.date);
  const dayName = DAY_NAMES[missedDate.getDay()];
  const monthName = MONTH_NAMES[missedDate.getMonth()];
  const displayDate = `${dayName} ${snapshot.dayNumber} de ${monthName}`;

  const dayStart = new Date(snapshot.date); dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(snapshot.date); dayEnd.setHours(23, 59, 59, 999);

  const dayTasks = useMemo(() =>
    completedTasks.filter(t =>
      t.completedAt && t.completedAt >= dayStart.getTime() && t.completedAt <= dayEnd.getTime()
    ), [completedTasks, snapshot.date]);

  const dayTxs = useMemo(() =>
    transactions.filter(t => t.date >= dayStart.getTime() && t.date <= dayEnd.getTime()),
    [transactions, snapshot.date]);

  // Reconstruct score live: circadian pts from tasks + habit pts
  const reconstructedScore = useMemo(() => {
    const getCircadianPts = (ts: number) => {
      const h = new Date(ts).getHours();
      if (h >= 5 && h < 7) return 2.0;
      if (h >= 7 && h < 10) return 1.5;
      if (h >= 10 && h < 13) return 1.0;
      if (h >= 13 && h < 18) return 0.5;
      return 0.25;
    };
    const taskPts = dayTasks.reduce((s, t) => s + getCircadianPts(t.completedAt!), 0);
    const habitPts = habits.filter(h => h.completed).length * pointsPerHabit;
    return parseFloat((taskPts + habitPts).toFixed(1));
  }, [dayTasks, habits, pointsPerHabit]);

  const income = dayTxs.filter(t => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
  const expense = dayTxs.filter(t => t.type === 'EXPENSE' || t.type === 'DEBT_PAYMENT').reduce((s, t) => s + t.amount, 0);
  const netBalance = income - expense;

  const completedCount = habits.filter(h => h.completed).length;
  const totalCount = habits.length;

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completed: !h.completed } : h));
  };

  return (
    // No backdrop - just the card floating above bottom nav
    <div className="fixed bottom-[88px] left-3 right-3 z-[100] pointer-events-none">
      <div className="pointer-events-auto bg-[#0f172a] border border-amber-500/50 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden max-w-3xl mx-auto">

        {/* Header strip */}
        <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-500/10 border-b border-amber-500/20">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-black font-mono text-amber-400 uppercase tracking-[0.25em]">Cerrado automáticamente · </span>
            <span className="text-[10px] font-bold text-amber-300">{displayDate}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-500/20 rounded-lg px-2 py-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span className="text-xs font-black font-mono text-amber-300">{reconstructedScore.toFixed(1)} pts</span>
          </div>
          <button onClick={onDismiss} className="p-1 text-slate-500 hover:text-slate-300 transition-colors rounded-lg hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: 3 columns */}
        <div className="grid grid-cols-3 gap-0 divide-x divide-slate-800">

          {/* Column 1: Habits */}
          <div className="p-3 max-h-52 overflow-y-auto">
            <div className="text-[9px] font-black font-mono text-slate-500 uppercase tracking-widest mb-2 flex items-center justify-between">
              <span>¿Qué completaste?</span>
              <span className="text-amber-400">{completedCount}/{totalCount}</span>
            </div>
            <div className="space-y-1">
              {habits.map(habit => (
                <button
                  key={habit.id}
                  onClick={() => toggleHabit(habit.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border transition-all text-left ${
                    habit.completed
                      ? 'bg-emerald-900/20 border-emerald-500/30'
                      : 'bg-slate-900/50 border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  {habit.completed
                    ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    : <Circle className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
                  }
                  <span className="text-[11px] font-medium text-slate-300 truncate">{habit.icon} {habit.label}</span>
                </button>
              ))}
              {habits.length === 0 && (
                <div className="text-[10px] text-slate-600 italic py-2 text-center">Sin hábitos registrados</div>
              )}
            </div>
          </div>

          {/* Column 2: Tasks */}
          <div className="p-3 max-h-52 overflow-y-auto">
            <div className="text-[9px] font-black font-mono text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <ListChecks className="w-3 h-3" />
              <span>Tácticas ese día</span>
              <span className="ml-auto text-slate-400">{dayTasks.length}</span>
            </div>
            <div className="space-y-1">
              {dayTasks.map((task, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] text-slate-400 bg-slate-900/40 px-2 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="truncate flex-1">{task.text}</span>
                </div>
              ))}
              {dayTasks.length === 0 && (
                <div className="text-[10px] text-slate-600 italic py-2 text-center">Sin tácticas registradas</div>
              )}
            </div>
          </div>

          {/* Column 3: Finance + actions */}
          <div className="p-3 flex flex-col gap-2">
            <div className="text-[9px] font-black font-mono text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <DollarSign className="w-3 h-3" /> Balance
            </div>

            {dayTxs.length > 0 ? (
              <>
                <div className="flex justify-between text-[10px] px-1">
                  <span className="text-slate-500">Ingresos</span>
                  <span className="text-emerald-400 font-mono font-bold">+RD${income.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[10px] px-1">
                  <span className="text-slate-500">Gastos</span>
                  <span className="text-red-400 font-mono font-bold">-RD${expense.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[11px] px-1 pt-1 border-t border-slate-700">
                  <span className="text-slate-400 font-bold">Neto</span>
                  <span className={`font-black font-mono ${netBalance >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                    {netBalance >= 0 ? '+' : ''}RD${Math.abs(netBalance).toLocaleString()}
                  </span>
                </div>
                <div className="text-[9px] text-slate-600 text-center">{dayTxs.length} transacciones</div>
              </>
            ) : (
              <div className="text-[10px] text-slate-600 italic py-1 text-center">Sin movimientos</div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2 mt-auto pt-2">
              <button
                onClick={onDismiss}
                className="flex-1 py-2 text-[10px] font-bold text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-xl transition-colors text-center"
              >
                Ignorar
              </button>
              <button
                onClick={() => onConfirm(habits)}
                className="flex-[2] py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-black text-[10px] uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Save className="w-3 h-3" />
                Confirmar Día {snapshot.dayNumber}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
