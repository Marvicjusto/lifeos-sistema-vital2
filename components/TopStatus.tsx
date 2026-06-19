
import React from 'react';
import { Heart, Shield, Moon } from 'lucide-react';

interface TopStatusProps {
  lives: number;
  shields: number;
  onOpenDaySummary: () => void;
}

export const TopStatus: React.FC<TopStatusProps> = ({ lives, shields, onOpenDaySummary }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 flex justify-between items-center">
      <div className="flex gap-4">
         <div className="flex gap-1 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm items-center">
            {Array.from({length: 2}).map((_, i) => (
               <div key={i} className={`w-4 h-4 flex items-center justify-center`}>
                 <Heart className={`w-3.5 h-3.5 ${i < lives ? 'text-red-500 fill-red-500 animate-pulse' : 'text-sky-300 fill-sky-100'}`} />
               </div>
            ))}
         </div>
         <div className={`flex gap-1 px-3 py-1 rounded-full border shadow-sm items-center transition-all ${shields > 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-slate-200'}`}>
            <Shield className={`w-3.5 h-3.5 ${shields > 0 ? 'text-yellow-500 fill-yellow-500' : 'text-slate-200 fill-slate-100'}`} />
         </div>
      </div>
      <button onClick={onOpenDaySummary} className="bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-lg transition-transform active:scale-95">
        <Moon className="w-3 h-3" /> Cerrar Día
      </button>
    </div>
  );
};
