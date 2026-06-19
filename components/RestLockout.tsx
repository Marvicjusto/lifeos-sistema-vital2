
import React, { useState, useEffect } from 'react';
import { Coffee, Utensils, AlertTriangle, PlayCircle } from 'lucide-react';

interface RestLockoutProps {
  hour: number;
}

export const RestLockout: React.FC<RestLockoutProps> = ({ hour }) => {
  const [isLocked, setIsLocked] = useState(false);
  const [type, setType] = useState<'BREAKFAST' | 'LUNCH' | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (hour >= 9 && hour < 10) {
      setType('BREAKFAST');
      setIsLocked(true);
    } else if (hour >= 11 && hour < 13) {
      setType('LUNCH');
      setIsLocked(true);
    } else {
      setIsLocked(false);
      setType(null);
    }
  }, [hour]);

  if (!isLocked || !type) return null;

  const handleOverride = () => {
     setShowConfirm(true);
  };

  const confirmOverride = () => {
     setIsLocked(false);
     setShowConfirm(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-[9999] bg-slate-900 flex flex-col items-center justify-center text-center p-8 animate-fade-in cursor-not-allowed select-none">
         
         <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

         <div className="relative z-10 animate-bounce mb-8">
            {type === 'BREAKFAST' ? (
               <div className="bg-amber-500 p-6 rounded-full shadow-[0_0_60px_rgba(245,158,11,0.6)]"><Coffee className="w-16 h-16 text-white" /></div>
            ) : (
               <div className="bg-emerald-500 p-6 rounded-full shadow-[0_0_60px_rgba(16,185,129,0.6)]"><Utensils className="w-16 h-16 text-white" /></div>
            )}
         </div>

         <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-4">
            {type === 'BREAKFAST' ? 'PROTOCOLO DESAYUNO' : 'PROTOCOLO COMBUSTIBLE'}
         </h1>
         
         <p className="text-slate-400 font-mono text-sm md:text-lg max-w-lg mb-12">
            {type === 'BREAKFAST' 
               ? "Detén toda actividad laboral. Es obligatorio ingerir nutrientes para mantener la eficiencia cognitiva hasta las 10:00 AM." 
               : "Hora de cocinar y comer. El sistema requiere recarga completa. No vuelvas al trabajo hasta las 13:00 PM."}
         </p>

         <div className="p-4 border-2 border-red-500/30 bg-red-900/10 rounded-xl max-w-md">
            <div className="flex items-center gap-2 text-red-400 font-bold uppercase text-xs mb-2 justify-center">
               <AlertTriangle className="w-4 h-4" /> Advertencia de Salud
            </div>
            <p className="text-red-200/60 text-xs">Ignorar los ciclos de recuperación biológica resulta en un -40% de productividad vespertina.</p>
         </div>

         <button
            onClick={handleOverride}
            className="mt-8 flex items-center gap-2 text-xs text-slate-600 hover:text-slate-400 transition-colors font-mono cursor-pointer"
         >
            <PlayCircle className="w-4 h-4" /> Saltar protocolo (no recomendado)
         </button>

      </div>

      {showConfirm && (
         <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl max-w-sm w-full shadow-2xl relative">
               <div className="flex justify-center mb-6">
                  <div className="bg-red-500/20 p-4 rounded-full">
                     <AlertTriangle className="w-8 h-8 text-red-500" />
                  </div>
               </div>
               <h2 className="text-xl font-bold text-white text-center mb-2">¿Confirmar Violación de Protocolo?</h2>
               <p className="text-slate-400 text-sm text-center mb-8">
                  Saltar el protocolo de recuperación reducirá tu eficiencia cognitiva y salud biológica. ¿Deseas proceder?
               </p>
               <div className="flex flex-col gap-3">
                  <button 
                     onClick={confirmOverride}
                     className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-all active:scale-95 text-sm uppercase tracking-wider"
                  >
                     SÍ, SALTAR PROTOCOLO
                  </button>
                  <button 
                     onClick={() => setShowConfirm(false)}
                     className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-lg transition-all active:scale-95 text-sm uppercase tracking-wider"
                  >
                     VOLVER AL PROTOCOLO
                  </button>
               </div>
            </div>
         </div>
      )}
    </>
  );
};