
import React from 'react';
import { TrendingUp, Trash2 } from 'lucide-react';
import { Transaction } from '../../types';

interface TransactionsPanelProps {
  transactions: Transaction[];
  deleteTransaction: (id: string) => void;
  filterList: (list: any[], key: string) => any[];
}

export const TransactionsPanel: React.FC<TransactionsPanelProps> = ({ transactions, deleteTransaction, filterList }) => {
  return (
    <div className="space-y-4"> 
        {filterList(transactions, 'description').length > 0 ? filterList(transactions, 'description').slice(0, 50).map(tx => ( 
            <div key={tx.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 shadow-sm"> 
                <div className="flex items-center gap-4"> 
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'INCOME' ? 'bg-emerald-50 text-emerald-500' : 'bg-red-50 text-red-500'}`}> {tx.type === 'INCOME' ? <TrendingUp className="w-5 h-5"/> : <TrendingUp className="w-5 h-5 rotate-180"/>} </div> 
                    <div> 
                        <div className="font-black text-sm text-slate-800">{tx.description}</div> 
                        <div className="text-[10px] text-slate-400 font-mono flex gap-2"> <span>{new Date(tx.date).toLocaleDateString()}</span> <span>•</span> <span>{tx.category || 'General'}</span> </div> 
                    </div> 
                </div> 
                <div className="flex items-center gap-3"> 
                    <span className={`font-mono font-bold text-sm ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}> {tx.type === 'INCOME' ? '+' : '-'}RD${(tx.amount || 0).toLocaleString()} </span> 
                    <button onClick={() => deleteTransaction && deleteTransaction(tx.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4"/></button> 
                </div> 
            </div> 
        )) : <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">No hay transacciones recientes.</div>} 
    </div>
  );
};
