
import React, { useState, useEffect } from 'react';
import { Debt, DebtType } from '../../../types';
import { RefreshCcw } from 'lucide-react';

interface DebtManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (debt: Debt) => void;
  initialDebt: Debt | null;
}

export const DebtManagerModal: React.FC<DebtManagerModalProps> = ({ isOpen, onClose, onSave, initialDebt }) => {
  const [debtType, setDebtType] = useState<DebtType>('CARD');
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [rate, setRate] = useState('');
  const [paymentDay, setPaymentDay] = useState('');
  const [overdue, setOverdue] = useState('');
  const [minPayment, setMinPayment] = useState('');
  const [compounds, setCompounds] = useState(true);

  // Reset or Populate when opening
  useEffect(() => {
     if (isOpen) {
        if (initialDebt) {
           setDebtType(initialDebt.type);
           setName(initialDebt.name);
           setBalance(initialDebt.currentBalance.toString());
           setRate(initialDebt.interestRate.toString());
           setPaymentDay(initialDebt.paymentDay.toString());
           setOverdue(initialDebt.overdueAmount ? initialDebt.overdueAmount.toString() : '');
           setMinPayment(initialDebt.type === 'CARD' ? (initialDebt.minimumPayment?.toString() || '') : (initialDebt.fixedInstallment?.toString() || ''));
           setCompounds(initialDebt.compoundsInterest !== undefined ? initialDebt.compoundsInterest : true);
        } else {
           // Reset for new
           setDebtType('CARD');
           setName('');
           setBalance('');
           setRate('');
           setPaymentDay('');
           setOverdue('');
           setMinPayment('');
           setCompounds(true);
        }
     }
  }, [isOpen, initialDebt]);

  const handleSubmit = () => {
     if (!name || !balance) return;
     
     const currentBalance = parseFloat(balance) || 0;
     const interestRate = parseFloat(rate) || 0;
     const payDay = parseInt(paymentDay) || 30;
     const minPay = parseFloat(minPayment) || 0;
     const overdueAmt = parseFloat(overdue) || 0;

     // Generate ID if new, or use existing
     const id = initialDebt ? initialDebt.id : Date.now().toString();

     const debt: Debt = {
        id,
        name,
        type: debtType,
        currentBalance,
        initialBalance: initialDebt ? initialDebt.initialBalance : currentBalance,
        creditLimit: debtType === 'CARD' ? currentBalance : undefined,
        interestRate,
        paymentDay: payDay,
        overdueAmount: overdueAmt > 0 ? overdueAmt : undefined,
        minimumPayment: debtType === 'CARD' ? minPay : undefined,
        fixedInstallment: debtType === 'LOAN' ? minPay : undefined,
        isPaid: currentBalance <= 0 && overdueAmt <= 0,
        compoundsInterest: compounds
     };

     onSave(debt);
     onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl animate-[pop_0.2s_ease-out]" onClick={e => e.stopPropagation()}>
         <div className="text-center mb-6">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">{initialDebt ? 'Editar Amenaza' : 'Nueva Amenaza Financiera'}</h3>
         </div>
         
         <div className="space-y-4">
            {/* Type Selector */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
               <button onClick={() => setDebtType('CARD')} className={`flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${debtType === 'CARD' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Tarjeta</button>
               <button onClick={() => setDebtType('LOAN')} className={`flex-1 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${debtType === 'LOAN' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Préstamo</button>
            </div>

            <input className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-indigo-500" placeholder="Nombre (Ej: Visa Gold)" value={name} onChange={e => setName(e.target.value)} autoFocus />
            
            <div className="flex gap-3">
               <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Saldo Total</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-indigo-500" placeholder="0.00" value={balance} onChange={e => setBalance(e.target.value)} />
               </div>
               <div className="w-1/3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">% Int.</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-indigo-500" placeholder="0" value={rate} onChange={e => setRate(e.target.value)} />
               </div>
            </div>

            <div className="flex gap-3">
               <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">{debtType === 'CARD' ? 'Pago Mínimo' : 'Cuota Fija'}</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-indigo-500" placeholder="0.00" value={minPayment} onChange={e => setMinPayment(e.target.value)} />
               </div>
               <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Día Corte/Pago</label>
                  <input type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-indigo-500" placeholder="Día (1-31)" value={paymentDay} onChange={e => setPaymentDay(e.target.value)} />
               </div>
            </div>

            {/* Interest Compounding Toggle */}
            <div onClick={() => setCompounds(!compounds)} className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${compounds ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-slate-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${compounds ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    <RefreshCcw className="w-4 h-4" />
                </div>
                <div>
                    <div className={`text-xs font-bold ${compounds ? 'text-indigo-700' : 'text-slate-500'}`}>Capitalizar Intereses</div>
                    <div className="text-[9px] text-slate-400 leading-tight">
                        {compounds 
                            ? "El interés se suma al Capital (Bola de Nieve)." 
                            : "El interés se suma a Mora (Capital Fijo)."
                        }
                    </div>
                </div>
            </div>

            <div>
               <label className="text-[10px] font-bold text-red-400 uppercase ml-1">Mora / Interés Acumulado (Opcional)</label>
               <input type="number" className="w-full bg-red-50 border border-red-100 rounded-xl p-3 text-sm font-bold text-red-800 outline-none focus:border-red-500 placeholder:text-red-300" placeholder="0.00" value={overdue} onChange={e => setOverdue(e.target.value)} />
            </div>

            <button onClick={handleSubmit} className="w-full py-4 bg-slate-900 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-transform mt-2">
               {initialDebt ? 'Guardar Cambios' : 'Registrar Deuda'}
            </button>
         </div>
      </div>
    </div>
  );
};
