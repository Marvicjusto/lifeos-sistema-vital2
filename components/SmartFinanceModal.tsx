
import React, { useState, useEffect } from 'react';
import { X, ArrowRight, TrendingDown, TrendingUp, Plus, Coffee, Car, Home, Zap, Smartphone, ShoppingBag, Gift, Heart, Shield, Briefcase, Gem, GraduationCap, Plane, CreditCard, Banknote, Music, Tv, Dumbbell, Stethoscope, Utensils, Wifi, Fuel, ShoppingCart, Tag, AlertTriangle, Skull } from 'lucide-react';
import { FinanceCategory } from '../types';
import { SoundService } from '../services/soundService';

interface SmartFinanceModalProps {
  fixedCosts: number;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (amount: number, sourceLabel: string, type: 'INCOME' | 'EXPENSE', priority?: 'HIGH' | 'MEDIUM' | 'LOW') => void;
  categories: FinanceCategory[];
  onAddCategory: (label: string, iconKey: string, color: string, type: 'INCOME' | 'EXPENSE') => void;
}

// Icon Mapping for rendering dynamic icons
const ICON_MAP: {[key: string]: React.ElementType} = {
  Coffee, Car, Home, Zap, Smartphone, ShoppingBag, Gift, Heart, Shield, Briefcase, 
  Gem, GraduationCap, Plane, CreditCard, Banknote, Music, Tv, Dumbbell, Stethoscope, 
  Utensils, Wifi, Fuel, ShoppingCart, Tag
};

const AVAILABLE_COLORS = [
  { label: 'Emerald', value: 'emerald', class: 'bg-emerald-500' },
  { label: 'Blue', value: 'blue', class: 'bg-blue-500' },
  { label: 'Indigo', value: 'indigo', class: 'bg-indigo-500' },
  { label: 'Purple', value: 'purple', class: 'bg-purple-500' },
  { label: 'Pink', value: 'pink', class: 'bg-pink-500' },
  { label: 'Red', value: 'red', class: 'bg-red-500' },
  { label: 'Orange', value: 'orange', class: 'bg-orange-500' },
  { label: 'Amber', value: 'amber', class: 'bg-amber-500' },
];

