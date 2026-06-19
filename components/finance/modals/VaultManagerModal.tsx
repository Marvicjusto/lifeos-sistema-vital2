
import React, { useState } from 'react';
import { ShieldCheck, X, Plus, Trash2, ArrowDown, ArrowUpRight, PiggyBank, Heart, Car, Plane, Home, GraduationCap, Gift, Star, Briefcase, Shield } from 'lucide-react';
import { SavingsBucket } from '../../../types';

interface VaultManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  buckets: SavingsBucket[];
  onUpdateBuckets: (buckets: SavingsBucket[]) => void;
  onTransaction: (type: 'DEPOSIT' | 'WITHDRAW', amount: number, bucketId: string) => void;
  onSpendWallet: (amount: number) => void;
}

const BUCKET_ICONS: {[key: string]: React.ElementType} = {
   Shield, Heart, Car, Plane, Home, GraduationCap, Gift, Star, PiggyBank, Briefcase
};

export const VaultManagerModal: React.FC<VaultManagerModalProps> = ({ isOpen, onClose, buckets, onUpdateBuckets, onTransaction, onSpendWallet }) => {
  const [activeBucketId, setActiveBucketId] = useState<string | null>(null);
  const [bucketAmountInput, setBucketAmountInput] = useState('');
  const [isCreatingBucket, setIsCreatingBucket] = useState(false);
  const [newBucketName, setNewBucketName] = useState('');
  const [newBucketTarget, setNewBucketTarget] = useState('');
  const [newBucketIcon, setNewBucketIcon] = useState('Shield');
  const [newBucketColor, setNewBucketColor] = useState('indigo');

  const handleCreateBucket = () => {
     if(newBucketName && onUpdateBuckets) {
        const newBucket: SavingsBucket = {
           id: Date.now().toString(),
           label: newBucketName,
           amount: 0,
           targetAmount: parseFloat(newBucketTarget) || undefined,
           icon: newBucketIcon,
           color: newBucketColor
        };
        onUpdateBuckets([...buckets, newBucket]);
        setIsCreatingBucket(false);
        setNewBucketName(''); setNewBucketTarget(''); setNewBucketIcon('Shield');
     }
  };

  const handleDeleteBucket = (id: string) => {
     if(confirm("¿Eliminar esta categoría de ahorro? Los fondos volverán a la caja libre.")) {
        const bucket = buckets.find(b => b.id === id);
        if(bucket && bucket.amount > 0) {
           onSpendWallet(-bucket.amount);
        }
        onUpdateBuckets(buckets.filter(b => b.id !== id));
        setActiveBucketId(null);
     }
  };

  const executeTransaction = (type: 'DEPOSIT' | 'WITHDRAW') => {
     if(!activeBucketId) return;
     const amount = parseFloat(bucketAmountInput);
     if(!amount || amount <= 0) return;
     onTransaction(type, amount, activeBucketId);
     setBucketAmountInput('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-4xl h-[85vh] relative animate-[pop_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-indigo-600 p-4 rounded-full shadow-xl shadow-indigo-500/30 border-4 border-white z-20"><ShieldCheck className="w-8 h-8 text-white" /></div>
         <div className="bg-white w-full h-full rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="pt-12 pb-6 px-6 bg-slate-50 border-b border-slate-200 shrink-0 flex justify-between items-center">
               <div className="text-center w-full">
                  <h3 className="text-xl font-black font-mono text-slate-800 uppercase tracking-widest">Bóveda de Activos</h3>
                  <p className="text-xs text-slate-400">Gestión de Reservas</p>
               </div>
               <button onClick={onClose} className="absolute right-6 top-6 bg-slate-200 p-2 rounded-full hover:bg-slate-300 transition-colors"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
               {/* Left: Buckets List */}
               <div className="flex-1 overflow-y-auto p-6 bg-white space-y-4">
                  <div className="flex justify-between items-center mb-2">
                     <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tus Cubetas de Ahorro</h4>
                     <button onClick={() => setIsCreatingBucket(!isCreatingBucket)} className="text-[10px] bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg font-bold hover:bg-indigo-200 transition-colors flex items-center gap-1"><Plus className="w-3 h-3"/> Nueva</button>
                  </div>

                  {isCreatingBucket && (
                     <div className="bg-white p-4 rounded-xl border border-indigo-200 shadow-lg animate-fade-in mb-4 space-y-3">
                        <input autoFocus placeholder="Nombre (Ej: Casa, Viaje)" className="w-full text-sm font-bold p-2 border border-slate-200 rounded-lg outline-none focus:border-indigo-500" value={newBucketName} onChange={e => setNewBucketName(e.target.value)} />
                        <div className="flex gap-2">
                           <input type="number" placeholder="Meta (Opcional)" className="flex-1 text-sm font-bold p-2 border border-slate-200 rounded-lg outline-none focus:border-indigo-500" value={newBucketTarget} onChange={e => setNewBucketTarget(e.target.value)} />
                           <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                              {['Shield', 'Heart', 'Car', 'Plane'].map(ic => {
                                 const I = BUCKET_ICONS[ic] || Shield;
                                 return <button key={ic} onClick={() => setNewBucketIcon(ic)} className={`p-1.5 rounded ${newBucketIcon === ic ? 'bg-indigo-500 text-white' : 'text-slate-400'}`}><I className="w-4 h-4" /></button>
                              })}
                           </div>
                        </div>
                        <div className="flex justify-end gap-2">
                           <button onClick={() => setIsCreatingBucket(false)} className="text-xs font-bold text-slate-400 px-3 py-1">Cancelar</button>
                           <button onClick={handleCreateBucket} className="text-xs font-bold bg-indigo-600 text-white px-4 py-2 rounded-lg">Crear</button>
                        </div>
                     </div>
                  )}

                  <div className="grid grid-cols-1 gap-3">
                     {buckets.map(bucket => {
                        const Icon = BUCKET_ICONS[bucket.icon] || Shield;
                        const percent = bucket.targetAmount ? Math.min(100, (bucket.amount / bucket.targetAmount) * 100) : 0;
                        const isActive = activeBucketId === bucket.id;

                        return (
                           <div 
                              key={bucket.id} 
                              onClick={() => setActiveBucketId(bucket.id)}
                              className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${isActive ? `bg-indigo-50 border-indigo-500 shadow-md` : 'bg-white border-slate-200 hover:border-indigo-300'}`}
                           >
                              <div className="flex justify-between items-start mb-2 relative z-10">
                                 <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                       <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                       <div className={`font-bold text-sm ${isActive ? 'text-indigo-900' : 'text-slate-700'}`}>{bucket.label}</div>
                                       {bucket.targetAmount && <div className="text-[10px] text-slate-400 font-mono">Meta: RD${(bucket.targetAmount || 0).toLocaleString()}</div>}
                                    </div>
                                 </div>
                                 <div className="text-right">
                                    <div className={`font-black font-mono text-lg ${isActive ? 'text-indigo-700' : 'text-slate-800'}`}>RD${(bucket.amount || 0).toLocaleString()}</div>
                                 </div>
                              </div>
                              {bucket.targetAmount && (
                                 <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mt-2">
                                    <div className="h-full bg-emerald-500 transition-all duration-500" style={{width: `${percent}%`}}></div>
                                 </div>
                              )}
                              {isActive && (
                                 <button onClick={(e) => { e.stopPropagation(); handleDeleteBucket(bucket.id); }} className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"><Trash2 className="w-4 h-4"/></button>
                              )}
                           </div>
                        );
                     })}
                     {buckets.length === 0 && <div className="text-center py-10 text-slate-400 text-xs italic border-2 border-dashed border-slate-200 rounded-xl">No hay categorías de ahorro. Crea una para empezar.</div>}
                  </div>
               </div>

               {/* Right: Action Panel */}
               <div className="w-full md:w-80 bg-slate-50 border-l border-slate-200 p-6 flex flex-col">
                  {activeBucketId ? (
                     <>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6 text-center">Operaciones: {buckets.find(b => b.id === activeBucketId)?.label}</h4>
                        
                        <div className="flex-1 flex flex-col justify-center space-y-6">
                           <div>
                              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Monto a Transferir</label>
                              <div className="relative">
                                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">RD$</span>
                                 <input 
                                    type="number" 
                                    autoFocus
                                    className="w-full bg-white border border-slate-200 rounded-xl p-4 pl-12 text-2xl font-black text-slate-800 outline-none focus:border-indigo-500 transition-colors text-center" 
                                    placeholder="0" 
                                    value={bucketAmountInput}
                                    onChange={e => setBucketAmountInput(e.target.value)}
                                 />
                              </div>
                           </div>

                           <div className="grid grid-cols-2 gap-3">
                              <button 
                                 onClick={() => executeTransaction('DEPOSIT')} 
                                 className="py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold uppercase tracking-wide text-xs shadow-lg shadow-emerald-200 active:scale-95 transition-all flex flex-col items-center gap-1"
                              >
                                 <ArrowDown className="w-5 h-5" /> INGRESAR
                              </button>
                              <button 
                                 onClick={() => executeTransaction('WITHDRAW')} 
                                 className="py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold uppercase tracking-wide text-xs shadow-lg shadow-red-200 active:scale-95 transition-all flex flex-col items-center gap-1"
                              >
                                 <ArrowUpRight className="w-5 h-5" /> RETIRAR
                              </button>
                           </div>
                        </div>
                     </>
                  ) : (
                     <div className="flex-1 flex flex-col items-center justify-center text-slate-300 text-center">
                        <PiggyBank className="w-16 h-16 mb-4 opacity-50" />
                        <p className="text-sm font-bold">Selecciona una cubeta<br/>para gestionar fondos.</p>
                     </div>
                  )}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};
