
import React, { useState, useEffect } from 'react';
import { ConquestLevel, Debt, DailyHabit } from '../types';
import { X, Crown, Lock, Menu } from 'lucide-react';
import { SoundService } from '../services/soundService';
import { ConfettiService } from '../services/confettiService';

// SUB-COMPONENTS
import { GoalSidebar } from './goals/GoalSidebar';
import { GoalHeader } from './goals/GoalHeader';
import { GoalRoadmap } from './goals/GoalRoadmap';
import { GoalTasks } from './goals/GoalTasks';
import { GoalFunds } from './goals/GoalFunds';
import { GoalHabit } from './goals/GoalHabit';

interface GoalTacticalViewProps {
  level: ConquestLevel;
  allLevels?: ConquestLevel[]; 
  isOpen: boolean;
  onClose: () => void;
  onSelectLevel?: (level: ConquestLevel, locks: any[]) => void; 
  onUpdateLevel: (updatedLevel: ConquestLevel) => void;
  onCompleteLevel?: (levelId: string) => void;
  walletBalance: number;
  onAllocateFunds: (levelId: string, amount: number) => void;
  onEarnPoints?: (amount: number) => void;
  locks?: { label: string, current: number, target: number, isMet: boolean }[];
  linkedDebts?: Debt[];
  allDebts?: Debt[];
  habits?: DailyHabit[];
}

