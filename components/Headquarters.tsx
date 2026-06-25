
import React, { useEffect, useState } from 'react';
import { Flame, Briefcase } from 'lucide-react';
import { ClientSlot } from '../types';
import { ConfettiService } from '../services/confettiService';
import { SoundService } from '../services/soundService';
import { BacklogPanel } from './hq/BacklogPanel';
import { AgencyPanel } from './hq/AgencyPanel';

interface HeadquartersProps {
  backlogScore: number;
  slots: ClientSlot[];
  currentDay: number;
  onAddBacklog: (amount: number) => void;
  onBurnBacklog: () => void;
  onToggleSlot: (id: string, name?: string) => void;
  isCompact?: boolean;
  showClients?: boolean;
  showCognitiveLoad?: boolean;
}

export const Headquarters: React.FC<HeadquartersProps> = ({ 
  backlogScore, slots, currentDay, onAddBacklog, onBurnBacklog, onToggleSlot, 
  isCompact = false, showClients = true, showCognitiveLoad = true 
}) => {
  const [isRainbowMode, setIsRainbowMode] = useState(false);

  if (!showCognitiveLoad && !showClients) {
    return null;
  }

  const isCritical = backlogScore >= 100;
  const isOverloaded = backlogScore > 80;
  const isBacklogClear = backlogScore === 0;

  const activeClients = slots.filter(s => s.isOccupied).length;
  const totalSlots = slots.length;
  const isMaxCapacity = activeClients === totalSlots;

  // Detect 0 Backlog for Rainbow
  useEffect(() => {
    if (backlogScore === 0) {
      setIsRainbowMode(true);
      const timer = setTimeout(() => setIsRainbowMode(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [backlogScore]);

  // Effect for Max Capacity
  useEffect(() => {
    if (isMaxCapacity && showClients) {
       ConfettiService.blast();
       SoundService.play('SUCCESS');
    }
  }, [isMaxCapacity, showClients]);

  const getBacklogColor = () => {
    if (backlogScore < 30) return 'bg-emerald-500';
    if (backlogScore < 70) return 'bg-amber-500';
    return 'bg-red-600 animate-pulse';
  };

  const handleAddBacklog = (amount: number) => {
    SoundService.play('CLICK');
    onAddBacklog(amount);
  };

  const handleBurn = () => {
    SoundService.play('SUCCESS'); 
    onBurnBacklog();
  };

  // --- COMPACT VIEW ---
  if (isCompact) {
     return (
        <div className={`h-full w-full rounded-2xl flex flex-col p-4 bg-white border border-slate-200 shadow-sm relative overflow-hidden ${isMaxCapacity && showClients ? 'legendary-border' : ''}`}>
           <div className="legendary-content h-full flex flex-col justify-center gap-3">
              {showCognitiveLoad && (
                 <div>
                    <div className="flex justify-between items-center mb-1">
                       <div className="flex items-center gap-1.5">
                          <Flame className={`w-4 h-4 ${isCritical ? 'text-red-500 animate-bounce' : 'text-slate-400'}`} />
                          <span className="text-[10px] font-bold uppercase text-slate-500">Lastre</span>
                       </div>
                       <span className={`text-sm font-black font-mono ${backlogScore > 50 ? 'text-red-500' : 'text-slate-800'}`}>{backlogScore}%</span>
                    </div>
                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                       <div className={`h-full ${getBacklogColor()}`} style={{width: `${backlogScore}%`}}></div>
                    </div>
                 </div>
              )}
              {showClients && (
                 <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                       <Briefcase className="w-4 h-4 text-indigo-500" />
                       <span className="text-[10px] font-bold uppercase text-slate-500">Agencia</span>
                    </div>
                    <span className="text-xs font-black font-mono bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">{activeClients}/{totalSlots}</span>
                 </div>
              )}
           </div>
        </div>
     );
  }

  // --- FULL VIEW ---
  return (
    <div className="space-y-4 relative h-full flex flex-col justify-center">
      {showCognitiveLoad && (
        <BacklogPanel 
          backlogScore={backlogScore}
          onAddBacklog={handleAddBacklog}
          onBurnBacklog={handleBurn}
          isCritical={isCritical}
          isOverloaded={isOverloaded}
          isBacklogClear={isBacklogClear}
          getBacklogColor={getBacklogColor}
        />
      )}
      {showClients && (
        <AgencyPanel 
          slots={slots}
          currentDay={currentDay}
          onToggleSlot={onToggleSlot}
          activeClients={activeClients}
          totalSlots={totalSlots}
          isMaxCapacity={isMaxCapacity}
        />
      )}
    </div>
  );
};
