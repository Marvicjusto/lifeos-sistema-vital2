
import React from 'react';
import { Power } from 'lucide-react';

interface BootScreenProps {
  onStart: () => void;
  isBooting: boolean;
}

export const BootScreen: React.FC<BootScreenProps> = ({ onStart, isBooting }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center font-mono overflow-hidden">
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,41,59,0.5)_0%,rgba(0,0,0,1)_100%)]"></div>
       <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
       <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
       
       <div className={`relative z-10 flex flex-col items-center transition-all duration-1000 ${isBooting ? 'scale-110 opacity-0 blur-lg' : 'scale-100 opacity-100 blur-0'}`}>
          <button onClick={onStart} className="group relative flex items-center gap-4 bg-white text-black px-12 py-5 rounded-full font-black text-xl uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:shadow-[0_0_100px_rgba(255,255,255,0.6)] outline-none">
            <Power className="w-6 h-6 group-hover:text-emerald-500 transition-colors" /><span>Iniciar Sistema</span><div className="absolute inset-0 rounded-full border border-white/50 animate-ping opacity-20"></div>
          </button>
          
          <div className="absolute top-32 w-[600px] h-[400px] opacity-10 pointer-events-none -z-10 grid grid-cols-2 gap-4">
             <div className="bg-slate-800 rounded-2xl col-span-2 h-32"></div><div className="bg-slate-800 rounded-2xl h-48"></div><div className="bg-slate-800 rounded-2xl h-48"></div>
          </div>
       </div>
       
       {isBooting && (<div className="absolute inset-0 flex items-center justify-center z-20"><div className="text-white font-mono font-black text-4xl animate-pulse tracking-widest">CARGANDO...</div></div>)}
    </div>
  );
};
