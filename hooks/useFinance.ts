/**
 * useFinance — Acciones de Finanzas: Wallet, Ahorros, Deudas, Transacciones
 * Consumer: useLifeGame.ts
 */

import { Debt, Transaction, FixedCost, Receivable, SavingsBucket, GameRules, DayLogEntry } from '../types';
import { SoundService } from '../services/soundService';
import { ConfettiService } from '../services/confettiService';

interface FinanceContext {
  setState: (updater: (prev: any) => any) => void;
  setDailyFinancials: (updater: (prev: { income: number; expense: number }) => { income: number; expense: number }) => void;
  walletBalance: number;
  receivables: Receivable[];
  fixedCosts: FixedCost[];
  debts: Debt[];
  gameRules: GameRules;
  updateIdentity: (change: number) => void;
  createLog: (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', points?: number) => DayLogEntry;
}

export const createFinanceActions = (ctx: FinanceContext) => {
  const { setState, setDailyFinancials, walletBalance, receivables, fixedCosts, debts, gameRules, updateIdentity, createLog } = ctx;

  const logTransaction = (amount: number, type: Transaction['type'], description: string, category?: string, priority?: 'HIGH' | 'MEDIUM' | 'LOW') => {
    const newTx: Transaction = { id: Date.now().toString(), date: Date.now(), amount, type, description, category, priority };
    setDailyFinancials(prev => ({
      income: prev.income + (type === 'INCOME' ? amount : 0),
      expense: prev.expense + (type === 'EXPENSE' || type === 'DEBT_PAYMENT' ? amount : 0)
    }));
    setState(prev => ({ ...prev, transactions: [newTx, ...prev.transactions] }));
  };

  const handleFinanceInput = (amount: number, sourceLabel: string, type: 'INCOME' | 'EXPENSE', priority?: 'HIGH' | 'MEDIUM' | 'LOW') => {
    logTransaction(amount, type, sourceLabel, undefined, priority);
    const points = gameRules.pointsPerFinanceLog || 5;
    updateIdentity(points);
    ConfettiService.popPoints(window.innerWidth / 2, window.innerHeight / 2, points);

    if (type === 'INCOME') {
      setState(prev => ({
        ...prev,
        walletBalance: prev.walletBalance + amount,
        dayLog: [...prev.dayLog, createLog(`Ingreso: ${sourceLabel}`, 'FINANCE', 'POSITIVE', points)]
      }));
      SoundService.play('CASH');
      ConfettiService.blast();
    } else {
      if (amount > walletBalance) {
        const deficit = amount - walletBalance;
        const newDebt: Debt = {
          id: Date.now().toString(),
          name: `Déficit: ${sourceLabel}`,
          type: 'CARD',
          currentBalance: deficit,
          initialBalance: deficit,
          interestRate: 0,
          paymentDay: new Date().getDate(),
          isPaid: false
        };
        setState(prev => ({
          ...prev,
          walletBalance: 0,
          debts: [...prev.debts, newDebt],
          dayLog: [
            ...prev.dayLog,
            createLog(`Gasto: ${sourceLabel}`, 'FINANCE', 'NEGATIVE', points),
            createLog(`¡DÉFICIT! Deuda creada: RD$${deficit.toLocaleString()}`, 'SYSTEM', 'NEGATIVE', -10)
          ]
        }));
        SoundService.play('DAMAGE');
      } else {
        setState(prev => ({
          ...prev,
          walletBalance: prev.walletBalance - amount,
          dayLog: [...prev.dayLog, createLog(`Gasto: ${sourceLabel}`, 'FINANCE', 'NEGATIVE', points)]
        }));
        SoundService.play('DAMAGE');
      }
    }
  };

  return {
    logTransaction,
    handleFinanceInput,

    addDebt: (d: Debt) => { SoundService.play('DAMAGE'); setState(p => ({ ...p, debts: [...p.debts, d] })); },
    removeDebt: (id: string) => setState(p => ({ ...p, debts: p.debts.filter((d: Debt) => d.id !== id) })),
    updateDebt: (d: Debt) => setState(p => ({ ...p, debts: p.debts.map((old: Debt) => old.id === d.id ? d : old) })),

    payFixedCost: (id: string, subIdx?: number) => {
      const fc = fixedCosts.find(c => c.id === id);
      if (fc) {
        let amount = fc.amount;
        let updateAttrs: any = {};
        const cMonth = new Date().getMonth(); // Simplificado, idealmente usar debugDate del store

        if (subIdx !== undefined && fc.customSchedule) {
           amount = fc.amount / fc.customSchedule.length;
           const newPaidSchedule = [...(fc.paidSchedule || fc.customSchedule.map(() => false))];
           newPaidSchedule[subIdx] = true;
           
           const newLastPaidMonths = [...(fc.lastPaidScheduleMonths || fc.customSchedule.map(() => -1))];
           newLastPaidMonths[subIdx] = cMonth;

           updateAttrs = { 
              paidSchedule: newPaidSchedule, 
              lastPaidScheduleMonths: newLastPaidMonths,
              isPaid: newPaidSchedule.every(v => v) 
           };
        } else {
           updateAttrs = { isPaid: true, lastPaidMonth: cMonth };
        }

        logTransaction(amount, 'EXPENSE', `Pago Fijo: ${fc.label}${subIdx !== undefined ? ` (Parte ${subIdx + 1})` : ''}`, 'Fijos', 'HIGH');
        setState(p => ({
          ...p,
          walletBalance: p.walletBalance - amount,
          fixedCosts: p.fixedCosts.map((c: FixedCost) => c.id === id ? { ...c, ...updateAttrs } : c)
        }));
        SoundService.play('CASH');
      }
    },

    undoFixedCost: (id: string) => {
      const fc = fixedCosts.find(c => c.id === id);
      if (fc) {
        logTransaction(fc.amount, 'INCOME', `Reembolso: ${fc.label}`, 'Sistema');
        setState(p => ({
          ...p,
          walletBalance: p.walletBalance + fc.amount,
          fixedCosts: p.fixedCosts.map((c: FixedCost) => c.id === id ? { ...c, isPaid: false } : c)
        }));
      }
    },

    updateFixedCosts: (costs: FixedCost[]) => setState(p => ({ ...p, fixedCosts: costs })),
    spendWallet: (amount: number) => setState(p => ({ ...p, walletBalance: p.walletBalance - amount })),

    saveMoney: (amt: number, bid: string) => {
      logTransaction(amt, 'TRANSFER', 'Ingreso a Ahorros');
      setState(p => ({
        ...p,
        walletBalance: p.walletBalance - amt,
        savingsBuckets: p.savingsBuckets.map((b: SavingsBucket) => b.id === bid ? { ...b, amount: b.amount + amt } : b)
      }));
      SoundService.play('CASH');
    },

    withdrawSavings: (amt: number, bid: string) => {
      logTransaction(amt, 'TRANSFER', 'Retiro Ahorros');
      setState(p => ({
        ...p,
        walletBalance: p.walletBalance + amt,
        savingsBuckets: p.savingsBuckets.map((b: SavingsBucket) => b.id === bid ? { ...b, amount: b.amount - amt } : b)
      }));
      SoundService.play('CASH');
    },

    updateBuckets: (buckets: SavingsBucket[]) => setState(p => ({ ...p, savingsBuckets: buckets })),

    addReceivable: (r: Receivable) => setState(p => ({ ...p, receivables: [...p.receivables, r] })),
    removeReceivable: (id: string) => setState(p => ({ ...p, receivables: p.receivables.filter((r: Receivable) => r.id !== id) })),

    collectReceivable: (id: string) => {
      const r = receivables.find(i => i.id === id);
      if (r) {
        handleFinanceInput(r.amount, `Cobro: ${r.debtorName}`, 'INCOME');
        setState(p => ({ ...p, receivables: p.receivables.filter((i: Receivable) => i.id !== id) }));
      }
    },

    clearTransactions: () => setState(p => ({ ...p, transactions: [] })),
    deleteTransaction: (id: string) => setState(p => ({ ...p, transactions: p.transactions.filter((t: Transaction) => t.id !== id) })),

    addFinanceCategory: (label: string, iconKey: string, color: string, type: 'INCOME' | 'EXPENSE') => {
      setState(prev => ({
        ...prev,
        financeCategories: [...prev.financeCategories, { id: Date.now().toString(), label, iconKey, color, type }]
      }));
    },
  };
};
