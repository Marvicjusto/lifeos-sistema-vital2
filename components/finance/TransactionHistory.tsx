
import React from 'react';
import { List, ArrowDown, ArrowUpRight } from 'lucide-react';
import { LifeGameHook } from '../../hooks/useLifeGame';

interface TransactionHistoryProps {
  game: LifeGameHook;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({ game }) => {
  const { state: { transactions } } = game;

  return (
    <div className="mt-8">
       <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2"><List className="w-4 h-4 text-indigo-500"/> Movimientos Recientes</h3>
       <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {transactions.slice(0, 5).map(tx => (
             <div key={tx.id} className="p-3 flex justify-between items-center border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-full ${tx.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {tx.type === 'INCOME' ? <ArrowDown className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                   </div>
                   <div><div className="font-bold text-xs text-slate-800">{tx.description}</div><div className="text-[10px] text-slate-400">{new Date(tx.date).toLocaleDateString()}</div></div>
                </div>
                <div className={`font-mono font-bold text-sm ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}>
                   {tx.type === 'INCOME' ? '+' : '-'}RD${(tx.amount || 0).toLocaleString()}
                </div>
             </div>
          ))}
          {transactions.length === 0 && <div className="p-4 text-center text-xs text-slate-400">Sin movimientos.</div>}
       </div>
    </div>
  );
};
