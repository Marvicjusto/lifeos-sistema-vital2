
import React, { useState } from 'react';
import { Eye, X } from 'lucide-react';
import { LifeGameHook } from '../../../hooks/useLifeGame';
import { AriaInsightBadge } from '../../aria/AriaInsightBadge';
import { buildOraclePrompt } from '../../../services/ariaPrompts';
import { callClaude, isClaudeConfigured } from '../../../services/claudeService';

interface OracleModalProps {
  isOpen: boolean;
  onClose: () => void;
  freeCash: number;
  game?: LifeGameHook;
}

export const OracleModal: React.FC<OracleModalProps> = ({ isOpen, onClose, freeCash, game }) => {
  const [wishlistPrice, setWishlistPrice] = useState('');
  const [oracleResult, setOracleResult] = useState<'ALLOW'|'DENY'|null>(null);
  const [ariaInsight, setAriaInsight] = useState<string | null>(null);
  const [ariaLoading, setAriaLoading] = useState(false);
  const [ariaError, setAriaError] = useState<string | null>(null);

  const handleCheckOracle = async () => {
     const price = parseFloat(wishlistPrice);
     if (!price) return;
     setOracleResult(price <= freeCash ? 'ALLOW' : 'DENY');
     setAriaInsight(null);
     setAriaError(null);

     if (game && isClaudeConfigured()) {
       setAriaLoading(true);
       try {
         const prompt = buildOraclePrompt({ wishlistPrice: price, freeCash, state: game.state });
         const reply = await callClaude({ systemPrompt: prompt, userMessage: 'Analiza si debo hacer esta compra.', maxTokens: 300 });
         setAriaInsight(reply);
       } catch (err: any) {
         setAriaError(err?.message || 'Error al analizar');
       } finally {
         setAriaLoading(false);
       }
     }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div className="relative w-full max-w-sm animate-[pop_0.2s_ease-out]" onClick={e => e.stopPropagation()}>
         <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-purple-600 p-4 rounded-full shadow-xl shadow-purple-500/30 border-4 border-white z-20">
            <Eye className="w-8 h-8 text-white" />
         </div>
         <div className="bg-white rounded-3xl pt-12 pb-8 px-8 shadow-2xl overflow-hidden relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-300 hover:text-slate-500"><X className="w-5 h-5" /></button>
            <div className="text-center mb-8">
               <h3 className="text-xl font-black text-purple-900 uppercase tracking-tight">El Oráculo Financiero</h3>
               <p className="text-xs text-slate-500 mt-1 font-medium">Consulta si puedes permitirte un deseo.</p>
            </div>
            <div className="mb-8">
               <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block tracking-wider">Precio del Deseo</label>
               <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-purple-400 text-lg">RD$</span>
                  <input 
                     type="number" 
                     autoFocus 
                     className="w-full bg-purple-50 border border-purple-100 rounded-2xl py-4 pl-14 pr-4 text-2xl font-black text-purple-900 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all placeholder:text-purple-200" 
                     placeholder="0.00"
                     value={wishlistPrice} 
                     onChange={e => setWishlistPrice(e.target.value)} 
                  />
               </div>
            </div>
            {oracleResult && (
               <div className="mb-3">
                 <div className={`p-4 rounded-2xl text-center border-2 animate-fade-in ${oracleResult === 'ALLOW' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                   <div className="text-sm font-black uppercase mb-1 tracking-widest">{oracleResult === 'ALLOW' ? 'APROBADO' : 'DENEGADO'}</div>
                   <p className="text-xs opacity-80 font-medium leading-tight">{oracleResult === 'ALLOW' ? 'Tienes capital libre suficiente. Procede con sabiduría.' : 'No tienes suficiente capital libre real. Riesgo de déficit.'}</p>
                 </div>
                 <AriaInsightBadge insight={ariaInsight} isLoading={ariaLoading} error={ariaError} title="Análisis ARIA" />
               </div>
            )}
            <button
               onClick={handleCheckOracle}
               className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl shadow-lg shadow-purple-200 active:scale-95 transition-all uppercase text-xs tracking-widest flex items-center justify-center gap-2"
            >
               <Eye className="w-4 h-4" /> Consultar al Oráculo
            </button>
         </div>
      </div>
    </div>
  );
};
