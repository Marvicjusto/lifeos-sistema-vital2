
import React, { useState } from 'react';
import { ShieldCheck, HandCoins, TrendingDown, Wallet, ArrowRight, AlertCircle, AlertTriangle, Skull } from 'lucide-react';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { VaultManagerModal } from './modals/VaultManagerModal';
import { ReceivablesModal } from './modals/ReceivablesModal';

interface FinanceCardsProps {
  game: LifeGameHook;
}

export const FinanceCards: React.FC<FinanceCardsProps> = ({ game }) => {
  const { 
     state: { savingsBalance, savingsBuckets, walletBalance, receivables, debts, fixedCosts },
     totalAllocatedFunds, updateBuckets, saveMoney, withdrawSavings, spendWallet,
     addReceivable, removeReceivable, collectReceivable
  } = game;

  const [showVault, setShowVault] = useState(false);
  const [showReceivables, setShowReceivables] = useState(false);

  // Calcs
  const totalReceivables = receivables.reduce((acc, r) => acc + (r.amount || 0), 0);
  const activeDebts = debts.filter(d => !d.isPaid);
  const totalDebtBalance = activeDebts.reduce((acc, d) => acc + (d.currentBalance || 0) + (d.overdueAmount || 0), 0);
  const totalOverdue = activeDebts.reduce((acc, d) => acc + (d.overdueAmount || 0), 0);
  
  const unpaidFixed = fixedCosts.filter(fc => !fc.isPaid).reduce((acc, fc) => acc + fc.amount, 0);
  const realFreeCash = walletBalance - unpaidFixed;
  const isDeficit = realFreeCash < 0;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:grid flex overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0">
         {/* VAULT */}
         <div onClick={() => setShowVault(true)} className="min-w-[85vw] md:min-w-0 snap-center bg-gradient-to-br from-indigo-600 to-indigo-900 text-white p-5 rounded-2xl shadow-xl shadow-indigo-500/20 relative overflow-hidden flex flex-col justify-between group cursor-pointer hover:scale-[1.02] transition-transform min-h-[180px]">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20"><ShieldCheck className="w-24 h-24" /></div>
            <div>
               <div className="flex items-center gap-2 mb-2 text-indigo-200"><ShieldCheck className="w-4 h-4" /><span className="text-[10px] font-bold uppercase tracking-[0.2em]">Bóveda de Ahorros</span></div>
               <div className="text-3xl font-black tracking-tighter">RD${(savingsBalance || 0).toLocaleString('en-US')}</div>
               <div className="flex gap-2 mt-2"><span className="text-[9px] bg-indigo-500/30 px-2 py-0.5 rounded border border-indigo-400/30">Total: RD${((savingsBalance || 0) + (totalAllocatedFunds || 0)).toLocaleString('en-US')}</span></div>
            </div>
            <div className="text-[10px] text-indigo-300 font-bold bg-indigo-800/50 px-3 py-2 rounded-lg backdrop-blur-md border border-indigo-500/30 mt-auto flex items-center justify-between">
                <span>Gestionar Categorías</span> <ArrowRight className="w-3 h-3" />
            </div>
         </div>

         {/* RECEIVABLES CARD */}
         <div onClick={() => setShowReceivables(true)} className="min-w-[85vw] md:min-w-0 snap-center bg-gradient-to-br from-sky-400 to-blue-600 text-white border border-sky-300/30 p-5 rounded-2xl shadow-xl shadow-sky-500/20 relative overflow-hidden flex flex-col justify-between min-h-[180px] cursor-pointer hover:scale-[1.02] transition-transform group">
            <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:opacity-20 transition-opacity"><HandCoins className="w-32 h-32 rotate-12" /></div>
            <div className="relative z-10">
               <div className="flex items-center gap-2 mb-2 text-sky-100"><HandCoins className="w-4 h-4" /><span className="text-[10px] font-bold uppercase tracking-[0.2em]">Cuentas por Cobrar</span></div>
               <div className="text-3xl font-black tracking-tighter drop-shadow-md">+RD${(totalReceivables || 0).toLocaleString('en-US')}</div>
               <p className="text-[10px] text-sky-100 mt-2 font-medium opacity-80">{receivables.length} cobros pendientes.</p>
            </div>
            <div className="mt-auto relative z-10">
               <span className="text-[9px] bg-white/20 px-2 py-1 rounded border border-white/20 font-bold uppercase backdrop-blur-sm hover:bg-white/30 transition-colors">Gestión de Cobros</span>
            </div>
         </div>

         {/* TOTAL DEBT CARD */}
         <div className="min-w-[85vw] md:min-w-0 snap-center bg-gradient-to-br from-red-600 to-red-800 text-white border border-red-500/30 p-5 rounded-2xl shadow-xl shadow-red-500/20 relative overflow-hidden flex flex-col justify-between min-h-[180px]">
            <div className="absolute -right-6 -bottom-6 opacity-10"><TrendingDown className="w-32 h-32 rotate-12" /></div>
            <div className="relative z-10">
               <div className="flex items-center gap-2 mb-2 text-red-100"><TrendingDown className="w-4 h-4" /><span className="text-[10px] font-bold uppercase tracking-[0.2em]">Deuda Total</span></div>
               <div className="text-3xl font-black tracking-tighter drop-shadow-md">-RD${(totalDebtBalance || 0).toLocaleString('en-US')}</div>
               {totalOverdue > 0 ? (
                  <div className="mt-2 bg-red-900/40 border border-red-500/30 px-2 py-1 rounded inline-flex items-center gap-1 animate-pulse">
                     <AlertTriangle className="w-3 h-3 text-red-200" />
                     <span className="text-[10px] font-bold text-red-100 uppercase tracking-wide">Mora Total: RD${(totalOverdue || 0).toLocaleString()}</span>
                  </div>
               ) : (
                  <p className="text-[10px] text-red-100 mt-2 font-medium opacity-80">{activeDebts.length} cuentas activas.</p>
               )}
            </div>
            {activeDebts.length > 0 && totalOverdue === 0 && (
               <div className="relative z-10 bg-black/20 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10 text-[10px] font-bold w-full mt-4 flex items-center gap-2">
                  <Skull className="w-3 h-3 text-red-400" />
                  <span className="truncate">Prioridad: {activeDebts[0]?.name}</span>
               </div>
            )}
         </div>

         {/* FREE CAPITAL (WALLET) */}
         <div className={`min-w-[85vw] md:min-w-0 snap-center bg-gradient-to-br text-white border p-5 rounded-2xl shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[180px] transition-colors duration-500 ${isDeficit ? 'from-red-800 to-slate-900 border-red-500/50 shadow-red-500/20' : 'from-emerald-500 to-teal-600 border-emerald-400/30 shadow-emerald-500/20'}`}>
            <div className="absolute -right-6 -bottom-6 opacity-10"><Wallet className="w-32 h-32 rotate-12" /></div>
            <div className="relative z-10">
               <div className={`flex items-center gap-2 mb-2 ${isDeficit ? 'text-red-200' : 'text-emerald-100'}`}>
                  {isDeficit ? <AlertCircle className="w-4 h-4 animate-pulse" /> : <Wallet className="w-4 h-4" />}
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Capital Libre Real</span>
               </div>
               <div className="text-3xl font-black tracking-tighter drop-shadow-md">{isDeficit ? '-' : ''}RD${Math.abs(realFreeCash || 0).toLocaleString('en-US')}</div>
               <p className={`text-[10px] mt-2 font-medium opacity-80 ${isDeficit ? 'text-red-300' : 'text-emerald-100'}`}>{isDeficit ? '¡DÉFICIT! Faltan fondos.' : 'Neto disponible.'}</p>
            </div>
            <div className="relative z-10 mt-auto pt-3 border-t border-white/20">
               <div className="flex justify-between items-center text-[10px] font-mono font-bold mb-1">
                  <span className="opacity-80">Caja Total</span>
                  <span className="text-white">RD${(walletBalance || 0).toLocaleString('en-US')}</span>
               </div>
               <div className="flex justify-between items-center text-[10px] font-mono font-bold">
                  <span className="opacity-80">Reservado Fijos</span>
                  <span className="text-red-200">-RD${(unpaidFixed || 0).toLocaleString('en-US')}</span>
               </div>
            </div>
         </div>
      </div>

      <VaultManagerModal 
         isOpen={showVault} onClose={() => setShowVault(false)} 
         buckets={savingsBuckets} onUpdateBuckets={updateBuckets} onTransaction={saveMoney ? ((t, a, id) => t === 'DEPOSIT' ? saveMoney(a, id) : withdrawSavings(a, id)) : () => {}} onSpendWallet={spendWallet}
      />
      
      <ReceivablesModal 
         isOpen={showReceivables} onClose={() => setShowReceivables(false)}
         receivables={receivables} onAdd={addReceivable} onRemove={removeReceivable} onCollect={collectReceivable}
      />
    </>
  );
};
