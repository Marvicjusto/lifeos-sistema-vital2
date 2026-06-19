
import React, { useState } from 'react';
import { AntiHabit } from '../../types';
import { Skull, AlertTriangle, Trash2 } from 'lucide-react';

interface EntropyListProps {
  antiHabits: AntiHabit[];
  onCommitAntiHabit: (id: string) => void;
  onUpdateAntiHabit: (id: string, label: string, penalty: number) => void;
  onAddAntiHabit: (label: string, penalty: number) => void;
  onDeleteAntiHabit: (id: string) => void;
  isConfigMode: boolean;
  setShakingId: (id: string | null) => void;
  setIsDamageMode: (val: boolean) => void;
  shakingId: string | null;
}

export const EntropyList: React.FC<EntropyListProps> = ({ antiHabits, onCommitAntiHabit, onUpdateAntiHabit, onAddAntiHabit, onDeleteAntiHabit, isConfigMode, setShakingId, setIsDamageMode, shakingId }) => {
  const [isAddingAnti, setIsAddingAnti] = useState(false);
  const [newAntiLabel, setNewAntiLabel] = useState('');
  const [newAntiPenalty, setNewAntiPenalty] = useState(5);

  const handleAddAnti = () => {
    if (newAntiLabel) {
      onAddAntiHabit(newAntiLabel, newAntiPenalty);
      setNewAntiLabel('');
      setNewAntiPenalty(5);
      setIsAddingAnti(false);
    }
  };

  const handleAntiClick = (id: string) => {
    setShakingId(id);
    setIsDamageMode(true);
    setTimeout(() => {
       setShakingId(null);
       setIsDamageMode(false);
    }, 600); 
    onCommitAntiHabit(id);
  };

  return (
    <div className="space-y-3 overflow-y-auto pr-1 custom-scrollbar flex-1">
      <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-center mb-2">
          <div className="flex justify-center mb-1"><Skull className="w-5 h-5 text-red-500" /></div>
          <p className="text-[10px] text-red-700 font-bold leading-tight">Daño Crítico a la Identidad. Un fallo permitido por día.</p>
      </div>
      {antiHabits.map(ah => {
        const isShaking = shakingId === ah.id;
        const today = new Date().setHours(0,0,0,0);
        const lastCommit = ah.lastCommitted ? new Date(ah.lastCommitted).setHours(0,0,0,0) : 0;
        const isDisabled = lastCommit === today;

        return (
          <div key={ah.id} className={`group relative bg-white border rounded-xl p-3 shadow-sm transition-all duration-100 ${isShaking ? 'animate-shake border-red-600 bg-red-50 ring-2 ring-red-400' : 'border-red-200 hover:border-red-400'} ${isDisabled ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isShaking ? 'text-white bg-red-500' : 'bg-red-50 text-red-500'}`}><AlertTriangle className="w-4 h-4" /></div>
                    <div><h4 className="font-bold text-xs text-slate-700">{ah.label}</h4><span className="text-[10px] text-red-500 font-bold">-{ah.penalty} Identidad</span></div>
                </div>
                <div className="flex items-center gap-3">
                    {ah.count > 0 && (<span className="text-xs font-black text-slate-300">x{ah.count}</span>)}
                    {isConfigMode ? (
                      <button onClick={() => onDeleteAntiHabit(ah.id)} className="p-2 bg-red-100 text-red-500 rounded-lg hover:bg-red-200"><Trash2 className="w-4 h-4" /></button>
                    ) : (
                      <button onClick={() => !isDisabled && handleAntiClick(ah.id)} disabled={isDisabled} className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg shadow-md transition-all ${isDisabled ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600 active:scale-95 text-white hover:scale-105'}`}>{isDisabled ? 'AGOTADO' : 'FALLÉ'}</button>
                    )}
                </div>
              </div>
          </div>
        );
      })}
      {isConfigMode && (
        <div className="pt-2">
          {isAddingAnti ? (
            <div className="bg-slate-100 p-3 rounded-xl space-y-2 animate-fade-in">
                <input placeholder="Nombre del mal hábito..." className="w-full text-xs p-2 rounded border border-slate-300" value={newAntiLabel} onChange={e => setNewAntiLabel(e.target.value)} />
                <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-slate-500">Penalización:</span><input type="number" className="w-16 text-xs p-2 rounded border border-slate-300" value={newAntiPenalty} onChange={e => setNewAntiPenalty(parseInt(e.target.value))} /></div>
                <div className="flex gap-2"><button onClick={handleAddAnti} className="flex-1 bg-slate-800 text-white py-1.5 rounded text-[10px] font-bold">GUARDAR</button><button onClick={() => setIsAddingAnti(false)} className="px-3 bg-slate-200 rounded text-[10px] font-bold">X</button></div>
            </div>
          ) : (<button onClick={() => setIsAddingAnti(true)} className="w-full py-3 border-2 border-dashed border-red-200 text-red-300 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-red-500 transition-colors">+ AGREGAR KRYPTONITA</button>)}
        </div>
      )}
    </div>
  );
};
