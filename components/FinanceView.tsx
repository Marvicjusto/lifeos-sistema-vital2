
import React, { useState } from 'react';
import { Eye, AlertOctagon, FileBarChart, LayoutDashboard, Zap, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { LifeGameHook } from '../hooks/useLifeGame';

import { FinanceCards } from './finance/FinanceCards';
import { FixedCostsSection } from './finance/FixedCostsSection';
import { DebtTacticalCenter } from './finance/DebtTacticalCenter';
import { TransactionHistory } from './finance/TransactionHistory';

import { OracleModal } from './finance/modals/OracleModal';
import { AddCostModal } from './finance/modals/AddCostModal';
import { ReportsModal } from './finance/modals/ReportsModal';

interface FinanceViewProps {
  game: LifeGameHook;
  onViewChange: (view: any) => void;
}

export const FinanceView: React.FC<FinanceViewProps> = ({ game, onViewChange }) => {
  const { state, updateFixedCosts } = game;
  const [showOracle, setShowOracle] = useState(false);
  const [showAddCost, setShowAddCost] = useState(false);
  const [showReports, setShowReports] = useState(false);

  // Calcular Free Cash para el oráculo
  const unpaidFixed = state.fixedCosts.filter(fc => !fc.isPaid).reduce((acc, fc) => acc + fc.amount, 0);
  const realFreeCash = state.walletBalance - unpaidFixed;

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in pb-20 relative">
      
      {/* SKILL BAR (Floating Bottom Action Center) */}
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed bottom-8 left-0 w-full flex justify-center z-[800] pointer-events-none"
      >
         <div className="pointer-events-auto flex items-center gap-3 bg-slate-100/90 backdrop-blur-xl p-2 rounded-[2.5rem] border border-white/60 shadow-[0_15px_40px_rgba(0,0,0,0.15)]">
            <button 
              onClick={() => setShowOracle(true)} 
              className="w-14 h-14 flex items-center justify-center rounded-[1.8rem] bg-slate-200/60 text-purple-600 hover:bg-white hover:shadow-lg transition-all group"
            >
               <Eye className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
            <button 
              onClick={() => setShowAddCost(true)} 
              className="w-14 h-14 flex items-center justify-center rounded-[1.8rem] bg-slate-200/60 text-amber-600 hover:bg-white hover:shadow-lg transition-all group"
            >
               <AlertOctagon className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
            <div className="w-px h-8 bg-slate-300/50 mx-1"></div>
            <button 
              onClick={() => setShowReports(true)} 
              className="w-14 h-14 flex items-center justify-center rounded-[1.8rem] bg-slate-200/60 text-slate-600 hover:bg-slate-800 hover:text-white transition-all group"
            >
               <FileBarChart className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
         </div>
      </motion.div>

      {/* 1. SECCIONES MODULARES */}
      <FinanceCards game={game} />
      
      <FixedCostsSection game={game} />
      
      <DebtTacticalCenter game={game} />
      
      <TransactionHistory game={game} />

      {/* 2. MODALES GLOBALES */}
      <OracleModal isOpen={showOracle} onClose={() => setShowOracle(false)} freeCash={realFreeCash} game={game} />
      
      <AddCostModal isOpen={showAddCost} onClose={() => setShowAddCost(false)} onAdd={updateFixedCosts} currentCosts={state.fixedCosts} />
      
      <ReportsModal isOpen={showReports} onClose={() => setShowReports(false)} transactions={state.transactions} />

    </div>
  );
};
