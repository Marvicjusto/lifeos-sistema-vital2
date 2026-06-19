
import React from 'react';
import { FileBarChart, Printer, X, ArrowDown, ArrowUpRight } from 'lucide-react';
import { Transaction } from '../../../types';

interface ReportsModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
}

export const ReportsModal: React.FC<ReportsModalProps> = ({ isOpen, onClose, transactions }) => {
  if (!isOpen) return null;

  // Get last 10 transactions
  const recentMoves = transactions.slice(0, 10);

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-md animate-[pop_0.2s_ease-out] h-[85vh]" onClick={e => e.stopPropagation()}>
         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 p-4 rounded-full shadow-xl shadow-slate-500/30 border-4 border-white z-20">
            <FileBarChart className="w-8 h-8 text-white" />
         </div>
         <div className="bg-white w-full h-full rounded-3xl shadow-2xl overflow-hidden relative flex flex-col pt-12">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-300 hover:text-slate-500"><X className="w-5 h-5" /></button>
            
            {/* Header */}
            <div className="px-8 mb-6 text-center shrink-0">
               <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Reporte Ejecutivo</h3>
               <p className="text-xs text-slate-400 mt-1 font-medium">Resumen de estado financiero.</p>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar space-y-6">
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
                     <div className="text-[10px] font-bold text-emerald-600 uppercase mb-2 tracking-wide">Ingresos Totales</div>
                     <div className="text-xl font-black text-emerald-800 tracking-tight">RD${transactions.filter(t => t.type === 'INCOME').reduce((acc, t) => acc + (t.amount || 0), 0).toLocaleString()}</div>
                  </div>
                  <div className="p-5 bg-red-50 rounded-2xl border border-red-100 text-center">
                     <div className="text-[10px] font-bold text-red-600 uppercase mb-2 tracking-wide">Gastos Totales</div>
                     <div className="text-xl font-black text-red-800 tracking-tight">RD${transactions.filter(t => t.type === 'EXPENSE').reduce((acc, t) => acc + (t.amount || 0), 0).toLocaleString()}</div>
                  </div>
               </div>

               {/* Recent Transactions List */}
               <div>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">Desglose Reciente</h4>
                  <div className="space-y-2">
                     {recentMoves.length > 0 ? recentMoves.map(tx => (
                        <div key={tx.id} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                           <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${tx.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                 {tx.type === 'INCOME' ? <ArrowDown className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                              </div>
                              <div className="flex flex-col">
                                 <span className="text-[10px] font-bold text-slate-700 truncate max-w-[120px]">{tx.description}</span>
                                 <span className="text-[9px] text-slate-400">{new Date(tx.date).toLocaleDateString()}</span>
                              </div>
                           </div>
                           <span className={`text-xs font-mono font-black ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-red-500'}`}>
                              {tx.type === 'INCOME' ? '+' : '-'}RD${(tx.amount || 0).toLocaleString()}
                           </span>
                        </div>
                     )) : (
                        <div className="text-center text-[10px] text-slate-400 italic py-4">Sin movimientos recientes.</div>
                     )}
                  </div>
               </div>

               <div className="bg-slate-900 text-slate-400 p-5 rounded-2xl text-[10px] font-mono leading-relaxed border border-slate-800">
                  * Este reporte refleja el estado actual de la base de datos de transacciones activas.
               </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-slate-100 shrink-0 bg-white relative z-10">
               <button onClick={() => window.print()} className="w-full py-4 bg-black text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 uppercase text-xs tracking-widest hover:scale-[1.02] transition-transform">
                  <Printer className="w-4 h-4" /> Imprimir Reporte
               </button>
            </div>
            
            <div className="h-2 w-full bg-slate-100 mt-auto flex shrink-0">
               <div className="h-full bg-emerald-500 w-1/2"></div>
               <div className="h-full bg-red-500 w-1/2"></div>
            </div>
         </div>
      </div>
    </div>
  );
};
