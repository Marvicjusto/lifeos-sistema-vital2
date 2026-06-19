
import React, { useState } from 'react';
import { User, Briefcase, UserPlus, Trash2, Check, Plus, Briefcase as BriefcaseIcon, BadgeCheck, Trophy } from 'lucide-react';
import { ClientSlot } from '../../types';

interface AgencyPanelProps {
  slots: ClientSlot[];
  currentDay: number;
  onToggleSlot: (id: string, name?: string) => void;
  activeClients: number;
  totalSlots: number;
  isMaxCapacity: boolean;
}

export const AgencyPanel: React.FC<AgencyPanelProps> = ({ slots, currentDay, onToggleSlot, activeClients, totalSlots, isMaxCapacity }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [newClientName, setNewClientName] = useState('');

  const daysInMonth = 31;
  const cyclePercentage = (currentDay / daysInMonth) * 100;
  const selectedSlot = slots.find(s => s.id === selectedSlotId);

  const handleSlotClick = (slot: ClientSlot) => {
    setSelectedSlotId(slot.id);
    setNewClientName(''); 
    setIsModalOpen(true);
  };

  const handleTerminateContract = () => {
    if (selectedSlotId) {
      onToggleSlot(selectedSlotId); 
      setIsModalOpen(false);
    }
  };

  const handleSignContract = () => {
    if (newClientName.trim() && selectedSlotId) {
      onToggleSlot(selectedSlotId, newClientName);
      setIsModalOpen(false);
    }
  };

  const agencyPanelClasses = isMaxCapacity
    ? 'legendary-border shadow-[0_0_30px_rgba(250,204,21,0.4)] scale-[1.01]'
    : 'glass-panel border border-slate-200';

  return (
    <div className={`p-5 rounded-xl transition-all duration-700 relative overflow-hidden flex-1 ${agencyPanelClasses}`}>
      {/* Inner Content Wrapper for Z-Index */}
      <div className="legendary-content h-full flex flex-col">
          <div className="flex justify-between items-center mb-4 relative z-10">
             <h3 className={`text-xs font-mono font-bold uppercase tracking-widest flex items-center gap-2 ${isMaxCapacity ? 'text-yellow-600' : 'text-slate-500'}`}>
               {isMaxCapacity ? <Trophy className="w-4 h-4 text-yellow-500" /> : <Briefcase className="w-4 h-4 text-slate-400" />}
               {isMaxCapacity ? 'AGENCIA DE ÉLITE' : 'Capacidad de Agencia'}
             </h3>
             <span className={`text-[10px] font-mono px-2 py-1 rounded font-bold ${isMaxCapacity ? 'bg-yellow-400 text-white' : 'bg-slate-100 text-slate-500'}`}>
               {activeClients}/{totalSlots} OCUPADOS
             </span>
          </div>

          {/* MONTHLY CYCLE BAR */}
          <div className="mb-4 bg-slate-50 rounded-lg p-2 border border-slate-100 relative z-10">
            <div className="flex justify-between text-[10px] font-mono font-bold text-slate-400 mb-1 uppercase">
              <span>Ciclo Mensual</span>
              <span>Día {currentDay}/{daysInMonth}</span>
            </div>
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
               <div className="h-full bg-indigo-400" style={{ width: `${cyclePercentage}%` }}></div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 relative z-10">
            {slots.map((slot) => (
              <div 
                key={slot.id}
                onClick={() => handleSlotClick(slot)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all relative overflow-hidden cursor-pointer active:scale-95 duration-200 group
                  ${slot.isOccupied 
                    ? 'bg-white shadow-lg animate-rainbow border-2 border-transparent bg-clip-padding' // Rainbow Effect
                    : 'bg-slate-50 border-2 border-dashed border-slate-300 hover:border-slate-400 hover:bg-slate-100'
                  }`}
              >
                {slot.isOccupied ? (
                  <>
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center mb-2 animate-[fadeIn_0.5s_ease-out] relative z-10">
                      <User className="w-4 h-4 text-indigo-600" />
                    </div>
                    <span className="text-[10px] font-bold text-indigo-900 text-center px-1 leading-tight truncate w-full animate-[fadeIn_0.5s_ease-out] relative z-10">
                      {slot.clientName}
                    </span>
                    <div className="mt-1 text-[9px] text-indigo-400 font-mono bg-indigo-50 px-1.5 rounded animate-[fadeIn_0.5s_ease-out] relative z-10">
                      ACTIVO
                    </div>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-6 h-6 text-slate-300 mb-1 group-hover:text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase group-hover:text-slate-500">Libre</span>
                  </>
                )}
              </div>
            ))}
          </div>
      </div>

      {/* MODAL */}
      {isModalOpen && selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4" onClick={(e) => e.stopPropagation()}>
           <div className="bg-white border border-slate-200 shadow-2xl p-8 rounded-2xl w-full max-w-lg animate-[fadeIn_0.3s_ease-out]">
              
              <div className="flex justify-between items-start mb-8">
                 <div>
                    <h4 className="text-lg font-black text-slate-800 uppercase flex items-center gap-2">
                      {selectedSlot.isOccupied ? <BadgeCheck className="w-6 h-6 text-indigo-500" /> : <Plus className="w-6 h-6 text-slate-400" />}
                      {selectedSlot.isOccupied ? 'Gestión de Cliente' : 'Nuevo Contrato'}
                    </h4>
                    <p className="text-xs text-slate-400 font-mono mt-1">
                      Slot ID: {selectedSlot.id.toUpperCase()}
                    </p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-slate-500 p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <span className="sr-only">Cerrar</span>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>

              {selectedSlot.isOccupied ? (
                 <div className="space-y-8">
                    <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-2xl text-center">
                       <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                          <BriefcaseIcon className="w-8 h-8 text-indigo-600" />
                       </div>
                       <h3 className="text-2xl font-black text-indigo-900 mb-2">{selectedSlot.clientName}</h3>
                       <div className="inline-block px-3 py-1 bg-indigo-200 text-indigo-800 text-xs font-bold rounded-full">
                          CONTRATO ACTIVO
                       </div>
                    </div>
                    <div className="text-center">
                       <p className="text-sm text-slate-500 mb-6 px-6 leading-relaxed">
                          ¿Deseas finalizar la relación laboral con este cliente? Esta acción liberará el espacio de agencia inmediatamente.
                       </p>
                       <button 
                         onClick={handleTerminateContract}
                         className="w-full bg-white border-2 border-red-100 text-red-500 hover:bg-red-50 hover:border-red-200 py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 uppercase tracking-wide"
                       >
                         <Trash2 className="w-5 h-5" /> Finalizar Contrato
                       </button>
                    </div>
                 </div>
              ) : (
                 <div className="space-y-6">
                    <div>
                       <label className="text-xs font-bold text-slate-400 uppercase mb-2 block tracking-wider">Nombre del Cliente / Proyecto</label>
                       <input 
                         autoFocus
                         className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-lg font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-300"
                         placeholder="Ej: Startup Innovadora S.A."
                         value={newClientName}
                         onChange={(e) => setNewClientName(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && handleSignContract()}
                       />
                    </div>
                    
                    <button 
                      onClick={handleSignContract} 
                      disabled={!newClientName.trim()}
                      className="w-full bg-slate-900 hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl text-sm font-bold uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 hover:scale-[1.01]"
                    >
                       <Check className="w-5 h-5" /> Firmar Cliente
                    </button>
                 </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};
