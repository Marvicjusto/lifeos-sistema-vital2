
import React, { useState } from 'react';
import { AlertOctagon, X } from 'lucide-react';
import { FixedCost } from '../../../types';

interface AddCostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (costs: FixedCost[]) => void;
  currentCosts: FixedCost[];
}

export const AddCostModal: React.FC<AddCostModalProps> = ({ isOpen, onClose, onAdd, currentCosts }) => {
  const [newCostLabel, setNewCostLabel] = useState('');
  const [newCostAmount, setNewCostAmount] = useState('');
  const [newCostDay, setNewCostDay] = useState('5');

  const handleAddNewCost = () => {
     if(newCostLabel && newCostAmount) {
        onAdd([...currentCosts, {
           id: Date.now().toString(),
           label: newCostLabel,
           amount: parseFloat(newCostAmount),
           dueDay: parseInt(newCostDay),
           isPaid: false,
           priority: 'MEDIUM'
        }]);
        setNewCostLabel(''); setNewCostAmount(''); setNewCostDay('5');
        onClose();
     }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-sm animate-[pop_0.2s_ease-out]" onClick={e => e.stopPropagation()}>
         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-amber-500 p-4 rounded-full shadow-xl shadow-amber-500/30 border-4 border-white z-20">
            <AlertOctagon className="w-8 h-8 text-white" />
         </div>
         <div className="bg-white rounded-3xl pt-12 pb-8 px-8 shadow-2xl overflow-hidden relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-300 hover:text-slate-500"><X className="w-5 h-5" /></button>
            <div className="text-center mb-8">
               <h3 className="text-xl font-black text-amber-500 uppercase tracking-widest">Nueva Obligación</h3>
               <p className="text-xs text-slate-400 mt-1 font-medium">Registra un nuevo compromiso fijo.</p>
            </div>
            <div className="space-y-5">
               <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Nombre</label>
                  <input className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 outline-none focus:border-amber-400 focus:bg-white transition-all" value={newCostLabel} onChange={e => setNewCostLabel(e.target.value)} placeholder="Ej: Gimnasio" autoFocus />
               </div>
               <div className="flex gap-4">
                  <div className="flex-1">
                     <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Monto</label>
                     <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 outline-none focus:border-amber-400 focus:bg-white transition-all" value={newCostAmount} onChange={e => setNewCostAmount(e.target.value)} placeholder="0" />
                  </div>
                  <div className="w-24">
                     <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Día Pago</label>
                     <input type="number" min="1" max="31" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 outline-none focus:border-amber-400 focus:bg-white transition-all" value={newCostDay} onChange={e => setNewCostDay(e.target.value)} />
                  </div>
               </div>
            </div>
            <div className="flex gap-3 mt-8 pt-6 border-t border-slate-100">
               <button onClick={onClose} className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 text-slate-500 font-bold rounded-xl text-xs uppercase tracking-wide transition-colors">Cancelar</button>
               <button onClick={handleAddNewCost} className="flex-[2] py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shadow-lg shadow-amber-200 uppercase tracking-wide transition-transform active:scale-95">Confirmar</button>
            </div>
         </div>
      </div>
    </div>
  );
};
