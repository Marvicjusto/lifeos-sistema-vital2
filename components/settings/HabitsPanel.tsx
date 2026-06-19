
import React from 'react';
import { Zap, Trash2 } from 'lucide-react';
import { DailyHabit } from '../../types';

interface HabitsPanelProps {
  habits: DailyHabit[];
  deleteHabit: (id: string) => void;
  filterList: (list: any[], key: string) => any[];
}

export const HabitsPanel: React.FC<HabitsPanelProps> = ({ habits, deleteHabit, filterList }) => {
  return (
    <div className="space-y-4"> 
        {filterList(habits, 'label').length > 0 ? filterList(habits, 'label').map(h => ( 
        <div key={h.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 shadow-sm"> 
            <div className="flex items-center gap-4"> 
                <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center"><Zap className="w-5 h-5" /></div> 
                <div> 
                    <div className="font-black text-sm text-slate-800">{h.label}</div> 
                    <div className="text-[10px] text-slate-400 font-mono flex gap-2"> <span>Racha: {h.streak}</span> </div> 
                </div> 
            </div> 
            <div className="flex items-center gap-1">
                <button onClick={() => deleteHabit && deleteHabit(h.id)} className="bg-white border border-slate-200 text-slate-300 hover:text-red-500 hover:border-red-200 hover:bg-red-50 p-2 rounded-lg transition-all"><Trash2 className="w-4 h-4"/></button> 
            </div>
        </div> 
        )) : <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">No hay hábitos configurados.</div>} 
    </div>
  );
};
