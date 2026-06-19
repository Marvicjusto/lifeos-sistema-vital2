
import React, { useState } from 'react';
import { ShieldAlert, CreditCard, Edit2, DollarSign, Lock, ArrowRight, Link, Link2Off } from 'lucide-react';
import { ConquestLevel, Debt } from '../../types';
import { SoundService } from '../../services/soundService';

interface GoalFundsProps {
  level: ConquestLevel;
  isDebtMission: boolean;
  linkedDebts: Debt[];
  allDebts?: Debt[];
  walletBalance: number;
  onUpdateLevel: (updatedLevel: ConquestLevel) => void;
  onAllocateFunds: (levelId: string, amount: number) => void;
  isGlobalLocked: boolean;
}

export const GoalFunds: React.FC<GoalFundsProps> = ({ level, isDebtMission, linkedDebts, allDebts = [], walletBalance, onUpdateLevel, onAllocateFunds, isGlobalLocked }) => {
  const [allocateAmount, setAllocateAmount] = useState('');
  const [isEditingBudget, setIsEditingBudget] = useState(false);

  const handleAllocate = () => {
    if (isGlobalLocked) {
       SoundService.play('ERROR');
       return; 
    }
    const amt = parseFloat(allocateAmount);
    if (amt > 0) {
      if (amt > walletBalance) {
        SoundService.play('ERROR');
        alert("Fondos insuficientes en Caja Libre.");
        return;
      }
      SoundService.play('CASH');
      onAllocateFunds(level.id, amt);
      setAllocateAmount('');
    }
  };

  return (
    <div className="space-y-8 max-w-lg mx-auto mt-8">
       {isDebtMission && (
          <div className="mb-8">
             <div className="flex items-center gap-3 mb-6 p-4 bg-slate-800 rounded-xl border border-slate-700"><ShieldAlert className="w-6 h-6 text-emerald-500" /><div><h4 className="text-sm font-bold text-white uppercase">Protocolo de Eliminación</h4><p className="text-xs text-slate-400">Paga las deudas en el <span className="text-emerald-400 font-bold">Búnker</span>.</p></div></div>
             <div className="space-y-3">
                {linkedDebts.map(d => {
                   const initial = d.initialBalance || d.currentBalance || 0;
                   const current = d.currentBalance || 0;
                   const percent = initial > 0 ? Math.round(((initial - current) / initial) * 100) : 0;

                   return (
                      <div key={d.id} className={`p-4 rounded-xl border ${d.isPaid ? 'bg-emerald-900/10 border-emerald-500/30' : 'bg-slate-800 border-slate-700'}`}>
                         <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2"><CreditCard className={`w-4 h-4 ${d.isPaid ? 'text-emerald-500' : 'text-slate-400'}`} /><span className={`font-bold text-sm ${d.isPaid ? 'text-emerald-400' : 'text-white'}`}>{d.name}</span></div>
                            <div className="flex items-center gap-2">
                               <span className="font-mono text-xs text-slate-400">RD${current.toLocaleString('en-US')} Restante</span>
                               <button onClick={() => { const ids = (level.linkedDebtIds || []).filter(id => id !== d.id); onUpdateLevel({ ...level, linkedDebtIds: ids }); }} className="p-1 text-slate-500 hover:text-red-400 rounded transition-colors" title="Desvincular"><Link2Off className="w-3 h-3" /></button>
                            </div>
                         </div>
                         <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden"><div className={`h-full transition-all duration-500 ${d.isPaid ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${d.isPaid ? 100 : percent}%` }}></div></div>
                      </div>
                   );
                })}
             </div>

             {/* Vincular deudas no vinculadas */}
             {allDebts.filter(d => !(level.linkedDebtIds || []).includes(d.id)).length > 0 && (
                <div className="mt-4">
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Vincular deuda a esta misión</p>
                   <div className="space-y-2">
                      {allDebts.filter(d => !(level.linkedDebtIds || []).includes(d.id)).map(d => (
                         <div key={d.id} className="flex items-center justify-between p-3 bg-slate-900 rounded-xl border border-slate-700/50">
                            <div className="flex items-center gap-2">
                               <CreditCard className="w-4 h-4 text-slate-500" />
                               <span className="text-sm text-slate-300 font-medium">{d.name}</span>
                               <span className="font-mono text-xs text-slate-500">RD${(d.currentBalance || 0).toLocaleString('en-US')}</span>
                            </div>
                            <button onClick={() => { const ids = [...(level.linkedDebtIds || []), d.id]; onUpdateLevel({ ...level, linkedDebtIds: ids }); }} className="flex items-center gap-1 px-3 py-1 bg-red-900/40 hover:bg-red-700/50 text-red-300 text-[10px] font-bold uppercase rounded-lg transition-colors border border-red-800/50">
                               <Link className="w-3 h-3" /> Vincular
                            </button>
                         </div>
                      ))}
                   </div>
                </div>
             )}
          </div>
       )}
       
       <div className="bg-slate-800 border border-slate-700 p-8 rounded-2xl text-center relative overflow-hidden group">
          <div className={`absolute top-0 left-0 w-full h-1 ${isDebtMission ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-teal-400'}`}></div>
          <div className="flex justify-center items-center gap-2 mb-2">
             <div className={`${isDebtMission ? 'text-red-400' : 'text-emerald-400'} font-bold uppercase text-xs tracking-wider`}>{isDebtMission ? 'Deuda Eliminada (Progreso)' : 'Capital Acumulado'}</div>
             {/* Edit Budget Icon */}
             {!isDebtMission && (
                <button onClick={() => setIsEditingBudget(!isEditingBudget)} className="text-slate-500 hover:text-white p-1 rounded transition-colors"><Edit2 className="w-3 h-3" /></button>
             )}
          </div>
          
          {isEditingBudget ? (
             <div className="flex items-center justify-center gap-2 mb-6">
                <span className="text-slate-500 font-black text-2xl">/ RD$</span>
                <input 
                   type="number" 
                   autoFocus
                   className="bg-slate-900 text-white font-black text-2xl w-32 border border-slate-600 rounded p-1 text-center focus:border-emerald-500 outline-none"
                   defaultValue={level.targetAmount}
                   onBlur={(e) => {
                      const val = parseFloat(e.target.value);
                      if(!isNaN(val)) onUpdateLevel({...level, targetAmount: val});
                      setIsEditingBudget(false);
                   }}
                   onKeyDown={(e) => {
                      if(e.key === 'Enter') {
                         const val = parseFloat(e.currentTarget.value);
                         if(!isNaN(val)) onUpdateLevel({...level, targetAmount: val});
                         setIsEditingBudget(false);
                      }
                   }}
                />
             </div>
          ) : (
             <div className="text-5xl font-black font-mono text-white mb-6 tracking-tighter">RD${(level.currentAmount || 0).toLocaleString('en-US')} <span className="text-slate-600 text-2xl">/ RD${(level.targetAmount || 0).toLocaleString('en-US')}</span></div>
          )}

          <div className="w-full bg-slate-900 h-6 rounded-full overflow-hidden mb-2 border border-slate-700 shadow-inner"><div className={`h-full transition-all duration-1000 shadow-[0_0_20px_rgba(16,185,129,0.3)] ${isDebtMission ? 'bg-gradient-to-r from-red-600 to-orange-500' : 'bg-gradient-to-r from-emerald-600 to-teal-500'}`} style={{ width: `${Math.min(100, ((level.currentAmount || 0) / (level.targetAmount || 1)) * 100)}%` }}></div></div>
       </div>
       
       {!isDebtMission && (level.targetAmount || 0) > 0 && (
          <div className={`bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-700 relative overflow-hidden ${isGlobalLocked ? 'opacity-70' : ''}`}>
             <h4 className="font-bold text-white mb-6 flex items-center gap-2 text-lg"><DollarSign className="w-5 h-5 text-emerald-500" /> Inyectar Capital</h4>
             <div className="bg-slate-900 p-4 rounded-xl mb-6 text-sm flex justify-between items-center border border-slate-800"><span className="text-slate-400 font-bold uppercase text-xs">Saldo Caja Libre:</span><span className="font-mono font-black text-emerald-400 text-lg">RD${(walletBalance || 0).toLocaleString('en-US')}</span></div>
             <div className="flex gap-4">
                <input 
                   type="number" 
                   disabled={isGlobalLocked}
                   className={`flex-1 bg-slate-900 border border-slate-700 rounded-xl p-4 font-mono text-white text-lg font-bold focus:border-emerald-500 outline-none transition-colors ${isGlobalLocked ? 'cursor-not-allowed text-slate-500' : ''}`} 
                   placeholder={isGlobalLocked ? "Bloqueado" : "Monto..."}
                   value={allocateAmount} 
                   onChange={e => setAllocateAmount(e.target.value)} 
                />
                <button 
                   onClick={handleAllocate} 
                   disabled={isGlobalLocked}
                   className={`text-white font-black px-6 rounded-xl flex items-center gap-2 text-sm uppercase tracking-wide transition-all shadow-lg active:scale-95 ${isGlobalLocked ? 'bg-slate-700 cursor-not-allowed text-slate-500' : 'bg-emerald-600 hover:bg-emerald-500 hover:shadow-emerald-900/50'}`}
                >
                   {isGlobalLocked ? <Lock className="w-4 h-4"/> : <ArrowRight className="w-4 h-4" />}
                   {isGlobalLocked ? 'BLOQUEADO' : 'TRANSFERIR'}
                </button>
             </div>
             {isGlobalLocked && <p className="text-[10px] text-red-400 font-bold mt-3 text-center uppercase tracking-wider animate-pulse">⚠️ ACCESO DENEGADO: Completa los requisitos para habilitar la financiación.</p>}
          </div>
       )}
    </div>
  );
};