export const SmartFinanceModal: React.FC<SmartFinanceModalProps> = ({ fixedCosts, isOpen, onClose, onSubmit, categories, onAddCategory }) => {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  
  // Custom Category State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Tag');
  const [newCatColor, setNewCatColor] = useState('blue');

  // Priority State
  const [priority, setPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('MEDIUM');

  // Threat Detection State
  const [isLoanDetected, setIsLoanDetected] = useState(false);

  useEffect(() => {
     if (type === 'INCOME' && selectedCategoryId) {
        const cat = categories.find(c => c.id === selectedCategoryId);
        if (cat && (cat.label.toLowerCase().includes('prestamo') || cat.label.toLowerCase().includes('préstamo'))) {
           setIsLoanDetected(true);
        } else {
           setIsLoanDetected(false);
        }
     } else {
        setIsLoanDetected(false);
     }
  }, [selectedCategoryId, type, categories]);

  if (!isOpen) return null;

  const filteredCategories = categories.filter(c => c.type === type);

  const handleSubmit = () => {
    if (!amount || !selectedCategoryId) {
       if(!selectedCategoryId) alert("Selecciona una categoría.");
       return;
    }
    
    const cat = categories.find(c => c.id === selectedCategoryId);
    
    // Play Sound Effect
    if (type === 'INCOME') {
      SoundService.play('CASH');
    } else {
      SoundService.play('DAMAGE'); 
    }

    onSubmit(parseFloat(amount), cat?.label || 'General', type, type === 'EXPENSE' ? priority : undefined);
    setAmount('');
    setSelectedCategoryId(null);
    setPriority('MEDIUM'); // Reset
    onClose();
  };

  const handleCreateCategory = () => {
     if(newCatLabel) {
        onAddCategory(newCatLabel, newCatIcon, newCatColor, type);
        setIsAddingCategory(false);
        setNewCatLabel('');
        setNewCatIcon('Tag');
     }
  };

  const grossAmount = parseFloat(amount) || 0;
  const netAmount = Math.max(0, grossAmount - fixedCosts);

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in" onClick={onClose}>
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-[pop_0.3s_ease-out] relative" onClick={e => e.stopPropagation()}>
        
        {/* Header Toggle */}
        <div className="flex border-b border-slate-100">
           <button 
             onClick={() => { setType('INCOME'); setSelectedCategoryId(null); setIsAddingCategory(false); }}
             className={`flex-1 p-5 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${type === 'INCOME' ? 'bg-emerald-50 text-emerald-600 border-b-4 border-emerald-500' : 'bg-white text-slate-400 hover:bg-slate-50 border-b-4 border-transparent'}`}
           >
             <TrendingUp className="w-4 h-4" /> Ingreso
           </button>
           <button 
             onClick={() => { setType('EXPENSE'); setSelectedCategoryId(null); setIsAddingCategory(false); }}
             className={`flex-1 p-5 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${type === 'EXPENSE' ? 'bg-red-50 text-red-600 border-b-4 border-red-500' : 'bg-white text-slate-400 hover:bg-slate-50 border-b-4 border-transparent'}`}
           >
             <TrendingDown className="w-4 h-4" /> Gasto
           </button>
        </div>

        <div className="p-6 md:p-8 space-y-6 relative max-h-[80vh] overflow-y-auto custom-scrollbar">
          <button onClick={onClose} className="absolute right-4 top-0 text-slate-300 hover:text-slate-500 p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>

          {/* Amount Input */}
          <div className="text-center">
             <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block tracking-widest">
               {type === 'INCOME' ? 'Capital Entrante' : 'Capital Saliente'}
             </label>
             <div className="relative inline-block w-full">
               <span className={`absolute left-8 top-1/2 -translate-y-1/2 font-black text-2xl ${type === 'INCOME' ? 'text-emerald-300' : 'text-red-300'}`}>RD$</span>
               <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-20 pr-4 py-6 text-5xl font-black text-slate-800 text-center focus:outline-none focus:ring-4 transition-all ${type === 'INCOME' ? 'focus:ring-emerald-100 focus:border-emerald-200' : 'focus:ring-red-100 focus:border-red-200'}`}
                  placeholder="0"
                  autoFocus
               />
             </div>
          </div>

          {/* PRIORITY SELECTOR (EXPENSE ONLY) */}
          {type === 'EXPENSE' && (
             <div className="animate-fade-in bg-slate-50 p-2 rounded-xl border border-slate-100">
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block tracking-wider text-center">Nivel de Impacto</label>
                <div className="flex gap-2">
                   <button onClick={() => setPriority('LOW')} className={`flex-1 py-3 rounded-lg text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1 ${priority === 'LOW' ? 'bg-white text-blue-500 shadow-md border border-blue-100' : 'text-slate-400 hover:bg-white/50'}`}>
                      <Coffee className="w-4 h-4" /> Trivial
                   </button>
                   <button onClick={() => setPriority('MEDIUM')} className={`flex-1 py-3 rounded-lg text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1 ${priority === 'MEDIUM' ? 'bg-white text-amber-500 shadow-md border border-amber-100' : 'text-slate-400 hover:bg-white/50'}`}>
                      <Tag className="w-4 h-4" /> Estándar
                   </button>
                   <button onClick={() => setPriority('HIGH')} className={`flex-1 py-3 rounded-lg text-[10px] font-bold uppercase transition-all flex flex-col items-center gap-1 ${priority === 'HIGH' ? 'bg-white text-red-500 shadow-md border border-red-100' : 'text-slate-400 hover:bg-white/50'}`}>
                      <AlertTriangle className="w-4 h-4" /> Crítico
                   </button>
                </div>
             </div>
          )}

          {/* Category Selection */}
          <div>
            <div className="flex justify-between items-end mb-3">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                 {type === 'INCOME' ? 'Fuente de Ingreso' : 'Categoría de Gasto'}
               </label>
               {!isAddingCategory && (
                  <button onClick={() => setIsAddingCategory(true)} className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-1 rounded hover:bg-indigo-100 transition-colors flex items-center gap-1">
                     <Plus className="w-3 h-3" /> Nueva
                  </button>
               )}
            </div>
            
            {isAddingCategory ? (
               <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 animate-fade-in space-y-4">
                  <div>
                     <label className="text-[10px] font-bold text-slate-400 uppercase">Etiqueta</label>
                     <input 
                        className="w-full bg-white border border-slate-300 rounded-xl p-3 text-sm font-bold mt-1 outline-none focus:border-indigo-500"
                        placeholder={type === 'INCOME' ? "Ej: Venta de Garage" : "Ej: Suscripciones"}
                        value={newCatLabel}
                        onChange={e => setNewCatLabel(e.target.value)}
                        autoFocus
                     />
                  </div>
                  
                  <div>
                     <label className="text-[10px] font-bold text-slate-400 uppercase">Icono</label>
                     <div className="grid grid-cols-6 gap-2 mt-1 max-h-32 overflow-y-auto custom-scrollbar p-1">
                        {Object.keys(ICON_MAP).map(key => {
                           const Icon = ICON_MAP[key];
                           return (
                              <button 
                                 key={key} 
                                 onClick={() => setNewCatIcon(key)}
                                 className={`p-2 rounded-lg flex items-center justify-center transition-all ${newCatIcon === key ? 'bg-slate-800 text-white shadow-lg scale-110' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-100'}`}
                              >
                                 <Icon className="w-4 h-4" />
                              </button>
                           );
                        })}
                     </div>
                  </div>

                  <div>
                     <label className="text-[10px] font-bold text-slate-400 uppercase">Color</label>
                     <div className="flex gap-2 mt-1 overflow-x-auto pb-2">
                        {AVAILABLE_COLORS.map(c => (
                           <button 
                              key={c.value}
                              onClick={() => setNewCatColor(c.value)}
                              className={`w-8 h-8 rounded-full ${c.class} transition-transform shrink-0 ${newCatColor === c.value ? 'scale-110 ring-2 ring-offset-2 ring-slate-300 shadow-md' : 'opacity-60 hover:opacity-100'}`}
                           />
                        ))}
                     </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                     <button onClick={() => setIsAddingCategory(false)} className="px-4 bg-slate-200 text-slate-500 rounded-xl font-bold text-xs hover:bg-slate-300 transition-colors">Cancelar</button>
                     <button onClick={handleCreateCategory} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl font-bold text-xs transition-colors shadow-lg">Crear Categoría</button>
                  </div>
               </div>
            ) : (
               <div className="grid grid-cols-3 gap-3 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                  {filteredCategories.map(cat => {
                     const Icon = ICON_MAP[cat.iconKey] || Tag;
                     // Safe color mapping classes (tailwind safeguard)
                     const bgClass = `bg-${cat.color}-50`;
                     const borderClass = `border-${cat.color}-200`;
                     const textClass = `text-${cat.color}-600`;
                     const ringClass = `ring-${cat.color}-200`;

                     const isSelected = selectedCategoryId === cat.id;

                     return (
                        <button 
                           key={cat.id}
                           onClick={() => setSelectedCategoryId(cat.id)}
                           className={`py-3 px-2 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all 
                              ${isSelected
                                 ? `${bgClass} border-${cat.color}-500 ${textClass} ring-2 ${ringClass} shadow-md scale-[1.02]` 
                                 : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-600'
                              }`}
                        >
                           <Icon className={`w-5 h-5 ${isSelected ? 'scale-110' : 'text-slate-300'}`} />
                           <span className="truncate w-full text-center leading-tight">{cat.label}</span>
                        </button>
                     );
                  })}
                  {filteredCategories.length === 0 && (
                     <div className="col-span-3 text-center py-8 text-slate-400 text-xs italic border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                        No hay categorías. Crea una.
                     </div>
                  )}
               </div>
            )}
          </div>

          {/* LOAN WARNING */}
          {isLoanDetected && (
             <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-start gap-3 animate-pulse">
                <div className="bg-red-100 p-2 rounded-full"><Skull className="w-5 h-5 text-red-600"/></div>
                <div>
                   <h4 className="text-red-700 font-black text-xs uppercase mb-1">Amenaza Financiera Detectada</h4>
                   <p className="text-[10px] text-red-600/80 font-medium leading-tight">Este ingreso se registrará automáticamente como una <strong>DEUDA</strong> en el sistema táctico.</p>
                </div>
             </div>
          )}

          {/* EXPENSE WARNING */}
          {type === 'EXPENSE' && (
             <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-slate-500 text-xs text-center font-medium flex items-center justify-center gap-2">
               <TrendingDown className="w-4 h-4" /> Se restará de tu patrimonio neto.
             </div>
          )}

          <button 
            onClick={handleSubmit}
            disabled={!amount || !selectedCategoryId}
            className={`w-full text-white py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl transition-all active:scale-95 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
              ${type === 'INCOME' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200' : 'bg-red-500 hover:bg-red-600 shadow-red-200'}
            `}
          >
            {type === 'INCOME' ? 'PROCESAR INGRESO' : 'REGISTRAR GASTO'} <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
