import React from 'react';
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';

interface FinanceSummaryWidgetProps {
  walletBalance: number;
  totalSavings: number;
  totalActiveDebt: number;
  dailyIncome: number;
  dailyExpense: number;
  isCompact?: boolean;
}

const fmt = (n: number) =>
  n >= 1000 ? `RD$${(n / 1000).toFixed(1)}k` : `RD$${n.toLocaleString('es-DO')}`;

export const FinanceSummaryWidget: React.FC<FinanceSummaryWidgetProps> = ({
  walletBalance, totalSavings, totalActiveDebt, dailyIncome, dailyExpense, isCompact
}) => {
  const netToday = dailyIncome - dailyExpense;
  const isPositive = netToday >= 0;

  // --- COMPACT (mini widget) ---
  if (isCompact) {
    return (
      <div className={`h-full w-full rounded-2xl flex flex-col p-4 bg-white border shadow-sm relative overflow-hidden transition-all ${isPositive && dailyIncome > 0 ? 'border-emerald-300 shadow-emerald-100' : 'border-slate-200'}`}>
        {isPositive && dailyIncome > 0 && <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-60" />}
        <div className="relative z-10 h-full flex items-center gap-3">
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
              <path
                className={isPositive ? 'text-emerald-500' : 'text-red-400'}
                strokeDasharray="100, 100"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none" stroke="currentColor" strokeWidth="4"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Finanzas</span>
            <div className="text-sm font-black text-slate-800 leading-tight truncate">{fmt(walletBalance)}</div>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded w-fit mt-0.5 ${isPositive ? 'text-emerald-600 bg-emerald-100' : 'text-red-600 bg-red-50'}`}>
              {isPositive ? '+' : ''}{fmt(netToday)} hoy
            </span>
          </div>
        </div>
      </div>
    );
  }

  // --- FULL VIEW ---
  return (
    <div className="p-5 rounded-xl relative overflow-hidden flex flex-col h-full transition-all duration-200 glass-panel border-slate-300 bg-slate-50/50">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${isPositive && dailyIncome > 0 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
          <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Finanzas</span>
        </div>
        <span className={`text-xs font-black px-2 py-0.5 rounded-full ${isPositive ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100'}`}>
          {isPositive ? '+' : ''}{fmt(netToday)} hoy
        </span>
      </div>

      {/* Wallet balance */}
      <div className="bg-white rounded-xl p-3 mb-3 border border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Billetera</p>
          <p className="text-2xl font-black text-slate-800 leading-tight">{fmt(walletBalance)}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-emerald-600" />
        </div>
      </div>

      {/* Income / Expense */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
          <div className="flex items-center gap-1 mb-1">
            <TrendingUp className="w-3 h-3 text-emerald-600" />
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Ingresos</span>
          </div>
          <p className="text-sm font-black text-emerald-800">{fmt(dailyIncome)}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-3">
          <div className="flex items-center gap-1 mb-1">
            <TrendingDown className="w-3 h-3 text-red-500" />
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-wide">Gastos</span>
          </div>
          <p className="text-sm font-black text-red-700">{fmt(dailyExpense)}</p>
        </div>
      </div>

      {/* Savings & Debt */}
      <div className="flex gap-2 mt-auto">
        <div className="flex-1 flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-xl p-2.5">
          <PiggyBank className="w-4 h-4 text-violet-500 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-black text-violet-700 truncate">{fmt(totalSavings)}</p>
            <p className="text-[10px] text-slate-400">ahorros</p>
          </div>
        </div>
        {totalActiveDebt > 0 && (
          <div className="flex-1 flex items-center gap-2 bg-rose-50 border border-rose-100 rounded-xl p-2.5">
            <div className="w-4 h-4 flex-shrink-0 text-rose-500 font-black text-sm flex items-center justify-center">↓</div>
            <div className="min-w-0">
              <p className="text-xs font-black text-rose-700 truncate">{fmt(totalActiveDebt)}</p>
              <p className="text-[10px] text-slate-400">deuda</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
