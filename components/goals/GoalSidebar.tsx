
import React from 'react';
import { X, Lock, LayoutGrid, Skull, Zap } from 'lucide-react';
import { ConquestLevel } from '../../types';

interface GoalSidebarProps {
  level: ConquestLevel;
  allLevels: ConquestLevel[];
  isGlobalLocked: boolean;
  onSelectLevel: (lvl: ConquestLevel) => void;
  onClose: () => void;
  isMobile: boolean;
  setIsMobileMenuOpen?: (v: boolean) => void;
}

export const GoalSidebar: React.FC<GoalSidebarProps> = ({ level, allLevels, isGlobalLocked, onSelectLevel, onClose, isMobile, setIsMobileMenuOpen }) => {
  
  const customs = allLevels.filter(l => l.type === 'CUSTOM');
  const debts = allLevels.filter(l => l.type === 'DEBT');
  const habits = allLevels.filter(l => l.type === 'HABIT');

  const renderGroup = (title: string, items: ConquestLevel[], icon: React.ReactNode) => {
    if(items.length === 0) return null;
    return (
       <div className="mb-6">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2 pl-2">
             {icon} {title}
          </h4>
          <div className="space-y-1">
             {items.map(l => {
                const menuParent = l.prerequisiteId ? allLevels.find(p => p.id === l.prerequisiteId) : null;
                const isMenuLocked = (menuParent && !menuParent.isCompleted) || (l.reqLoginStreak || l.reqIdentityScore || l.reqFinanceDays || l.reqTotalMissions || (l.requiredDebtIds && l.requiredDebtIds.length > 0));
                
                return (
                  <button 
                     key={l.id} 
                     onClick={(e) => { e.stopPropagation(); onSelectLevel(l); if(setIsMobileMenuOpen) setIsMobileMenuOpen(false); }}
                     className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-all border border-transparent flex items-center justify-between
                        ${l.id === level.id 
                           ? 'bg-slate-800 text-white border-slate-700 shadow-md' 
                           : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}
                     `}
                  >
                     <div className="flex items-center gap-2 overflow-hidden">
                        <span className="text-base shrink-0">{l.imageIcon || '🎯'}</span>
                        <span className="truncate">{l.title}</span>
                     </div>
                     {(isMenuLocked || (l.id === level.id && isGlobalLocked)) && l.id !== level.id && <Lock className="w-3 h-3 text-slate-600" />}
                     {l.id === level.id && isGlobalLocked && <Lock className="w-3 h-3 text-red-500" />}
                  </button>
                );
             })}
          </div>
       </div>
    );
  };

  return (
    <div className={`bg-[#0b1120] border-r border-slate-800 flex flex-col h-full shrink-0 transition-transform ${isMobile ? 'fixed inset-0 z-50 w-full' : 'w-64 hidden md:block'}`}>
       <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
             {isGlobalLocked && <Lock className="w-3 h-3 text-red-500" />}
             <span className={`w-3 h-3 rounded-full animate-pulse ${isGlobalLocked ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
             <span className="text-xs font-mono font-black text-white uppercase tracking-widest">RED TÁCTICA</span>
          </div>
          {isMobile && setIsMobileMenuOpen && <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white"><X className="w-6 h-6"/></button>}
       </div>
       <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {renderGroup("Operaciones", customs, <LayoutGrid className="w-3 h-3" />)}
          {renderGroup("Protocolo Deuda", debts, <Skull className="w-3 h-3" />)}
          {renderGroup("Maestría", habits, <Zap className="w-3 h-3" />)}
       </div>
       <div className="p-4 border-t border-slate-800">
          <button onClick={onClose} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
             <X className="w-4 h-4" /> Salir del Sistema
          </button>
       </div>
    </div>
  );
};