export const GoalTacticalView: React.FC<GoalTacticalViewProps> = ({ level, allLevels = [], isOpen, onClose, onSelectLevel, onUpdateLevel, onCompleteLevel, walletBalance, onAllocateFunds, onEarnPoints, locks = [], linkedDebts = [], allDebts = [], habits = [] }) => {
  if (!isOpen) return null;

  const isDebtMission = level.type === 'DEBT';
  const isHabitMission = level.type === 'HABIT';
  
  const [activeTab, setActiveTab] = useState<'ROADMAP' | 'TASKS' | 'FUNDS' | 'HABIT'>('ROADMAP');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [viewingMilestoneId, setViewingMilestoneId] = useState<string | null>(null);

  useEffect(() => {
     if (isDebtMission) {
        setActiveTab('FUNDS');
     } else if (isHabitMission) {
        setActiveTab('HABIT');
     } else {
        if(activeTab === 'HABIT' || activeTab === 'FUNDS') setActiveTab('ROADMAP');
     }
  }, [level.id, isDebtMission, isHabitMission]);

  useEffect(() => {
    setViewingMilestoneId(null);
  }, [level.id]);

  // --- LOCKING LOGIC ---
  const parentMission = level.prerequisiteId ? allLevels.find(l => l.id === level.prerequisiteId) : null;
  const isPrereqLocked = parentMission ? !parentMission.isCompleted : false;

  const allLocks = [...(locks || [])];
  if (isPrereqLocked && parentMission) {
     allLocks.push({ label: `REQ: ${parentMission.title}`, current: 0, target: 1, isMet: false });
  }

  const isGlobalLocked = allLocks.some(l => !l.isMet);

  const allMilestonesDone = !isDebtMission && !isHabitMission && level.milestones.length > 0 && level.milestones.every(m => m.completed);
  const moneyDone = isDebtMission
    ? (linkedDebts.length > 0 && linkedDebts.every(d => d.isPaid)) ||
      (linkedDebts.length === 0 && level.targetAmount > 0 && level.currentAmount >= level.targetAmount)
    : level.targetAmount <= 0 || level.currentAmount >= level.targetAmount;
  const habitDone = isHabitMission && level.targetAmount > 0 && level.currentAmount >= level.targetAmount;

  const isReadyForVictory = 
      (isDebtMission && moneyDone && !level.isCompleted) ||
      (isHabitMission && habitDone && !level.isCompleted) ||
      (!isDebtMission && !isHabitMission && allMilestonesDone && moneyDone && !level.isCompleted && !isGlobalLocked);

  const naturalActiveIndex = level.milestones.findIndex(m => !m.completed);
  const naturalActiveMilestone = naturalActiveIndex !== -1 ? level.milestones[naturalActiveIndex] : level.milestones[level.milestones.length - 1];
  const activeMilestone = viewingMilestoneId ? level.milestones.find(m => m.id === viewingMilestoneId) || naturalActiveMilestone : naturalActiveMilestone;

  // --- HANDLERS ---
  const handleTabChange = (tab: 'ROADMAP' | 'TASKS' | 'FUNDS') => {
    if (isDebtMission || isHabitMission) return; 
    SoundService.play('HOVER');
    setActiveTab(tab);
  };

  const handleVictory = () => {
    SoundService.play('VICTORY');
    ConfettiService.blast();
    if (onCompleteLevel) onCompleteLevel(level.id);
  };

  // --- THEME ---
  const theme = isGlobalLocked 
      ? { bg: 'bg-black', border: 'border-slate-800', accent: 'text-slate-600', banner: 'bg-black border-b border-red-900/30' }
      : { bg: 'bg-[#0f172a]', border: 'border-slate-700', accent: 'text-sys-accent', banner: 'bg-slate-900/90 border-b border-slate-800/50 backdrop-blur-md' };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-md animate-fade-in w-screen h-screen m-0 p-0" onClick={onClose}>
      <div className="w-full h-full max-w-[1600px] bg-[#0f172a] shadow-2xl flex overflow-hidden relative" onClick={(e) => e.stopPropagation()}>
        
        {/* SIDE MENU */}
        <GoalSidebar level={level} allLevels={allLevels} isGlobalLocked={isGlobalLocked} onSelectLevel={(l) => { if(onSelectLevel) onSelectLevel(l, []); }} onClose={onClose} isMobile={false} />
        {isMobileMenuOpen && <GoalSidebar level={level} allLevels={allLevels} isGlobalLocked={isGlobalLocked} onSelectLevel={(l) => { if(onSelectLevel) onSelectLevel(l, []); }} onClose={onClose} isMobile={true} setIsMobileMenuOpen={setIsMobileMenuOpen} />}

        {/* MAIN CONTENT AREA */}
        <div className={`flex-1 flex flex-col h-full relative overflow-hidden transition-all duration-1000 ${theme.bg}`}>
           
           {/* Mobile Header */}
           <div className="md:hidden p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center shrink-0">
              <button onClick={() => setIsMobileMenuOpen(true)} className="text-slate-400 hover:text-white p-2 bg-slate-800 rounded-lg"><Menu className="w-5 h-5"/></button>
              <span className="text-xs font-black text-white flex items-center gap-2">{isGlobalLocked && <Lock className="w-3 h-3 text-red-500"/>} RED TÁCTICA</span>
              <button onClick={onClose} className="bg-slate-800 p-2 rounded-lg text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
           </div>

           {/* Background Grid */}
           <div className="absolute inset-0 opacity-10 pointer-events-none z-0" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

           {/* Header */}
           <GoalHeader level={level} isGlobalLocked={isGlobalLocked} isDebtMission={isDebtMission} isHabitMission={isHabitMission} theme={theme} />

           {/* LOCKS INFO BANNER */}
           {isGlobalLocked && (
              <div className="bg-black/80 border-y-4 border-red-900 px-8 py-6 shrink-0 relative z-20 backdrop-blur-md flex flex-col justify-center items-center text-center shadow-2xl">
                 <div className="bg-red-900/20 p-3 rounded-full mb-3 animate-pulse border border-red-900"><Lock className="w-8 h-8 text-red-500" /></div>
                 <h4 className="text-lg font-black text-red-500 uppercase tracking-widest mb-2">PROTOCOLO DE SEGURIDAD ACTIVO</h4>
                 <p className="text-slate-400 text-xs mb-4">La ejecución está bloqueada. Completa los requisitos.</p>
                 <div className="flex flex-wrap gap-2 justify-center">
                    {allLocks.map((lock, i) => (
                       <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded border text-[10px] font-mono font-bold ${lock.isMet ? 'bg-emerald-950/30 border-emerald-900 text-emerald-600 line-through opacity-50' : 'bg-red-950/50 border-red-800 text-red-300 shadow-md'}`}>
                          <span className="uppercase">{lock.label}</span>
                          <span className={`px-1.5 rounded ${lock.isMet ? 'text-emerald-500' : 'text-red-400'}`}>{lock.current}/{lock.target}</span>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {/* Tabs */}
           {!isDebtMission && !isHabitMission && (
              <div className={`flex border-b border-slate-800 bg-[#0f172a] shrink-0 overflow-x-auto`}>
                 <button onClick={() => handleTabChange('ROADMAP')} className={`flex-1 py-4 text-xs font-black tracking-[0.2em] uppercase transition-all relative overflow-hidden group min-w-[100px] ${activeTab === 'ROADMAP' ? theme.accent : 'text-slate-500 hover:text-slate-300'}`}>Fases {activeTab === 'ROADMAP' && <div className={`absolute bottom-0 left-0 w-full h-0.5 shadow-[0_-2px_10px_rgba(14,165,233,0.5)] ${isGlobalLocked ? 'bg-slate-500' : 'bg-sys-accent'}`}></div>}</button>
                 <button onClick={() => handleTabChange('TASKS')} className={`flex-1 py-4 text-xs font-black tracking-[0.2em] uppercase transition-all relative overflow-hidden group min-w-[100px] ${activeTab === 'TASKS' ? theme.accent : 'text-slate-500 hover:text-slate-300'}`}>Misiones {activeTab === 'TASKS' && <div className={`absolute bottom-0 left-0 w-full h-0.5 shadow-[0_-2px_10px_rgba(14,165,233,0.5)] ${isGlobalLocked ? 'bg-slate-500' : 'bg-sys-accent'}`}></div>}</button>
                 <button onClick={() => handleTabChange('FUNDS')} className={`flex-1 py-4 text-xs font-black tracking-[0.2em] uppercase transition-all relative overflow-hidden group min-w-[100px] ${activeTab === 'FUNDS' ? (isGlobalLocked ? 'text-slate-600' : 'text-emerald-500') : 'text-slate-500 hover:text-slate-300'}`}>{isGlobalLocked && <Lock className="w-3 h-3 inline-block mr-1 mb-0.5" />} Finanzas {activeTab === 'FUNDS' && <div className={`absolute bottom-0 left-0 w-full h-0.5 ${isGlobalLocked ? 'bg-slate-600' : 'bg-emerald-500 shadow-[0_-2px_10px_rgba(16,185,129,0.5)]'}`}></div>}</button>
              </div>
           )}

           {/* SCROLLABLE CONTENT AREA */}
           <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-900/50 custom-scrollbar relative">
             
             {/* Victory Overlay */}
             {isReadyForVictory && (
                <div className="absolute bottom-0 left-0 right-0 p-8 z-50 bg-gradient-to-t from-black via-black/90 to-transparent flex flex-col items-center animate-fade-in pointer-events-auto">
                   <button onClick={handleVictory} className="w-full max-w-md bg-gradient-to-r from-yellow-600 to-yellow-400 hover:from-yellow-500 hover:to-yellow-300 text-black font-black text-lg py-6 rounded-xl shadow-[0_0_40px_rgba(234,179,8,0.4)] hover:shadow-[0_0_60px_rgba(234,179,8,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 border-2 border-yellow-200 animate-pulse"><Crown className="w-8 h-8" /> EJECUTAR PROTOCOLO DE VICTORIA</button>
                   <p className="text-yellow-500/70 font-mono text-xs mt-3 uppercase tracking-widest">Todos los objetivos cumplidos. Autorización concedida.</p>
                </div>
             )}

             {activeTab === 'HABIT' && isHabitMission && <GoalHabit level={level} habits={habits} isGlobalLocked={isGlobalLocked} />}
             {activeTab === 'FUNDS' && <GoalFunds level={level} isDebtMission={isDebtMission} linkedDebts={linkedDebts} allDebts={allDebts} walletBalance={walletBalance} onUpdateLevel={onUpdateLevel} onAllocateFunds={onAllocateFunds} isGlobalLocked={isGlobalLocked} />}
             {activeTab === 'ROADMAP' && !isDebtMission && !isHabitMission && <GoalRoadmap level={level} isGlobalLocked={isGlobalLocked} onUpdateLevel={onUpdateLevel} onEarnPoints={onEarnPoints} onSelectMilestone={(mId) => { setViewingMilestoneId(mId); setActiveTab('TASKS'); SoundService.play('CLICK'); }} />}
             {activeTab === 'TASKS' && !isDebtMission && !isHabitMission && <GoalTasks level={level} activeMilestone={activeMilestone} isGlobalLocked={isGlobalLocked} onUpdateLevel={onUpdateLevel} onEarnPoints={onEarnPoints} />}

           </div>
        </div>
      </div>
    </div>
  );
};
