
import React from 'react';
import { Flame, Trophy } from 'lucide-react';

interface BacklogPanelProps {
  backlogScore: number;
  onAddBacklog: (amount: number) => void;
  onBurnBacklog: () => void;
  isCritical: boolean;
  isOverloaded: boolean;
  isBacklogClear: boolean;
  getBacklogColor: () => string;
}

export const BacklogPanel: React.FC<BacklogPanelProps> = ({ 
  backlogScore, onAddBacklog, onBurnBacklog, 
  isCritical, isOverloaded, isBacklogClear, getBacklogColor 
}) => {
  
  const backlogPanelClasses = isBacklogClear
    ? 'legendary-border shadow-[0_0_30px_rgba(250,204,21,0.4)] scale-[1.01]'
    : isCritical 
        ? 'glass-panel border-red-600 bg-red-100 ring-4 ring-red-200 animate-heartbeat shadow-[0_0_20px_rgba(220,38,38,0.5)]' 
        : isOverloaded 
            ? 'glass-panel border-red-300 bg-red-50' 
            : 'glass-panel border border-slate-200';

  return (
    <div className={`p-5 rounded-xl transition-all duration-300 relative overflow-hidden ${backlogPanelClasses}`}>
       <div className="legendary-content">
          <div className="flex justify-between items-center mb-3">
             <h3 className={`text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-2 ${isCritical ? 'text-red-700' : isBacklogClear ? 'text-yellow-600' : 'text-slate-500'}`}>
               {isBacklogClear ? <Trophy className="w-4 h-4 text-yellow-500" /> : <Flame className={`w-4 h-4 ${isCritical ? 'text-red-600 animate-bounce' : isOverloaded ? 'text-red-500' : 'text-slate-400'}`} />}
               {isCritical ? '¡SISTEMA CRÍTICO!' : isBacklogClear ? 'MENTE LIMPIA' : 'Nivel de Lastre'}
             </h3>
             <span className={`text-lg font-black font-mono ${isOverloaded ? 'text-red-600' : isBacklogClear ? 'text-yellow-500' : 'text-slate-700'}`}>{backlogScore}%</span>
          </div>
          
          {!isBacklogClear && (
             <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden mb-4 border border-slate-300 shadow-inner relative">
                <div 
                  className={`h-full ${getBacklogColor()} transition-all duration-300`} 
                  style={{ width: `${Math.min(100, backlogScore)}%` }}
                ></div>
             </div>
          )}
          
          {isBacklogClear && (
             <div className="mb-4 text-center py-2 bg-yellow-50 rounded-lg border border-yellow-200 text-yellow-700 text-xs font-bold">
                ¡Nada pendiente! Disfruta la paz.
             </div>
          )}

          <div className="flex gap-2">
            <div className="flex-1 flex gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
               <button onClick={() => onAddBacklog(5)} className="flex-1 py-2 text-[10px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 rounded border border-slate-200 transition-colors active:scale-95">+S</button>
               <button onClick={() => onAddBacklog(15)} className="flex-1 py-2 text-[10px] font-bold bg-slate-50 hover:bg-amber-50 text-slate-600 rounded border border-slate-200 transition-colors active:scale-95">+M</button>
               <button onClick={() => onAddBacklog(25)} className="flex-1 py-2 text-[10px] font-bold bg-slate-50 hover:bg-red-50 text-red-500 rounded border border-slate-200 transition-colors active:scale-95">+L</button>
            </div>
            <button onClick={onBurnBacklog} className="flex-1 bg-slate-800 hover:bg-black text-white rounded-lg font-mono font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95">
              <Flame className="w-4 h-4" /> QUEMAR
            </button>
          </div>
       </div>
    </div>
  );
};
