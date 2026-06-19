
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
     return (
        <div className="h-full w-full bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:border-indigo-300 transition-colors cursor-pointer group relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Map className="w-16 h-16 text-indigo-500" /></div>
           <div className="relative z-10">
              <div className="flex items-center gap-2 mb-1">
                 <Map className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">Misiones</span>
              </div>
              <div className="text-2xl font-black text-slate-800">{levels.filter(l => !l.isCompleted).length}</div>
              <div className="text-[10px] font-bold text-slate-400">Objetivos Activos</div>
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
