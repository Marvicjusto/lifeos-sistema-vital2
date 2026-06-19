
import React, { useState } from 'react';
import { AlertOctagon, CheckCircle2, Save, Edit2, Calendar, AlertTriangle, Clock, RotateCcw } from 'lucide-react';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { PaymentConfirmModal } from './modals/PaymentConfirmModal';
import { FixedCost } from '../../types';
import { SoundService } from '../../services/soundService';

interface FixedCostsSectionProps {
  game: LifeGameHook;
}

export const FixedCostsSection: React.FC<FixedCostsSectionProps> = ({ game }) => {
  const { state: { fixedCosts, debugDate }, updateFixedCosts, payFixedCost, undoFixedCost, logTransaction, spendWallet } = game;
  
  const [editingCostId, setEditingCostId] = useState<string | null>(null);
  const [editCostAmount, setEditCostAmount] = useState('');
  const [confirmPaymentCost, setConfirmPaymentCost] = useState<FixedCost | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  // Lógica de Fecha (Real o Simulada)
  const effectiveDate = debugDate ? new Date(debugDate) : new Date();
  const currentDay = effectiveDate.getDate();

  // Sorting Avanzado: Vencidos/Hoy primero, luego futuros, luego pagados
  const sortedFixedCosts = [...fixedCosts].sort((a, b) => {
     if (a.isPaid !== b.isPaid) return a.isPaid ? 1 : -1;
     
     const getNextDue = (fc: FixedCost) => fc.customSchedule ? (fc.customSchedule.find((d, i) => !fc.paidSchedule?.[i]) || fc.customSchedule[0]) : fc.dueDay;
     
     const aNext = getNextDue(a);
     const bNext = getNextDue(b);

     const aIsUrgent = !a.isPaid && aNext <= currentDay;
     const bIsUrgent = !b.isPaid && bNext <= currentDay;

     if (aIsUrgent !== bIsUrgent) return aIsUrgent ? -1 : 1;
     return aNext - bNext;
  });

  const startEditCost = (cost: FixedCost) => {
      setEditingCostId(cost.id);
      setEditCostAmount(cost.amount.toString());
      setEditCostDays(cost.customSchedule ? cost.customSchedule.join(', ') : cost.dueDay.toString());
  };

  const saveEditCost = (cost: FixedCost) => {
      const newAmount = parseFloat(editCostAmount);
      const days = editCostDays.split(',').map(d => parseInt(d.trim())).filter(d => !isNaN(d));
      
      if (!isNaN(newAmount)) {
         const updated = fixedCosts.map(c => {
            if (c.id === cost.id) {
               const hasMulti = days.length > 1;
               return { 
                  ...c, 
                  amount: newAmount, 
                  dueDay: days[0] || c.dueDay,
                  customSchedule: hasMulti ? days : undefined,
                  paidSchedule: hasMulti ? (c.paidSchedule || days.map(() => false)) : undefined
               };
            }
            return c;
         });
         updateFixedCosts(updated);
      }
      setEditingCostId(null);
  };

  const [editCostDays, setEditCostDays] = useState('');

  const initiatePayCost = (cost: FixedCost, subIdx?: number) => {
      setConfirmPaymentCost({ ...cost, id: subIdx !== undefined ? `${cost.id}_sub_${subIdx}` : cost.id } as any);
      setPaymentAmount(subIdx !== undefined ? (cost.amount / (cost.customSchedule?.length || 1)).toString() : cost.amount.toString());
      // Guardamos la referencia real para el confirm
      (window as any)._pendingSubIdx = subIdx;
      (window as any)._pendingCostId = cost.id;
  };

  const confirmPayCost = () => {
      const subIdx = (window as any)._pendingSubIdx;
      const costId = (window as any)._pendingCostId;
      
      if (costId) {
         payFixedCost(costId, subIdx);
      }
      setConfirmPaymentCost(null);
  };

  return (
    <div className="mt-8">
       <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
             <AlertOctagon className="w-4 h-4 text-amber-500"/> Obligaciones & Gastos Fijos
          </h3>
          <div className={`text-[10px] font-bold px-2 py-1 rounded border ${debugDate ? 'bg-purple-100 text-purple-600 border-purple-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
             {debugDate ? 'SIMULACIÓN: ' : ''}Día {currentDay}
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sortedFixedCosts.map(fc => {
             const nextDueDay = fc.customSchedule ? (fc.customSchedule.find((d, i) => !fc.paidSchedule?.[i]) || fc.customSchedule[0]) : fc.dueDay;
             const daysLeft = nextDueDay - currentDay;
             
             const isOverdue = !fc.isPaid && currentDay > nextDueDay;
             const isToday = !fc.isPaid && currentDay === nextDueDay;
             const isCritical = !fc.isPaid && daysLeft <= 2 && daysLeft >= 0;
             const isWarning = !fc.isPaid && daysLeft <= 7 && daysLeft > 2;
             
             // Estilos dinámicos según estado
             let containerClass = "bg-white border-slate-200 hover:shadow-md";
             let iconClass = "bg-slate-100 text-slate-500";
             let statusText = `Vence día ${nextDueDay}`;
             let statusColor = "text-slate-400";

             if (fc.isPaid) {
                containerClass = "bg-emerald-50/30 border-emerald-200 opacity-90";
                iconClass = "bg-emerald-100 text-emerald-600 shadow-sm";
                statusText = `Pagado.`;
                statusColor = "text-emerald-600 font-bold";
             } else if (isOverdue) {
                containerClass = "bg-red-50 border-red-200 ring-1 ring-red-100 shadow-sm";
                iconClass = "bg-red-100 text-red-600 animate-pulse";
                statusText = `¡VENCIDO! (${currentDay - nextDueDay} días tarde)`;
                statusColor = "text-red-600 font-black uppercase";
             } else if (isToday || isCritical) {
                containerClass = "bg-red-50 border-red-500/30 ring-2 ring-red-100 shadow-md";
                iconClass = "bg-red-500 text-white shadow-lg";
                statusText = isToday ? "¡SE PAGA HOY!" : `¡Vence en ${daysLeft} días!`;
                statusColor = "text-red-600 font-black uppercase tracking-wide";
             } else if (isWarning) {
                containerClass = "bg-amber-50 border-amber-300 ring-1 ring-amber-100 px-4";
                iconClass = "bg-amber-400 text-white shadow-sm";
                statusText = `Vence en ${daysLeft} días`;
                statusColor = "text-amber-600 font-bold";
             }

             return (
                <div key={fc.id} className={`border p-4 rounded-xl flex flex-col gap-3 transition-all duration-300 group relative overflow-hidden ${containerClass}`}>
                   
                   {/* Header Row */}
                   <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold transition-colors ${iconClass}`}>
                            {fc.isPaid ? <CheckCircle2 className="w-5 h-5"/> : isOverdue ? <AlertTriangle className="w-5 h-5"/> : isToday || isCritical ? <Clock className="w-5 h-5" /> : <span>{nextDueDay}</span>}
                         </div>
                         <div>
                            <div className={`font-bold text-sm leading-tight flex items-center gap-2 ${fc.isPaid ? 'text-emerald-800' : isOverdue || isCritical ? 'text-red-800' : isWarning ? 'text-amber-800' : 'text-slate-800'}`}>
                               {fc.label}
                               {fc.customSchedule && (
                                  <div className="flex gap-1 ml-1">
                                     {fc.customSchedule.map((_, idx) => (
                                        <div key={idx} className={`w-2.5 h-1.5 rounded-full ${fc.paidSchedule?.[idx] ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                                     ))}
                                  </div>
                               )}
                            </div>
                            <div className={`text-[10px] mt-0.5 ${statusColor} flex items-center gap-1`}>
                               {fc.isPaid && <RotateCcw className="w-3 h-3 text-emerald-400" />}
                               {statusText}
                            </div>
                         </div>
                      </div>
                      
                      <div className="text-right">
                         {editingCostId === fc.id ? (
                            <div className="flex flex-col gap-1 items-end animate-in fade-in slide-in-from-right-2">
                               <div className="flex items-center gap-1">
                                  <span className="text-[8px] font-bold text-slate-400 uppercase">Monto</span>
                                  <input type="number" className="w-20 text-xs border border-slate-300 rounded p-1 text-black font-bold" value={editCostAmount} onChange={e => setEditCostAmount(e.target.value)} autoFocus />
                               </div>
                               <div className="flex items-center gap-1">
                                  <span className="text-[8px] font-bold text-slate-400 uppercase">Días</span>
                                  <input type="text" className="w-20 text-xs border border-slate-300 rounded p-1 text-black font-bold" value={editCostDays} onChange={e => setEditCostDays(e.target.value)} placeholder="Ej: 15, 30" />
                                  <button onClick={() => saveEditCost(fc)} className="bg-emerald-500 text-white p-1.5 rounded-lg shadow-sm hover:bg-emerald-600 transition-colors"><Save className="w-3 h-3"/></button>
                               </div>
                            </div>
                         ) : (
                            <div className={`font-mono font-black text-sm ${fc.isPaid ? 'text-emerald-600' : isOverdue || isCritical ? 'text-red-600' : 'text-slate-800'}`}>RD${(fc.amount || 0).toLocaleString()}</div>
                         )}
                      </div>
                   </div>

                   {/* Actions Row */}
                   <div className="flex justify-end items-center gap-2 pt-1">
                      {fc.isPaid ? (
                         <button onClick={() => undoFixedCost(fc.id)} className="text-[9px] text-emerald-400/60 hover:text-emerald-600 hover:underline transition-colors uppercase font-black">Deshacer Todo</button>
                      ) : (
                         <>
                            <button onClick={() => startEditCost(fc)} className="text-[10px] bg-white border border-slate-200 text-slate-400 p-1.5 rounded hover:bg-slate-50 hover:text-indigo-500 transition-colors"><Edit2 className="w-3 h-3"/></button>
                            
                            {fc.customSchedule ? (
                               <div className="flex gap-1">
                                  {fc.customSchedule.map((day, idx) => {
                                     const isPaid = fc.paidSchedule?.[idx];
                                     if (isPaid) return null;
                                     return (
                                        <button 
                                           key={idx}
                                           onClick={() => initiatePayCost(fc, idx)}
                                           className={`text-[9px] font-black text-white px-3 py-1.5 rounded-lg shadow-sm transition-all active:scale-95 ${day <= currentDay ? 'bg-red-500' : 'bg-slate-900'}`}
                                        >
                                           PAGAR {day}
                                        </button>
                                     );
                                  })}
                               </div>
                            ) : (
                               <button onClick={() => initiatePayCost(fc)} className={`text-[10px] font-bold text-white px-4 py-1.5 rounded-lg transition-all active:scale-95 shadow-sm ${isToday || isOverdue || isCritical ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-500 hover:bg-emerald-600'}`}>
                                  PAGAR
                               </button>
                            )}
                         </>
                      )}
                   </div>
                </div>
             );
          })}
          {sortedFixedCosts.length === 0 && <div className="col-span-full p-8 text-center text-xs text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">No hay obligaciones registradas.</div>}
       </div>
       
       <PaymentConfirmModal cost={confirmPaymentCost} amount={paymentAmount} setAmount={setPaymentAmount} onConfirm={confirmPayCost} onCancel={() => setConfirmPaymentCost(null)} />
    </div>
  );
};
