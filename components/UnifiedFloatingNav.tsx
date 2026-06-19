
import React, { useState } from 'react';
import { 
  LayoutGrid, Wallet, Settings, 
  Plus, X, Menu, LogOut, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ViewType } from '../types';
import { SoundService } from '../services/soundService';

interface UnifiedFloatingNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  onOpenFinance: () => void;
  onOpenDaySummary: () => void;
}

export const UnifiedFloatingNav: React.FC<UnifiedFloatingNavProps> = ({
  currentView,
  onViewChange,
  onOpenFinance,
  onOpenDaySummary,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    SoundService.play('CLICK');
    setIsOpen(!isOpen);
  };

  const handleAction = (fn: () => void) => {
    fn();
    setIsOpen(false);
  };

  const mainViews = [
    { id: 'DASHBOARD', icon: LayoutGrid, label: 'Dashboard', color: 'bg-slate-800' },
    { id: 'TACTICS', icon: Zap, label: 'Tácticas', color: 'bg-indigo-600' },
    { id: 'FINANCE', icon: Wallet, label: 'Finanzas', color: 'bg-emerald-600' },
    { id: 'SETTINGS', icon: Settings, label: 'Ajustes', color: 'bg-slate-500' },
  ];

  const physicalBtnBase = "w-16 h-16 rounded-[24px] shadow-xl flex items-center justify-center transition-all border-b-4 active:border-b-0 active:translate-y-1";

  return (
    <div className="fixed bottom-8 right-8 z-[1000] flex items-end gap-6">
      
      {/* EXPANDABLE MENU (Now appearing to the side) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: 30 }}
            className="bg-white/90 backdrop-blur-xl rounded-[32px] shadow-2xl border border-white p-6 w-[280px] flex flex-col gap-6"
          >
            {/* ACTION HEADER */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Centro de Mando</span>
               <button 
                  onClick={() => handleAction(onOpenDaySummary)}
                  className="bg-red-50 text-red-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase flex items-center gap-1.5 hover:bg-red-100 transition-all border border-red-100"
               >
                  <LogOut className="w-3 h-3" /> Cerrar Día
               </button>
            </div>

            {/* MAIN VIEWS */}
            <div className="grid grid-cols-2 gap-2">
               {mainViews.map(view => (
                 <button
                   key={view.id}
                   onClick={() => handleAction(() => onViewChange(view.id as ViewType))}
                   className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all ${currentView === view.id ? `${view.color} text-white shadow-lg scale-105` : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                 >
                   <view.icon className="w-5 h-5" />
                   <span className="text-[9px] font-black uppercase tracking-widest">{view.label}</span>
                 </button>
               ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3">
         {/* QUICK ADD BUTTON */}
         <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenFinance}
            className={`${physicalBtnBase} bg-emerald-500 text-white border-emerald-700 hover:bg-emerald-600 shadow-emerald-500/20`}
         >
            <Plus className="w-8 h-8" />
         </motion.button>

         {/* MAIN TOGGLE BUTTON */}
         <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleMenu}
            className={`${physicalBtnBase} ${isOpen ? 'bg-white text-slate-900 border-slate-300' : 'bg-slate-900 text-white border-black'}`}
         >
            {isOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
         </motion.button>
      </div>
    </div>

  );
};

