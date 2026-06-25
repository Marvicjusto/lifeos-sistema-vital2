
import React, { useState } from 'react';
import { Gamepad2, Save } from 'lucide-react';
import { GameRules } from '../../types';

interface GameRulesPanelProps {
  gameRules: GameRules;
  updateGameRules: (rules: Partial<GameRules>) => void;
}

export const GameRulesPanel: React.FC<GameRulesPanelProps> = ({ gameRules, updateGameRules }) => {
  const [pointsPerTactic, setPointsPerTactic] = useState(gameRules?.pointsPerTactic || 2);
  const [pointsPerHabit, setPointsPerHabit] = useState(gameRules?.pointsPerHabit || 10);
  const [pointsPerMission, setPointsPerMission] = useState(gameRules?.pointsPerMission || 50);
  const [pointsPerAddTactic, setPointsPerAddTactic] = useState(gameRules?.pointsPerAddTactic || 1);
  const [pointsPerAddNote, setPointsPerAddNote] = useState(gameRules?.pointsPerAddNote || 2);
  const [maxDailyTacticPoints, setMaxDailyTacticPoints] = useState(gameRules?.maxDailyTacticPoints || 20);
  const [penaltyMissedDay, setPenaltyMissedDay] = useState(gameRules?.penaltyMissedDay || 25);
  const [penaltyAntiHabit, setPenaltyAntiHabit] = useState(gameRules?.penaltyAntiHabit || 10);
  const [showClients, setShowClients] = useState(gameRules?.showClients !== false);
  const [showCognitiveLoad, setShowCognitiveLoad] = useState(gameRules?.showCognitiveLoad !== false);

  const handleSaveRules = () => {
     if (updateGameRules) {
        updateGameRules({ 
           pointsPerTactic: Number(pointsPerTactic),
           pointsPerHabit: Number(pointsPerHabit),
           pointsPerMission: Number(pointsPerMission),
           pointsPerAddTactic: Number(pointsPerAddTactic),
           pointsPerAddNote: Number(pointsPerAddNote),
           maxDailyTacticPoints: Number(maxDailyTacticPoints),
           penaltyMissedDay: Number(penaltyMissedDay),
           penaltyAntiHabit: Number(penaltyAntiHabit),
           showClients,
           showCognitiveLoad
        });
        alert("Configuración de Balance y UI actualizada.");
     }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in"> 
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"> 
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4"> 
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600"><Gamepad2 className="w-6 h-6" /></div> 
                <div> 
                    <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Configuración de Balance & UI</h2> 
                    <p className="text-xs text-slate-400 font-medium">Configura todo el sistema de puntos, recompensas y visualización de la interfaz.</p> 
                </div> 
            </div> 
            <div className="space-y-6"> 
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100"> 
                    <h4 className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-4">Recompensas por Acción</h4> 
                    <div className="grid grid-cols-2 gap-4"> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Completar Táctica</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={pointsPerTactic} onChange={e => setPointsPerTactic(Number(e.target.value))} className="w-20 p-2 border border-slate-200 rounded-lg font-black text-center bg-white text-slate-800 text-sm focus:border-indigo-500 outline-none" /> <span className="text-[10px] font-bold text-slate-500">pts</span> </div> 
                        </div> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Completar Hábito</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={pointsPerHabit} onChange={e => setPointsPerHabit(Number(e.target.value))} className="w-20 p-2 border border-slate-200 rounded-lg font-black text-center bg-white text-slate-800 text-sm focus:border-indigo-500 outline-none" /> <span className="text-[10px] font-bold text-slate-500">pts</span> </div> 
                        </div> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Crear Táctica</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={pointsPerAddTactic} onChange={e => setPointsPerAddTactic(Number(e.target.value))} className="w-20 p-2 border border-slate-200 rounded-lg font-black text-center bg-white text-slate-800 text-sm focus:border-indigo-500 outline-none" /> <span className="text-[10px] font-bold text-slate-500">pts</span> </div> 
                        </div> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Crear Nota</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={pointsPerAddNote} onChange={e => setPointsPerAddNote(Number(e.target.value))} className="w-20 p-2 border border-slate-200 rounded-lg font-black text-center bg-white text-slate-800 text-sm focus:border-indigo-500 outline-none" /> <span className="text-[10px] font-bold text-slate-500">pts</span> </div> 
                        </div> 
                    </div> 
                </div> 
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100"> 
                    <h4 className="text-xs font-black text-amber-500 uppercase tracking-widest mb-4">Hitos Mayores</h4> 
                    <div> 
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Misión Completada</label> 
                        <div className="flex items-center gap-2"> <input type="number" value={pointsPerMission} onChange={e => setPointsPerMission(Number(e.target.value))} className="w-20 p-2 border border-slate-200 rounded-lg font-black text-center bg-white text-slate-800 text-sm focus:border-indigo-500 outline-none" /> <span className="text-[10px] font-bold text-slate-500">pts</span> </div> 
                    </div> 
                </div> 
                <div className="p-4 bg-red-50 rounded-xl border border-red-100"> 
                    <h4 className="text-xs font-black text-red-500 uppercase tracking-widest mb-4">Límites & Castigos</h4> 
                    <div className="grid grid-cols-2 gap-4"> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Tope Diario Puntos (Tácticas)</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={maxDailyTacticPoints} onChange={e => setMaxDailyTacticPoints(Number(e.target.value))} className="w-20 p-2 border border-red-200 rounded-lg font-black text-center bg-white text-red-800 text-sm focus:border-red-500 outline-none" /> <span className="text-[10px] font-bold text-red-400">max</span> </div> 
                        </div> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Penalización Fallar Día (Vidas 0)</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={penaltyMissedDay} onChange={e => setPenaltyMissedDay(Number(e.target.value))} className="w-20 p-2 border border-red-200 rounded-lg font-black text-center bg-white text-red-800 text-sm focus:border-red-500 outline-none" /> <span className="text-[10px] font-bold text-red-400">-pts</span> </div> 
                        </div> 
                        <div> 
                            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Penalización Anti-Hábito</label> 
                            <div className="flex items-center gap-2"> <input type="number" value={penaltyAntiHabit} onChange={e => setPenaltyAntiHabit(Number(e.target.value))} className="w-20 p-2 border border-red-200 rounded-lg font-black text-center bg-white text-red-800 text-sm focus:border-red-500 outline-none" /> <span className="text-[10px] font-bold text-red-400">-pts</span> </div> 
                        </div> 
                    </div> 
                </div> 
                <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100"> 
                    <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4">Preferencias de Interfaz</h4> 
                    <div className="space-y-4">
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                            <input 
                                type="checkbox" 
                                checked={showClients} 
                                onChange={e => setShowClients(e.target.checked)} 
                                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 mt-1 cursor-pointer" 
                            />
                            <div>
                                <span className="text-xs font-bold text-slate-700 block">Mostrar Clientes (Agencia)</span>
                                <span className="text-[10px] text-slate-400 block font-medium">Habilita o deshabilita la visualización de los slots de clientes en el panel central.</span>
                            </div>
                        </label>
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                            <input 
                                type="checkbox" 
                                checked={showCognitiveLoad} 
                                onChange={e => setShowCognitiveLoad(e.target.checked)} 
                                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 mt-1 cursor-pointer" 
                            />
                            <div>
                                <span className="text-xs font-bold text-slate-700 block">Mostrar Carga Cognitiva (Lastre)</span>
                                <span className="text-[10px] text-slate-400 block font-medium">Habilita o deshabilita el panel de medición y quema de backlog.</span>
                            </div>
                        </label>
                    </div>
                </div> 
            </div> 
            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end"> 
                <button onClick={handleSaveRules} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl text-xs uppercase tracking-wide transition-all shadow-lg shadow-indigo-200 active:scale-95 flex items-center gap-2"> <Save className="w-4 h-4" /> Guardar Cambios </button> 
            </div> 
        </div> 
    </div>
  );
};
