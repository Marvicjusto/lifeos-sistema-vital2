
import React, { useState, useMemo } from 'react';
import { HistoryEntry, DailyHabit, SimpleTaskItem, SimpleTaskBlock, Transaction } from '../types';
import { Calendar as CalendarIcon, TrendingUp, Activity, DollarSign, List, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Search, Trophy, Target, Clock, Zap, X, AlertTriangle } from 'lucide-react';

interface AnalyticsDashboardProps {
  history: HistoryEntry[];
  habits: DailyHabit[];
  completedTasks: SimpleTaskItem[];
  taskBlocks: SimpleTaskBlock[];
  transactions?: Transaction[];
  onEditHistoryEntry?: (entryDate: number, newScore: number, newHabitsCompleted?: number) => void;
  onAddManualEntry?: (dateTimestamp: number, score: number) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ history = [], habits = [], completedTasks = [], taskBlocks = [], transactions = [], onEditHistoryEntry, onAddManualEntry }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayEntry, setSelectedDayEntry] = useState<HistoryEntry | null>(null);
  const [editingScore, setEditingScore] = useState(false);
  const [editScoreValue, setEditScoreValue] = useState('');
  // Manual entry for empty days
  const [manualEntryDate, setManualEntryDate] = useState<Date | null>(null);
  const [manualEntryScore, setManualEntryScore] = useState('80');

  // --- DATA PROCESSING ---
  const safeHistory = useMemo(() => {
     return [...(history || [])].sort((a, b) => a.date - b.date);
  }, [history]);

  const stats = useMemo(() => {
     const totalTasks = safeHistory.reduce((acc, h) => {
        return acc + (h.dailyLog?.filter(l => l.category === 'TACTIC' && l.type === 'POSITIVE').length || 0);
     }, 0);
     
     const totalIncome = safeHistory.reduce((acc, h) => acc + (h.financials?.income || 0), 0);
     const totalExpense = safeHistory.reduce((acc, h) => acc + (h.financials?.expense || 0), 0);
     
     let currentStreak = 0;
     let maxStreak = 0;
     safeHistory.forEach(h => {
        if (h.identityScore >= 90) currentStreak++;
        else currentStreak = 0;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
     });

     return { totalTasks, totalIncome, totalExpense, maxStreak };
  }, [safeHistory]);

  // --- CALENDAR LOGIC ---
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 Sun - 6 Sat

  const handlePrevMonth = () => {
     setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
     setSelectedDayEntry(null);
  };

  const handleNextMonth = () => {
     setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
     setSelectedDayEntry(null);
  };

  const handleDayClick = (day: number) => {
     const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
     const today = new Date(); today.setHours(0, 0, 0, 0);
     const isPast = targetDate < today;

     const entry = safeHistory.find(h => {
        const hDate = new Date(h.date);
        return hDate.getDate() === targetDate.getDate() &&
               hDate.getMonth() === targetDate.getMonth() &&
               hDate.getFullYear() === targetDate.getFullYear();
     });

     if (entry) {
        setSelectedDayEntry(entry);
        setManualEntryDate(null);
        return;
     }

     // Past day with no entry → open manual creation modal
     if (isPast && onAddManualEntry) {
        setSelectedDayEntry(null);
        setManualEntryDate(targetDate);
        setManualEntryScore('80');
     } else {
        setSelectedDayEntry(null);
     }
  };

  const renderCalendarGrid = () => {
     const days = [];
     for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(<div key={`empty-${i}`} className="aspect-square bg-transparent"></div>);
     }

     for (let i = 1; i <= daysInMonth; i++) {
        const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
        const entry = safeHistory.find(h => {
           const hDate = new Date(h.date);
           return hDate.getDate() === i && 
                  hDate.getMonth() === currentDate.getMonth() && 
                  hDate.getFullYear() === currentDate.getFullYear();
        });

        const isToday = new Date().toDateString() === dateToCheck.toDateString();
        const isSelected = selectedDayEntry && new Date(selectedDayEntry.date).getDate() === i && new Date(selectedDayEntry.date).getMonth() === currentDate.getMonth();

        // Style Logic
        let scoreColor = "bg-slate-100 text-slate-400 border-slate-200";
        let scoreLabel = "0%";
        let baseClass = "bg-white hover:border-slate-300";

        if (entry) {
           scoreLabel = `${entry.identityScore}%`;
           if (entry.identityScore >= 90) {
              scoreColor = "bg-yellow-100 text-yellow-700 border-yellow-300 font-bold";
              baseClass = "bg-yellow-50/30 border-yellow-400 ring-1 ring-yellow-200";
           }
           else if (entry.identityScore >= 60) {
              scoreColor = "bg-blue-100 text-blue-600 border-blue-200 font-bold";
              baseClass = "bg-blue-50/30 border-blue-400 ring-1 ring-blue-200";
           }
           else {
              scoreColor = "bg-red-100 text-red-500 border-red-200 font-bold";
              baseClass = "bg-red-50/30 border-red-400 ring-1 ring-red-200";
           }
        } else if (isToday) {
           baseClass = "bg-indigo-50 border-indigo-400 ring-1 ring-indigo-300";
        } else {
           baseClass = "bg-white border-slate-200";
        }

        days.push(
           <button
              key={i}
              onClick={() => handleDayClick(i)}
              className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-between p-2 relative transition-all duration-200 hover:scale-105 active:scale-95 group shadow-sm hover:shadow-md
                 ${baseClass}
                 ${isSelected ? 'ring-4 ring-slate-800 scale-105 z-10 shadow-xl' : ''}
              `}
           >
              <span className={`text-[10px] font-black uppercase tracking-widest ${isToday ? 'text-indigo-500' : 'text-slate-300'}`}>
                 {dateToCheck.toLocaleDateString('es-ES', { weekday: 'short' })}
              </span>
              <span className="text-xl font-black text-slate-700">{i}</span>

              {entry ? (
                 <div className={`text-[9px] px-2 py-0.5 rounded-full border ${scoreColor}`}>
                    {scoreLabel}
                 </div>
              ) : (
                 <div className="h-4 w-full"></div>
              )}
           </button>
        );
     }
     return days;
  };

  return (
    <>
    <div className="h-full flex flex-col bg-slate-50/50 rounded-3xl overflow-hidden shadow-inner border border-slate-200 relative">
       
       {/* 1. KEY STATS HEADER */}
       <div className="bg-white p-6 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-slate-200 shrink-0">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
             <div className="text-[10px] font-bold text-slate-400 uppercase">Racha Élite</div>
             <div className="text-2xl font-black text-yellow-500 flex items-center gap-2"><Trophy className="w-5 h-5"/> {stats.maxStreak}</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
             <div className="text-[10px] font-bold text-slate-400 uppercase">Ejecución Total</div>
             <div className="text-2xl font-black text-indigo-600 flex items-center gap-2"><Target className="w-5 h-5"/> {stats.totalTasks}</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
             <div className="text-[10px] font-bold text-slate-400 uppercase">Ingreso Histórico</div>
             <div className="text-xl font-black text-emerald-600">RD${stats.totalIncome.toLocaleString()}</div>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
             <div className="text-[10px] font-bold text-slate-400 uppercase">Gasto Histórico</div>
             <div className="text-xl font-black text-red-500">RD${stats.totalExpense.toLocaleString()}</div>
          </div>
       </div>

       <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6">
          
          {/* 2. CALENDAR NAV */}
          <div className="flex items-center justify-between mb-4">
             <button onClick={handlePrevMonth} className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-slate-200"><ChevronLeft className="w-6 h-6 text-slate-500"/></button>
             <h2 className="text-xl font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <CalendarIcon className="w-6 h-6 text-indigo-500" />
                {currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' })}
             </h2>
             <button onClick={handleNextMonth} className="p-2 hover:bg-white rounded-full transition-colors border border-transparent hover:border-slate-200"><ChevronRight className="w-6 h-6 text-slate-500"/></button>
          </div>

          {/* 3. CALENDAR GRID */}
          <div className="grid grid-cols-7 gap-3 mb-8">
             {renderCalendarGrid()}
          </div>

          {/* 4. SELECTED DAY BITÁCORA POPUP MODAL */}
          {selectedDayEntry && (
             <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setSelectedDayEntry(null)}>
                <div className="w-full max-w-3xl bg-[#0f172a] rounded-3xl shadow-2xl border border-slate-700 animate-[pop_0.3s_ease-out] relative overflow-hidden" onClick={e => e.stopPropagation()}>
                   
                   {/* Close Button */}
                   <button onClick={() => setSelectedDayEntry(null)} className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 p-2 rounded-full text-slate-400 hover:text-white transition-colors z-20"><X className="w-6 h-6"/></button>
                   
                   {/* Background Grid */}
                   <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                   {(() => {
                      const income = selectedDayEntry.financials?.income || 0;
                      const expense = selectedDayEntry.financials?.expense || 0;
                      const habitsDone = selectedDayEntry.dailyLog.filter(l => l.category === 'HABIT' && l.type === 'POSITIVE');
                      
                      return (
                         <>
                            <div className="relative z-10 p-8">
                               <div className="mb-8 border-b border-slate-700 pb-6 pr-12">
                                  <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">Bitácora de Misión</h4>
                                  <h2 className="text-4xl font-black text-white uppercase flex items-center gap-3">
                                     {new Date(selectedDayEntry.date).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                  </h2>
                               </div>

                               <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                  
                                  {/* IDENTITY SCORE CARD */}
                                  <div className="col-span-12 md:col-span-4 bg-slate-800/50 rounded-2xl p-6 border border-slate-700 flex flex-col justify-between relative overflow-hidden min-h-[160px]">
                                     <div className="relative z-10">
                                        <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Resultado Operativo</span>
                                        {editingScore ? (
                                           <div className="flex items-center gap-2 mt-2">
                                              <input
                                                 type="number"
                                                 value={editScoreValue}
                                                 onChange={e => setEditScoreValue(e.target.value)}
                                                 className="w-28 text-3xl font-black bg-slate-700 text-white border border-amber-500 rounded-xl px-2 py-1 outline-none"
                                                 autoFocus
                                                 min={0} max={100} step={0.1}
                                              />
                                              <button
                                                 onClick={() => {
                                                    const v = parseFloat(editScoreValue);
                                                    if (!isNaN(v)) {
                                                       onEditHistoryEntry?.(selectedDayEntry.date, v);
                                                       setSelectedDayEntry(prev => prev ? { ...prev, identityScore: v } : null);
                                                    }
                                                    setEditingScore(false);
                                                 }}
                                                 className="text-xs bg-amber-500 text-black font-black px-3 py-1 rounded-lg"
                                              >OK</button>
                                           </div>
                                        ) : (
                                           <div
                                              className="text-7xl font-black text-white mt-2 tracking-tighter cursor-pointer hover:text-amber-300 transition-colors group flex items-end gap-2"
                                              title="Click para editar"
                                              onClick={() => { setEditScoreValue(String(selectedDayEntry.identityScore)); setEditingScore(true); }}
                                           >
                                              {selectedDayEntry.identityScore}%
                                              <span className="text-xs text-slate-600 group-hover:text-amber-400 mb-3 font-normal">✏</span>
                                           </div>
                                        )}
                                        <span className="text-[10px] font-mono text-slate-500 uppercase">Identidad</span>
                                     </div>
                                     <div className={`absolute right-0 bottom-0 w-32 h-32 blur-3xl rounded-full ${selectedDayEntry.identityScore >= 90 ? 'bg-yellow-500' : selectedDayEntry.identityScore >= 60 ? 'bg-blue-500' : 'bg-red-500'} opacity-20`}></div>
                                  </div>

                                  {/* FINANCIAL SUMMARY CARD */}
                                  <div className="col-span-12 md:col-span-8 bg-slate-800/50 rounded-2xl p-6 border border-slate-700 flex flex-col justify-center">
                                     <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-6 flex items-center gap-2"><DollarSign className="w-4 h-4"/> Resumen Financiero</span>
                                     <div className="flex justify-between items-center w-full px-4">
                                        <div>
                                           <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Ingresos</div>
                                           <div className="text-3xl font-black text-white">+RD${income.toLocaleString()}</div>
                                        </div>
                                        <div className="h-12 w-px bg-slate-700"></div>
                                        <div>
                                           <div className="text-[10px] font-bold text-slate-500 uppercase mb-1 text-right">Gastos</div>
                                           <div className="text-3xl font-black text-red-400 text-right">-RD${expense.toLocaleString()}</div>
                                        </div>
                                     </div>
                                  </div>

                                  {/* HABIT EXECUTION */}
                                  <div className="col-span-12 md:col-span-6 bg-slate-800/50 rounded-2xl p-6 border border-slate-700 max-h-60 overflow-hidden flex flex-col">
                                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2 shrink-0"><Zap className="w-4 h-4"/> Ejecución de Hábitos</span>
                                     <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 pr-2">
                                        {habitsDone.length > 0 ? habitsDone.map((h, i) => (
                                           <div key={i} className="flex items-center gap-3 text-xs font-bold text-slate-300 bg-slate-900/50 p-2 rounded-lg border border-slate-800">
                                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0"/>
                                              {h.text}
                                           </div>
                                        )) : <div className="text-xs text-slate-500 italic p-4 text-center">Sin hábitos registrados.</div>}
                                     </div>
                                  </div>

                                  {/* TIMELINE */}
                                  <div className="col-span-12 md:col-span-6 bg-slate-800/50 rounded-2xl p-6 border border-slate-700 max-h-60 overflow-hidden flex flex-col">
                                     <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2 shrink-0"><Clock className="w-4 h-4"/> Línea de Tiempo</span>
                                     <div className="space-y-3 overflow-y-auto custom-scrollbar pl-2 border-l border-slate-700 flex-1">
                                        {selectedDayEntry.dailyLog.length > 0 ? selectedDayEntry.dailyLog.map((log, i) => (
                                           <div key={i} className="relative pl-4 group">
                                              <div className={`absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[#0f172a] ${log.type === 'POSITIVE' ? 'bg-emerald-500' : log.type === 'NEGATIVE' ? 'bg-red-500' : 'bg-slate-500'}`}></div>
                                              <div className="text-[10px] font-mono text-slate-500">{new Date(log.time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                                              <div className="text-xs font-bold text-white leading-tight">{log.text}</div>
                                              <div className="text-[9px] font-black uppercase bg-slate-900 w-fit px-1 rounded text-slate-400 mt-0.5">{log.category}</div>
                                           </div>
                                        )) : <div className="text-xs text-slate-500 italic p-4">Sin actividad.</div>}
                                     </div>
                                  </div>

                               </div>
                            </div>
                            {/* Decor bar */}
                            <div className={`h-2 w-full ${selectedDayEntry.identityScore >= 90 ? 'bg-yellow-500' : selectedDayEntry.identityScore >= 60 ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                         </>
                      );
                   })()}
                </div>
             </div>
          )}

          {/* MANUAL ENTRY MODAL — for empty past days */}
          {manualEntryDate && onAddManualEntry && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setManualEntryDate(null)}>
              <div className="w-full max-w-sm bg-[#0f172a] rounded-3xl shadow-2xl border border-slate-700 p-8 animate-[pop_0.2s_ease-out]" onClick={e => e.stopPropagation()}>
                <div className="mb-6">
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Registro Manual</p>
                  <h3 className="text-2xl font-black text-white capitalize">
                    {manualEntryDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </h3>
                </div>
                <div className="mb-6">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Score de Identidad (0–100)</label>
                  <input
                    type="number"
                    min={0} max={100} step={0.1}
                    value={manualEntryScore}
                    onChange={e => setManualEntryScore(e.target.value)}
                    className="w-full text-5xl font-black bg-slate-800 text-white border border-slate-600 focus:border-amber-500 rounded-2xl px-6 py-4 outline-none text-center transition-colors"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setManualEntryDate(null)}
                    className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-400 font-bold text-xs uppercase hover:bg-slate-700 transition-colors"
                  >Cancelar</button>
                  <button
                    onClick={() => {
                      const score = parseFloat(manualEntryScore);
                      if (!isNaN(score)) {
                        onAddManualEntry(manualEntryDate.getTime(), score);
                        setManualEntryDate(null);
                      }
                    }}
                    className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase transition-colors"
                  >Guardar</button>
                </div>
              </div>
            </div>
          )}

       </div>
    </div>

    </>
  );
};
