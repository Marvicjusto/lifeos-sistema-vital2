
import React from 'react';
import { AlertTriangle, Bomb, Clock, Calendar } from 'lucide-react';

interface DangerZonePanelProps {
  debugHour?: number;
  setDebugHour?: (h: number | undefined) => void;
  debugDate?: number;
  setDebugDate?: (d: number | undefined) => void;
  debugSetCombo?: (v: number) => void;
  onHardReset: () => void;
  clearTransactions: () => void;
  handleRepairHistory: () => void;
}

export const DangerZonePanel: React.FC<DangerZonePanelProps> = ({ 
  debugHour, setDebugHour, debugDate, setDebugDate, debugSetCombo, 
  onHardReset, clearTransactions, handleRepairHistory 
}) => {
  
  const currentSimulatedHour = debugHour !== undefined ? debugHour : new Date().getHours();
  // Get current simulated day or default to today's date
  const currentSimulatedDay = debugDate ? new Date(debugDate).getDate() : new Date().getDate();

  const handleDayChange = (day: number) => {
     if (setDebugDate) {
        const now = new Date();
        // Set the date to the current year/month but specific day
        const newDate = new Date(now.getFullYear(), now.getMonth(), day).getTime();
        setDebugDate(newDate);
     }
  };

  // Logic to preview morning bonus based on simulated hour
  const getMorningBonusPreview = (hour: number) => {
     if (hour < 5 || hour >= 11) return { text: "INACTIVO", color: "text-slate-400", sub: "Fuera de horario" };
     if (hour < 7) return { text: "HORA DORADA (x2.0)", color: "text-orange-500", sub: "Fase Amanecer" };
     if (hour < 10) return { text: "FLUJO ACTIVO (x1.5)", color: "text-sky-500", sub: "Fase Mañana" };
     return { text: "ÚLTIMA OPORTUNIDAD (x1.0)", color: "text-cyan-500", sub: "Fase Cierre" };
  };

  const bonusPreview = getMorningBonusPreview(currentSimulatedHour);

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
        <div className="bg-white p-6 rounded-2xl border-2 border-red-100 shadow-sm relative overflow-hidden">
            <div className="absolute -right-10 -top-10 text-red-50 opacity-50 pointer-events-none"><Bomb className="w-40 h-40" /></div>
            
            <h3 className="text-lg font-black text-red-600 uppercase tracking-tight mb-6 flex items-center gap-2 relative z-10"><AlertTriangle className="w-5 h-5"/> Zona de Peligro</h3>
            
            <div className="space-y-4 relative z-10">
                
                {/* TIME TRAVEL SIMULATION */}
                <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                    <h4 className="text-xs font-black text-purple-700 uppercase mb-4 flex items-center gap-2"><Clock className="w-4 h-4"/> Manipulación Temporal (Testing)</h4>
                    
                    <div className="space-y-6">
                        
                        {/* Day Control Slider */}
                        <div>
                           <div className="flex justify-between items-center mb-2">
                              <label className="text-[10px] font-bold text-purple-400 uppercase flex items-center gap-1"><Calendar className="w-3 h-3"/> Día del Mes</label>
                              <span className="text-sm font-black text-purple-800 bg-white px-2 py-0.5 rounded border border-purple-100 shadow-sm">{currentSimulatedDay}</span>
                           </div>
                           <input 
                                type="range" 
                                min="1" 
                                max="31" 
                                value={currentSimulatedDay} 
                                onChange={(e) => handleDayChange(parseInt(e.target.value))}
                                className="w-full accent-purple-600 h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-[9px] text-purple-400 font-mono mt-1 px-1">
                               <span>01</span><span>15</span><span>31</span>
                            </div>
                        </div>

                        {/* Hour Control Slider */}
                        <div>
                           <div className="flex justify-between items-center mb-2">
                              <label className="text-[10px] font-bold text-purple-400 uppercase flex items-center gap-1"><Clock className="w-3 h-3"/> Hora del Día</label>
                              <span className="text-sm font-black text-purple-800 bg-white px-2 py-0.5 rounded border border-purple-100 shadow-sm">{currentSimulatedHour}:00</span>
                           </div>
                           <input 
                                type="range" 
                                min="0" 
                                max="23" 
                                value={currentSimulatedHour} 
                                onChange={(e) => setDebugHour && setDebugHour(parseInt(e.target.value))}
                                className="w-full accent-purple-600 h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-[9px] text-purple-400 font-mono mt-1 px-1">
                               <span>00:00</span><span>12:00</span><span>23:00</span>
                            </div>
                        </div>

                        <button 
                            onClick={() => { setDebugHour && setDebugHour(undefined); setDebugDate && setDebugDate(undefined); }} 
                            className="w-full py-3 bg-purple-100 text-purple-700 rounded-xl text-[10px] font-black uppercase hover:bg-purple-200 border border-purple-200 transition-colors shadow-sm"
                        >
                            Reset a Tiempo Real
                        </button>
                    </div>
                </div>

                {/* MORNING BONUS PREVIEW */}
                <div className="p-4 bg-slate-800 rounded-xl border border-slate-700 shadow-inner flex items-center justify-between">
                    <div>
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Estado de Bono Matutino</h4>
                        <p className="text-xs text-slate-500">Simulación basada en hora actual.</p>
                    </div>
                    <div className="text-right">
                        <div className={`text-sm font-black ${bonusPreview.color} uppercase tracking-tight`}>{bonusPreview.text}</div>
                        <div className="text-[9px] text-slate-500 font-mono mt-0.5">{bonusPreview.sub}</div>
                    </div>
                </div>

                <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
                    <h4 className="text-xs font-black text-orange-700 uppercase mb-2">Simulación de Combo</h4>
                    <p className="text-[10px] text-orange-600/70 mb-4">Fuerza el contador de combo para probar efectos visuales y multiplicadores.</p>
                    <div className="flex gap-2">
                        <button onClick={() => debugSetCombo && debugSetCombo(0)} className="flex-1 py-2 bg-white border border-orange-200 text-orange-600 font-bold rounded hover:bg-orange-100 text-[10px]">RESET (0x)</button>
                        <button onClick={() => debugSetCombo && debugSetCombo(5)} className="flex-1 py-2 bg-white border border-orange-200 text-orange-600 font-bold rounded hover:bg-orange-100 text-[10px]">SET 5 (1x)</button>
                        <button onClick={() => debugSetCombo && debugSetCombo(15)} className="flex-1 py-2 bg-white border border-orange-200 text-orange-600 font-bold rounded hover:bg-orange-100 text-[10px]">SET 15 (3x)</button>
                    </div>
                </div>

                <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                    <h4 className="text-xs font-black text-red-700 uppercase mb-2">Eliminación Total</h4>
                    <p className="text-[10px] text-red-600/70 mb-4">Esta acción borrará todo el progreso local y reiniciará la aplicación a su estado de fábrica. No hay vuelta atrás.</p>
                    <button onClick={onHardReset} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-lg text-xs uppercase tracking-wide shadow-lg">HARD RESET</button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button onClick={clearTransactions} className="py-3 bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-600 font-bold rounded-xl text-[10px] uppercase border border-slate-200 transition-colors">Borrar Transacciones</button>
                    <button onClick={handleRepairHistory} className="py-3 bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-600 font-bold rounded-xl text-[10px] uppercase border border-slate-200 transition-colors">Reparar Historial</button>
                </div>
            </div>
        </div>
    </div>
  );
};
