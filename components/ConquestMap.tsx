
import React, { useState } from 'react';
import { ConquestLevel, DailyHabit, Debt } from '../types';
import { Map } from 'lucide-react';
import { ConquestDashboard } from './conquest/ConquestDashboard';
import { ConquestList } from './conquest/ConquestList';

interface ConquestMapProps {
  levels: ConquestLevel[];
  onSelectLevel: (level: ConquestLevel, locks: any[]) => void;
  onAddLevel: (title: string, startDate: number, deadline: number, targetAmount: number, prerequisiteId?: string, requirements?: any) => void;
  onUpdateLevelMeta: (id: string, updates: Partial<ConquestLevel>) => void;
  onDeleteLevel: (id: string) => void;
  isCompact?: boolean;
  playerStreak: number;
  playerIdentity: number;
  financeDays: number;
  completedMissionsCount: number;
  habits: DailyHabit[];
  currentSavings: number;
  currentDebt: number;
  debts: Debt[];
}

export const ConquestMap: React.FC<ConquestMapProps> = ({ 
  levels, 
  onSelectLevel, 
  isCompact = false,
  habits
}) => {
  const [viewMode, setViewMode] = useState<'DASHBOARD' | 'LIST'>('DASHBOARD');
  const [filterType, setFilterType] = useState<'CUSTOM' | 'DEBT' | 'HABIT' | null>(null);

  const handleCardClick = (type: 'CUSTOM' | 'DEBT' | 'HABIT') => {
      setFilterType(type);
      setViewMode('LIST');
  };

  // --- COMPACT WIDGET VIEW ---
  if (isCompact) {
     const activeMissions = levels.filter(l => !l.isCompleted && !l.isLocked).length;
     const completedMissions = levels.filter(l => l.isCompleted).length;
     const totalMissions = levels.length;
     const completedPct = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;
     return (
        <div className="h-full w-full bg-white border border-slate-200 rounded-2xl p-4 flex flex-col shadow-sm transition-all group relative overflow-hidden">
           <div className="relative z-10 h-full flex items-center gap-3">
              <div className="relative w-14 h-14 shrink-0">
                 <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                    <path className="text-indigo-500" strokeDasharray={`${completedPct}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                 </svg>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <Map className="w-4 h-4 text-indigo-500" />
                 </div>
              </div>
              <div className="flex flex-col justify-center min-w-0">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Misiones</span>
                 <div className="text-sm font-black text-slate-800 leading-tight">{activeMissions} activas</div>
                 <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded w-fit mt-0.5">
                    {completedMissions}/{totalMissions} completadas
                 </span>
              </div>
           </div>
        </div>
     );
  }

  // --- LIST VIEW ---
  if (viewMode === 'LIST') {
      const filteredLevels = levels.filter(l => l.type === filterType);
      return (
        <ConquestList 
          filteredLevels={filteredLevels} 
          filterType={filterType} 
          onSelectLevel={onSelectLevel} 
          onBack={() => setViewMode('DASHBOARD')}
        />
      );
  }

  // --- DASHBOARD VIEW ---
  return (
    <ConquestDashboard 
      levels={levels} 
      habits={habits} 
      handleCardClick={handleCardClick} 
    />
  );
};
