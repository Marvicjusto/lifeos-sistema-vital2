
import React, { useState, useEffect } from 'react';
import { TrendingDown, Plus, Target, Percent, Calendar, Layers, AlertTriangle, Edit2, Trash2, ArrowRight, Skull, ShieldCheck } from 'lucide-react';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { DebtManagerModal } from './modals/DebtManagerModal';
import { SoundService } from '../../services/soundService';

interface DebtTacticalCenterProps {
  game: LifeGameHook;
}

export const DebtTacticalCenter: React.FC<DebtTacticalCenterProps> = ({ game }) => {
  const { state: { debts, walletBalance, debugDate }, addDebt, updateDebt, removeDebt, spendWallet, logTransaction } = game;
  
  const [showDebtManager, setShowDebtManager] = useState(false);
  const [editingDebt, setEditingDebt] = useState<any>(null); // Passing full debt object to modal
  const [expandedDebtId, setExpandedDebtId] = useState<string | null>(null);
  
  // Payment Logic
  const [paymentMode, setPaymentMode] = useState<'DIRECT' | 'MANUAL'>('DIRECT');
  const [debtPayAmounts, setDebtPayAmounts] = useState<{[key: string]: string}>({});
  const [manualInterestInput, setManualInterestInput] = useState('');
  const [manualCapitalInput, setManualCapitalInput] = useState('');

  // Lógica de Fecha (Real o Simulada)
  const effectiveDate = debugDate ? new Date(debugDate) : new Date();
  const currentDay = effectiveDate.getDate();

  const activeDebts = debts.filter(d => !d.isPaid);
  const totalDebtMonthly = activeDebts.reduce((acc, d) => {
     if (d.type === 'LOAN' && d.fixedInstallment) return acc + d.fixedInstallment + (d.overdueAmount || 0);
     if (d.type === 'CARD' && d.minimumPayment) return acc + d.minimumPayment + (d.overdueAmount || 0);
     const interest = d.currentBalance * (d.interestRate / 100);
     return acc + interest + (d.overdueAmount || 0);
  }, 0);

  useEffect(() => {
     if (!expandedDebtId && activeDebts.length > 0) {
        setExpandedDebtId(activeDebts[0].id);
     }
  }, [activeDebts]);

  const handleOpenCreator = () => {
     setEditingDebt(null);
     setShowDebtManager(true);
  };

  const handleOpenEditor = (debt: any) => {
     setEditingDebt(debt);
     setShowDebtManager(true);
  };

  const handleSaveDebt = (debt: any) => {
     if (editingDebt) updateDebt(debt);
     else addDebt(debt);
  };

  const executeDebtPayment = (debtId: string) => {
     const debt = debts.find(d => d.id === debtId);
     if (!debt) return;

     let totalPaid = 0;
     let interestPaid = 0;
     let capitalPaid = 0;
     let overduePaid = 0;

     if (paymentMode === 'DIRECT') {
        const amountStr = debtPayAmounts[debtId];
        if (!amountStr) return;
        totalPaid = parseFloat(amountStr);
        if (totalPaid <= 0) return;

        const estimatedInterest = (debt.currentBalance * (debt.interestRate / 100));
        let remaining = totalPaid;

        if (debt.overdueAmount && debt.overdueAmount > 0) {
           const payToOverdue = Math.min(debt.overdueAmount, remaining);
           overduePaid = payToOverdue;
           remaining -= payToOverdue;
        }
        interestPaid = Math.min(estimatedInterest, remaining);
        capitalPaid = Math.max(0, totalPaid - estimatedInterest - overduePaid); 
     } else {
        const iVal = parseFloat(manualInterestInput) || 0;
        const cVal = parseFloat(manualCapitalInput) || 0;
        totalPaid = iVal + cVal;
        if (totalPaid <= 0) return;
        interestPaid = iVal;
        capitalPaid = cVal;
        if (debt.overdueAmount && debt.overdueAmount > 0) {
           overduePaid = Math.min(debt.overdueAmount, totalPaid); 
        }
     }
     
     if (totalPaid > walletBalance) {
        alert("Fondos insuficientes en caja.");
        return;
     }

     if (logTransaction) {
        const typeLabel = debt.type === 'CARD' ? 'Tarjeta' : 'Préstamo';
        logTransaction(totalPaid, 'DEBT_PAYMENT', `Abono ${typeLabel}: ${debt.name}`, 'Deuda', 'HIGH');
     }
     
     spendWallet(totalPaid);
     const newBalance = Math.max(0, debt.currentBalance - capitalPaid);
     const newOverdue = Math.max(0, (debt.overdueAmount || 0) - overduePaid);
     const isPaid = newBalance <= 0 && newOverdue <= 0;

     updateDebt({ ...debt, currentBalance: newBalance, overdueAmount: newOverdue > 0 ? newOverdue : undefined, isPaid });

     if (isPaid) SoundService.play('VICTORY');
     else SoundService.play('CASH');
     
     setDebtPayAmounts(prev => ({...prev, [debtId]: ''}));
     setManualInterestInput('');
     setManualCapitalInput('');
  };

  const handleDeleteDebt = (id: string) => {
     if(confirm("¿Eliminar esta deuda del registro?")) {
        removeDebt(id);
        if(expandedDebtId === id) setExpandedDebtId(null);
     }
  }

  return (
    <div className="mt-8">
       <div className="flex justify-between items-center mb-4 relative">
          <div className="flex items-center gap-1.5 relative z-10">
             <TrendingDown className="w-4 h-4 text-red-500"/> 
             <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Centro Táctico de Deuda</h3>
          </div>
          <div className="flex items-center gap-2">
             <div className="hidden md:flex bg-indigo-50 text-indigo-500 px-3 py-1 rounded-md text-[10px] font-mono font-bold">
                Compromiso Mensual: RD${(totalDebtMonthly || 0).toLocaleString(undefined, {maximumFractionDigits: 1})}
             </div>
             <button onClick={handleOpenCreator} className="text-[10px] bg-red-50 text-red-600 px-3 py-1.5 rounded-lg font-bold hover:bg-red-100 flex items-center gap-1 border border-red-100 transition-colors">
                <Plus className="w-3 h-3"/> AGREGAR AMENAZA
             </button>
          </div>
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-full bg-red-500 -ml-4 hidden md:block rounded-r-full"></div>
       </div>
       
       <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-6 items-start">
          
          <div className="w-full lg:col-span-8 animate-[fadeIn_0.3s_ease-out]">
             {expandedDebtId ? (() => {
                const debt = activeDebts.find(d => d.id === expandedDebtId);
                if (!debt) return null;
                const interestAmount = (debt.currentBalance || 0) * (debt.interestRate / 100);
                const overdue = debt.overdueAmount || 0;
                const payInputValue = debtPayAmounts[debt.id] || '';
                const installmentVal = debt.fixedInstallment || debt.minimumPayment || 0;
                const monthsLeft = installmentVal > 0 ? Math.ceil(debt.currentBalance / installmentVal) : 0;

                return (
                   <div className="bg-white border-2 border-red-100 rounded-3xl shadow-2xl overflow-hidden relative">
                      <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none"><Target className="w-64 h-64 text-red-900" /></div>
                      
                      <div className="p-8">
                         <div className="flex justify-between items-start mb-6">
                            <div>
                               <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-3xl font-black text-slate-800 tracking-tight">{debt.name}</h3>
                                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide border border-red-200">{debt.type === 'CARD' ? 'Tarjeta' : 'Préstamo'}</span>
                               </div>
                               <div className="flex gap-4 text-sm font-medium text-slate-500 items-center flex-wrap">
                                  {debt.type === 'CARD' && <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded"><Percent className="w-4 h-4"/> {debt.interestRate}% Int.</span>}
                                  <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded"><Calendar className="w-4 h-4"/> Día Pago: {debt.paymentDay}</span>
                                  {monthsLeft > 0 && (
                                     <span className="flex items-center gap-1 bg-indigo-50 text-indigo-600 px-2 py-1 rounded font-bold border border-indigo-100"><Layers className="w-4 h-4"/> {monthsLeft} Cuotas Restantes</span>
                                  )}
                               </div>
                            </div>
                            <div className="text-right">
                               <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Saldo Actual</div>
                               <div className="text-4xl font-black text-slate-900 font-mono tracking-tighter">RD${((debt.currentBalance || 0) + (debt.overdueAmount || 0)).toLocaleString()}</div>
                            </div>
                         </div>

                         {overdue > 0 && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-xl flex items-start gap-4 shadow-sm animate-pulse">
                               <div className="bg-red-100 p-2 rounded-full shrink-0"><AlertTriangle className="w-6 h-6 text-red-600" /></div>
                               <div>
                                  <h4 className="text-red-700 font-black uppercase text-sm mb-1">¡BLOQUEO DE PROYECCIÓN!</h4>
                                  <p className="text-red-600/80 text-xs mb-2">Tienes un monto atrasado que genera mora. Paga esto primero.</p>
                                  <div className="text-2xl font-black text-red-800 font-mono">Mora: RD${(overdue || 0).toLocaleString()}</div>
                               </div>
                            </div>
                         )}

                         <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                            <div className="flex justify-between items-center mb-4">
                               <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Configuración de Ataque</span>
                               {debt.type === 'CARD' && (
                                  <span className="text-xs font-bold text-slate-500">Interés Mensual Est.: <span className="text-slate-800">RD${(interestAmount || 0).toLocaleString(undefined, {maximumFractionDigits: 1})}</span></span>
                               )}
                            </div>

                            {debt.type === 'CARD' && (
                               <div className="flex gap-2 mb-6 bg-white p-1 rounded-xl border border-slate-200 w-fit">
                                  <button onClick={() => setPaymentMode('DIRECT')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${paymentMode === 'DIRECT' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Pago Directo</button>
                                  <button onClick={() => setPaymentMode('MANUAL')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${paymentMode === 'MANUAL' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>Manual</button>
                               </div>
                            )}

                            {paymentMode === 'DIRECT' || debt.type === 'LOAN' ? (
                               <div className="flex gap-3 mb-6">
                                  <div className="flex-1 relative group">
                                     <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none"><span className="text-slate-400 font-black text-lg">RD$</span></div>
                                     <input 
                                        type="number" autoFocus placeholder="Monto total..." 
                                        className="w-full bg-white border-2 border-slate-200 rounded-xl py-4 pl-16 pr-4 text-2xl font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all"
                                        value={payInputValue}
                                        onChange={(e) => setDebtPayAmounts(prev => ({...prev, [debt.id]: e.target.value}))}
                                        onKeyDown={(e) => e.key === 'Enter' && executeDebtPayment(debt.id)}
                                     />
                                  </div>
                                  <button onClick={() => executeDebtPayment(debt.id)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 rounded-xl font-black uppercase tracking-widest text-sm shadow-lg shadow-indigo-200 transition-all active:scale-95 flex flex-col items-center justify-center"><span>ABONAR</span></button>
                               </div>
                            ) : (
                               <div className="mb-6 space-y-3 animate-[fadeIn_0.2s_ease-out]">
                                  <div className="flex gap-4">
                                     <div className="flex-1"><label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Abono a Interés</label><input type="number" className="w-full bg-white border-2 border-slate-200 rounded-xl p-3 text-lg font-bold text-slate-800 outline-none focus:border-indigo-500" placeholder="0.00" value={manualInterestInput} onChange={(e) => setManualInterestInput(e.target.value)} /></div>
                                     <div className="flex-1"><label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Abono a Capital</label><input type="number" className="w-full bg-white border-2 border-slate-200 rounded-xl p-3 text-lg font-bold text-slate-800 outline-none focus:border-indigo-500" placeholder="0.00" value={manualCapitalInput} onChange={(e) => setManualCapitalInput(e.target.value)} /></div>
                                  </div>
                                  <button onClick={() => executeDebtPayment(debt.id)} className="w-full bg-slate-900 hover:bg-black text-white py-4 rounded-xl font-black uppercase tracking-widest text-sm shadow-lg transition-all active:scale-95">REGISTRAR PAGO DESGLOSADO</button>
                               </div>
                            )}

                            <div className="flex gap-3 pt-4 border-t border-slate-200">
                               <button onClick={() => handleOpenEditor(debt)} className="flex-1 py-3 text-indigo-500 hover:text-indigo-700 font-bold text-xs hover:bg-indigo-50 rounded-lg transition-colors flex items-center justify-center gap-2"><Edit2 className="w-4 h-4"/> EDITAR</button>
                               <button onClick={() => handleDeleteDebt(debt.id)} className="px-6 py-3 text-red-400 hover:text-red-600 font-bold text-xs hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"><Trash2 className="w-4 h-4"/> ELIMINAR</button>
                            </div>
                         </div>
                      </div>
                      <div className="h-2 w-full bg-slate-100 mt-auto"><div className="h-full bg-indigo-500" style={{width: '20%'}}></div></div>
                   </div>
                );
             })() : (
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col justify-center items-center h-full min-h-[400px] text-center">
                   <ShieldCheck className="w-16 h-16 text-emerald-400 mb-4 opacity-50" />
                   <h3 className="text-xl font-black text-slate-700 uppercase tracking-tight">Perímetro Seguro</h3>
                   <p className="text-slate-400 font-medium text-sm mt-2 max-w-xs">No se detectan amenazas financieras activas. Disfruta de tu libertad.</p>
                </div>
             )}
          </div>

          <div className={`w-full lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3 content-start`}>
             {activeDebts.map(debt => {
                const isSelected = expandedDebtId === debt.id;
                
                // Logic based on Simulated Date
                const isOverdue = currentDay > debt.paymentDay;
                const isToday = currentDay === debt.paymentDay;
                const daysLeft = debt.paymentDay - currentDay;
                const statusText = isToday ? '¡HOY!' : isOverdue ? `¡TARDE ${currentDay - debt.paymentDay}d!` : `${daysLeft} días`;
                const statusColor = isToday ? 'text-amber-500' : isOverdue ? 'text-red-500 font-black' : 'text-slate-500';

                let totalInstallments = 1;
                let paidInstallments = 0;
                const installmentVal = debt.fixedInstallment || debt.minimumPayment || 0;
                if (installmentVal > 0) {
                   const initial = debt.initialBalance || debt.currentBalance;
                   totalInstallments = Math.ceil(initial / installmentVal);
                   const remainingInstallments = Math.ceil(debt.currentBalance / installmentVal);
                   paidInstallments = totalInstallments - remainingInstallments;
                }
                const MAX_VISUAL_PILLS = 24; 
                const showProgressBar = totalInstallments > MAX_VISUAL_PILLS;

                return (
                   <div key={debt.id} onClick={() => setExpandedDebtId(debt.id)} className={`group relative p-4 rounded-xl border transition-all cursor-pointer select-none ${isSelected ? 'bg-slate-800 border-slate-700 shadow-xl ring-2 ring-indigo-500 transform scale-[1.02] z-10' : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'}`}>
                      <div className="flex justify-between items-start mb-2">
                         <div>
                            <h4 className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-800'}`}>{debt.name}</h4>
                            <div className={`text-[10px] font-mono mt-0.5 font-bold ${statusColor}`}>{statusText}</div>
                         </div>
                         <ArrowRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-indigo-400 translate-x-1' : 'text-slate-300 group-hover:text-indigo-400'}`} />
                      </div>
                      <div className="flex justify-between items-end">
                         <div className="flex flex-col gap-1 w-full mr-4">
                            {(debt.overdueAmount || 0) > 0 && <div className="flex items-center gap-1 bg-red-100 text-red-600 px-2 py-1 rounded text-[10px] font-black uppercase tracking-wide border border-red-200 animate-pulse w-fit mb-1"><AlertTriangle className="w-3 h-3" /> Mora: RD${(debt.overdueAmount || 0).toLocaleString()}</div>}
                            {debt.type === 'LOAN' && (
                               <div className="mt-1">
                                  {showProgressBar ? <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden"><div className="h-full bg-indigo-500" style={{width: `${(paidInstallments/totalInstallments)*100}%`}}></div></div> : <div className="flex flex-wrap gap-1">{Array.from({ length: totalInstallments }).map((_, i) => <div key={i} className={`h-2 w-2 rounded-full border border-slate-300/50 ${i < paidInstallments ? 'bg-indigo-50 border-indigo-500' : 'bg-transparent'} ${isSelected && i >= paidInstallments ? 'bg-slate-600' : ''}`} title={`Cuota ${i+1}`}></div>)}</div>}
                                  <div className={`text-[9px] mt-1 ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}>{paidInstallments}/{totalInstallments} Cuotas Pagadas</div>
                               </div>
                            )}
                         </div>
                         <div className={`font-mono font-black text-lg whitespace-nowrap ${isSelected ? 'text-white' : 'text-slate-800'}`}>RD${((debt.currentBalance || 0) + (debt.overdueAmount || 0)).toLocaleString()}</div>
                      </div>
                      {isSelected && <div className="absolute left-0 top-4 bottom-4 w-1 bg-indigo-500 rounded-r-full"></div>}
                   </div>
                );
             })}
             {activeDebts.length === 0 && <div className="text-center py-12 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 col-span-full"><ShieldCheck className="w-12 h-12 mx-auto mb-2 text-slate-300" /><p className="font-bold">Perímetro Seguro</p><p className="text-xs opacity-70">No se detectan deudas activas.</p></div>}
          </div>
       </div>

       <DebtManagerModal isOpen={showDebtManager} onClose={() => setShowDebtManager(false)} onSave={handleSaveDebt} initialDebt={editingDebt} />
    </div>
  );
};
