
import React from 'react';
import { LayoutDashboard, ListTodo, Wallet, Settings as SettingsIcon, Plus } from 'lucide-react';
import { ViewType } from '../types';

interface BottomNavProps {
  currentView: ViewType;
  onChangeView: (view: ViewType) => void;
  onOpenFinance: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onChangeView, onOpenFinance }) => {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-fade-in w-full max-w-lg px-4 flex items-center justify-center gap-3">
      <div className="flex-1 flex justify-between items-center p-2 bg-white/90 backdrop-blur-xl border border-slate-200/60 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
        <button onClick={() => onChangeView('DASHBOARD')} className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 px-3 py-2 rounded-xl transition-all group flex-1 ${currentView === 'DASHBOARD' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
          <LayoutDashboard className={`w-6 h-6 md:w-5 md:h-5 transition-transform ${currentView === 'DASHBOARD' ? 'scale-110' : 'group-hover:scale-110'}`} />
          <span className="text-[9px] md:text-[10px] font-bold">Tablero</span>
        </button>
        <div className="w-px h-6 bg-slate-200 mx-1"></div>
        <button onClick={() => onChangeView('TACTICS')} className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 px-3 py-2 rounded-xl transition-all group flex-1 ${currentView === 'TACTICS' ? 'bg-amber-50 text-amber-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
          <ListTodo className={`w-6 h-6 md:w-5 md:h-5 transition-transform ${currentView === 'TACTICS' ? 'scale-110' : 'group-hover:scale-110'}`} />
          <span className="text-[9px] md:text-[10px] font-bold">Tácticas</span>
        </button>
        <div className="w-px h-6 bg-slate-200 mx-1"></div>
        <button onClick={() => onChangeView('FINANCE')} className={`flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 px-3 py-2 rounded-xl transition-all group flex-1 ${currentView === 'FINANCE' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
          <Wallet className={`w-6 h-6 md:w-5 md:h-5 transition-transform ${currentView === 'FINANCE' ? 'scale-110' : 'group-hover:scale-110'}`} />
          <span className="text-[9px] md:text-[10px] font-bold">Búnker</span>
        </button>
        <div className="w-px h-6 bg-slate-200 mx-1"></div>
        <button onClick={() => onChangeView('SETTINGS')} className={`flex-1 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 px-3 py-2 rounded-xl transition-all group flex-1 ${currentView === 'SETTINGS' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
          <SettingsIcon className={`w-6 h-6 md:w-5 md:h-5 transition-transform ${currentView === 'SETTINGS' ? 'scale-110' : 'group-hover:scale-110'}`} />
          <span className="text-[9px] md:text-[10px] font-bold">Ajustes</span>
        </button>
      </div>
      <button onClick={onOpenFinance} className="w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl shadow-lg border border-emerald-400 flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0">
        <Plus className="w-7 h-7" />
      </button>
    </div>
  );
};
