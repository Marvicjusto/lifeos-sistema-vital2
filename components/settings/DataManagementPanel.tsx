
import React, { useState } from 'react';
import { Cpu, Download, Upload } from 'lucide-react';
import { GameState } from '../../types';

interface DataManagementPanelProps {
  appState: GameState;
  onImportState: (data: any) => void;
}

export const DataManagementPanel: React.FC<DataManagementPanelProps> = ({ appState, onImportState }) => {
  const [importText, setImportText] = useState('');
  const [copyStatus, setCopyStatus] = useState<'IDLE' | 'COPIED'>('IDLE');

  const handleExport = () => {
     const jsonStr = JSON.stringify(appState, null, 2);
     navigator.clipboard.writeText(jsonStr);
     setCopyStatus('COPIED');
     setTimeout(() => setCopyStatus('IDLE'), 2000);
  };

  const handleImport = () => {
     try {
        if (!importText.trim()) return;
        const data = JSON.parse(importText);
        onImportState(data);
        setImportText('');
        alert("SISTEMA RESTAURADO COMPLETAMENTE");
     } catch (e) {
        console.error(e);
        alert("ERROR CRÍTICO: La estructura JSON es inválida o está corrupta. Verifica que copiaste todo el texto.");
     }
  };

  const handleCopyPrompt = () => {
     const prompt = `ACT AS A LIFEOS SYSTEM ADMINISTRATOR. I will provide you with a JSON state of my life management system. Analyze the data and provide strategic advice. Here is the JSON: ${JSON.stringify(appState)}`;
     navigator.clipboard.writeText(prompt);
     alert("PROTOCOLO NEURAL COPIADO.");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                <div className="p-3 bg-slate-800 rounded-xl text-white"><Cpu className="w-6 h-6" /></div>
                <div>
                    <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Enlace Neural</h2>
                    <p className="text-xs text-slate-400 font-medium">Gestión de datos crudos del sistema.</p>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
                <button onClick={handleExport} className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-3 hover:bg-indigo-50 hover:border-indigo-200 transition-all group">
                    <Download className={`w-8 h-8 text-slate-400 group-hover:text-indigo-500 transition-colors ${copyStatus === 'COPIED' ? 'text-emerald-500' : ''}`} />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-600">{copyStatus === 'COPIED' ? '¡COPIADO!' : 'EXPORTAR JSON'}</span>
                </button>
                <button onClick={handleCopyPrompt} className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-3 hover:bg-indigo-50 hover:border-indigo-200 transition-all group">
                    <BotIcon className="w-8 h-8 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-600">PROMPT IA</span>
                </button>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Inyección de Datos (Pegar JSON)</label>
                    <textarea 
                        value={importText}
                        onChange={e => setImportText(e.target.value)}
                        className="w-full h-40 p-4 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl border border-slate-700 focus:border-emerald-500 outline-none resize-none"
                        placeholder='{ "state": ... }'
                    />
                </div>
                <button 
                    onClick={handleImport}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl shadow-lg flex items-center justify-center gap-2 uppercase text-xs tracking-widest active:scale-95 transition-transform"
                >
                    <Upload className="w-4 h-4" /> Restaurar Sistema
                </button>
            </div>
        </div>
    </div>
  );
};

const BotIcon = ({ className }: { className?: string }) => (
   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
);
