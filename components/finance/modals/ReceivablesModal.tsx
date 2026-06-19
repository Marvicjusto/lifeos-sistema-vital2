
import React, { useState } from 'react';
import { HandCoins, X, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import { Receivable } from '../../../types';

interface ReceivablesModalProps {
  isOpen: boolean;
  onClose: () => void;
  receivables: Receivable[];
  onAdd: (r: Receivable) => void;
  onRemove: (id: string) => void;
  onCollect: (id: string) => void;
}

export const ReceivablesModal: React.FC<ReceivablesModalProps> = ({ isOpen, onClose, receivables, onAdd, onRemove, onCollect }) => {
  const [recName, setRecName] = useState('');
  const [recAmount, setRecAmount] = useState('');

  const handleAdd = () => {
     if (recName && recAmount) { 
        onAdd({ id: Date.now().toString(), debtorName: recName, amount: parseFloat(recAmount) }); 
        setRecName(''); setRecAmount(''); 
     } 
  };

  const handleRemove = (e: React.MouseEvent, id: string) => {
     e.stopPropagation();
     if(confirm("¿Eliminar cobro?")) onRemove(id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-2xl h-[80vh] relative animate-[pop_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-sky-500 p-4 rounded-full shadow-xl shadow-sky-500/30 border-4 border-white z-20"><HandCoins className="w-8 h-8 text-white" /></div>
         <div className="bg-white w-full h-full rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="pt-12 pb-6 px-6 bg-slate-50 border-b border-slate-200 shrink-0 flex justify-between items-center">
               <div className="text-center w-full">
                  <h3 className="text-xl font-black font-mono text-slate-800 uppercase tracking-widest">Gestión de Cobros</h3>
                  <p className="text-xs text-slate-400">Capital Pendiente de Ingreso</p>
               </div>
               <button onClick={onClose} className="absolute right-6 top-6 bg-slate-200 p-2 rounded-full hover:bg-slate-300 transition-colors"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <div className="p-6 bg-white border-b border-slate-100 shrink-0">
               <div className="flex gap-4">
                  <input autoFocus value={recName} onChange={e => setRecName(e.target.value)} placeholder="Nombre del Deudor / Cliente" className="flex-[2] bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-sky-500" />
                  <input type="number" value={recAmount} onChange={e => setRecAmount(e.target.value)} placeholder="Monto" className="flex-1 bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-sky-500" />
                  <button onClick={handleAdd} className="bg-sky-500 text-white px-6 rounded-xl font-bold hover:bg-sky-600 shadow-lg shadow-sky-200"><Plus className="w-5 h-5" /></button>
               </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-slate-50">
               {receivables.length > 0 ? receivables.map(r => (
                  <div key={r.id} className="flex justify-between items-center p-4 rounded-xl border border-slate-200 bg-white hover:shadow-md transition-shadow group">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-lg">{r.debtorName.charAt(0).toUpperCase()}</div>
                        <div><div className="font-bold text-slate-800">{r.debtorName}</div><div className="text-xs text-slate-400 font-mono">Pendiente de cobro</div></div>
                     </div>
                     <div className="flex items-center gap-4">
                        <div className="font-mono font-black text-lg text-slate-700">RD${(r.amount || 0).toLocaleString('en-US')}</div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => onCollect(r.id)} className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-500 hover:text-white" title="Cobrar"><CheckCircle2 className="w-4 h-4" /></button>
                           <button onClick={(e) => handleRemove(e, r.id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-500 hover:text-white" title="Eliminar"><Trash2 className="w-4 h-4" /></button>
                        </div>
                     </div>
                  </div>
               )) : (
                  <div className="text-center py-20 text-slate-300 font-bold text-sm flex flex-col items-center gap-2">
                     <HandCoins className="w-12 h-12 opacity-20" />
                     No tienes cobros pendientes.
                  </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
};
