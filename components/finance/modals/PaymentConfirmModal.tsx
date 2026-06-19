
import React from 'react';
import { FixedCost } from '../../../types';

interface PaymentConfirmModalProps {
  cost: FixedCost | null;
  amount: string;
  setAmount: (val: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PaymentConfirmModal: React.FC<PaymentConfirmModalProps> = ({ cost, amount, setAmount, onConfirm, onCancel }) => {
  if (!cost) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-[pop_0.2s_ease-out]">
         <h3 className="text-lg font-black text-slate-800 mb-2">Confirmar Pago</h3>
         <p className="text-sm text-slate-500 mb-4">¿Cuánto vas a pagar por <span className="font-bold text-indigo-600">{cost.label}</span>?</p>
         <input 
            type="number" 
            autoFocus 
            className="w-full text-3xl font-black text-center border-b-2 border-indigo-100 focus:border-indigo-500 outline-none pb-2 mb-6 text-slate-900 bg-white" 
            value={amount} 
            onChange={e => setAmount(e.target.value)} 
         />
         <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-200">CANCELAR</button>
            <button onClick={onConfirm} className="flex-1 py-3 bg-emerald-500 text-white font-bold rounded-xl text-xs hover:bg-emerald-600 shadow-lg shadow-emerald-200">CONFIRMAR PAGO</button>
         </div>
      </div>
    </div>
  );
};
