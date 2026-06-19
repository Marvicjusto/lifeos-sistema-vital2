import React, { useState, useEffect } from 'react';
import { X, Sparkles, AlertCircle, Plus, Check, Play, Clock, ChevronDown, Key } from 'lucide-react';
import { SimpleTaskBlock, TaskCategoryDef } from '../../types';
import { parseTaskPromptWithAI, parseTaskPromptOffline, AIPlanResult } from '../../services/geminiService';
import { callClaudeJSON, getClaudeApiKey, setClaudeApiKey, isClaudeConfigured } from '../../services/claudeService';
import { buildTaskPlannerPrompt } from '../../services/ariaPrompts';
import { SoundService } from '../../services/soundService';

interface AITaskPlannerProps {
  isOpen: boolean;
  onClose: () => void;
  existingBlocks: SimpleTaskBlock[];
  categories: TaskCategoryDef[];
  onCreatePlan: (plan: AIPlanResult) => void;
}

export const AITaskPlanner: React.FC<AITaskPlannerProps> = ({
  isOpen,
  onClose,
  existingBlocks,
  categories,
  onCreatePlan
}) => {
  const [prompt, setPrompt] = useState('');
  const [aiProvider, setAiProvider] = useState<'gemini' | 'claude'>(() =>
    (localStorage.getItem('AI_PLANNER_PROVIDER') as 'gemini' | 'claude') || 'gemini'
  );
  const [apiKey, setApiKey] = useState(() => {
    const saved = localStorage.getItem('GEMINI_CUSTOM_API_KEY');
    if (saved) return saved;
    const envKey = (process.env.GEMINI_API_KEY || '').trim();
    return envKey === 'PLACEHOLDER_API_KEY' ? '' : envKey;
  });
  const [claudeKey, setClaudeKey] = useState(() => getClaudeApiKey());

  const [showKeyInput, setShowKeyInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewPlan, setPreviewPlan] = useState<AIPlanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleProviderChange = (p: 'gemini' | 'claude') => {
    setAiProvider(p);
    localStorage.setItem('AI_PLANNER_PROVIDER', p);
    SoundService.play('CLICK');
  };

  const handleSaveClaudeKey = (val: string) => {
    setClaudeKey(val);
    setClaudeApiKey(val);
    SoundService.play('SUCCESS');
  };

  useEffect(() => {
    if (isOpen) {
      SoundService.play('CLICK');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveApiKey = (val: string) => {
    setApiKey(val);
    localStorage.setItem('GEMINI_CUSTOM_API_KEY', val);
    SoundService.play('SUCCESS');
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    SoundService.play('CLICK');

    try {
      let result: AIPlanResult;

      if (aiProvider === 'claude') {
        if (!isClaudeConfigured()) {
          // Fallback offline si no hay key de Claude
          result = parseTaskPromptOffline(prompt, existingBlocks, categories);
        } else {
          const existingBlockTitles = existingBlocks.map(b => b.title).join(', ');
          const categoryNames = categories.map(c => c.label).join(', ');
          const systemPrompt = buildTaskPlannerPrompt({ existingBlockTitles, categoryNames });
          result = await callClaudeJSON<AIPlanResult>({
            systemPrompt,
            userMessage: prompt,
            maxTokens: 2048,
          });
        }
      } else {
        result = await parseTaskPromptWithAI(prompt, existingBlocks, categories, apiKey);
      }

      setPreviewPlan(result);
      SoundService.play('SUCCESS');
    } catch (err: any) {
      setError(err?.message || 'Error al procesar la solicitud con IA. Inténtalo de nuevo.');
      SoundService.play('DAMAGE');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!previewPlan) return;
    onCreatePlan(previewPlan);
    SoundService.play('SUCCESS');
    setPrompt('');
    setPreviewPlan(null);
    onClose();
  };

  const isGeminiOffline = !apiKey || apiKey === 'PLACEHOLDER_API_KEY';
  const isClaudeOffline = !isClaudeConfigured();
  const isUsingOffline = aiProvider === 'gemini' ? isGeminiOffline : isClaudeOffline;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[32px] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-pop"
        onClick={e => e.stopPropagation()}
      >
        {/* Glow Header */}
        <div className="absolute top-0 left-0 w-full h-[6px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-500" />
        
        {/* Header */}
        <div className="p-6 pb-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Sparkles className="w-5 h-5 text-white animate-[pulse_2s_infinite]" />
            </div>
            <div>
              <h2 className="text-base font-black text-white uppercase tracking-widest">Planificador Táctico con IA</h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Divide, organiza y agenda tus tareas con un solo prompt</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {/* Provider toggle + API Key config */}
          <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 space-y-3">
            {/* Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Proveedor IA</span>
              </div>
              <div className="flex rounded-xl overflow-hidden border border-slate-800 text-[10px] font-black uppercase tracking-widest">
                <button
                  onClick={() => handleProviderChange('gemini')}
                  className={`px-3 py-1.5 transition-colors ${aiProvider === 'gemini' ? 'bg-amber-500 text-black' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
                >
                  Gemini
                </button>
                <button
                  onClick={() => handleProviderChange('claude')}
                  className={`px-3 py-1.5 transition-colors ${aiProvider === 'claude' ? 'bg-violet-500 text-white' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
                >
                  Claude
                </button>
              </div>
            </div>

            {/* Status + config toggle */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                {isUsingOffline
                  ? 'Modo: NLP Local (Offline)'
                  : aiProvider === 'gemini'
                    ? 'Modo: Gemini 2.5 Flash (Activo)'
                    : 'Modo: Claude Haiku (Activo)'}
              </span>
              <button
                onClick={() => setShowKeyInput(!showKeyInput)}
                className="text-[9px] font-black uppercase tracking-widest text-violet-400 hover:text-violet-300 transition-colors"
              >
                {showKeyInput ? 'Ocultar' : 'API Key'}
              </button>
            </div>

            {showKeyInput && (
              <div className="animate-fade-in space-y-2">
                {aiProvider === 'gemini' ? (
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="Gemini API Key..."
                      value={apiKey}
                      onChange={e => handleSaveApiKey(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono outline-none focus:border-amber-500 transition-all placeholder:text-slate-600"
                    />
                    {apiKey && (
                      <button
                        onClick={() => handleSaveApiKey('')}
                        className="px-3 bg-red-950 hover:bg-red-900 border border-red-900 text-red-400 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors"
                      >
                        Borrar
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="Claude API Key (sk-ant-...)..."
                      value={claudeKey}
                      onChange={e => handleSaveClaudeKey(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono outline-none focus:border-violet-500 transition-all placeholder:text-slate-600"
                    />
                    {claudeKey && (
                      <button
                        onClick={() => handleSaveClaudeKey('')}
                        className="px-3 bg-red-950 hover:bg-red-900 border border-red-900 text-red-400 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors"
                      >
                        Borrar
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {isUsingOffline && (
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">
                * Sin API Key. Usando NLP heurístico local (sin conexión, sin costo).
              </p>
            )}
          </div>

          {!previewPlan ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">¿Qué planeas hacer hoy?</label>
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Ej: Tengo que hacer X hoy a las 5pm y luego Y que pertenece a la categoría CREATIVO. Para la web de Prestamosbumba, necesito diseñar el mockup (Fase 1) y luego programar las APIs (Fase 2)..."
                  className="w-full h-40 p-4 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-violet-500 rounded-2xl text-xs font-bold text-white outline-none transition-all placeholder:text-slate-600 resize-none leading-relaxed"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-950/50 border border-red-900/50 rounded-xl flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <span className="text-xs font-bold text-red-400 leading-normal">{error}</span>
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="w-full h-12 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 hover:opacity-95 disabled:opacity-30 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-fuchsia-500/10 flex items-center justify-center gap-2.5 transition-all"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Procesando con Inteligencia...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analizar Plan y Crear Estructura
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vista Previa del Plan Propuesto</span>
                  <button 
                    onClick={() => { setPreviewPlan(null); SoundService.play('CLICK'); }}
                    className="text-[9px] font-black uppercase text-rose-400 hover:text-rose-300 tracking-widest"
                  >
                    Volver a Editar
                  </button>
                </div>

                <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                  {/* Task Blocks */}
                  {previewPlan.blocks.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Listas y Tácticas a Crear</h4>
                      {previewPlan.blocks.map((block, bIdx) => (
                        <div key={bIdx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-white uppercase tracking-wider">{block.title}</span>
                            <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full border border-slate-700">
                              {block.category}
                            </span>
                          </div>
                          
                          {block.tasks.length > 0 && (
                            <div className="space-y-1 pl-2 border-l border-slate-800">
                              {block.tasks.map((t, tIdx) => (
                                <div key={tIdx} className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                  <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                                  <span>{t.text}</span>
                                  {t.priorityType && (
                                    <span className={`text-[8px] font-black uppercase tracking-wider px-1 py-0.2 rounded ${t.priorityType === 'URGENT' ? 'bg-red-950 border border-red-900 text-red-400' : 'bg-amber-950 border border-amber-900 text-amber-400'}`}>
                                      {t.priorityType === 'URGENT' ? 'Urgente' : 'Importante'}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {block.stages && block.stages.length > 0 && (
                            <div className="space-y-2 pl-2 border-l border-slate-800">
                              {block.stages.map((stage, sIdx) => (
                                <div key={sIdx} className="bg-slate-950 border border-slate-800/80 rounded-lg p-2 space-y-1">
                                  <div className="text-[10px] font-black text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
                                    <span>{stage.emoji || '📋'}</span>
                                    <span>{stage.name}</span>
                                    <span className="text-slate-600">({stage.allocatedHours}h)</span>
                                  </div>
                                  <div className="space-y-0.5 pl-3">
                                    {stage.tasks.map((st, stIdx) => (
                                      <div key={stIdx} className="text-[10px] font-bold text-slate-500">
                                        • {st.text}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Agenda items */}
                  {previewPlan.agendaItems.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Tareas a Programar en la Agenda</h4>
                      <div className="space-y-1.5">
                        {previewPlan.agendaItems.map((item, aIdx) => (
                          <div key={aIdx} className="bg-slate-900 border border-slate-800/60 rounded-xl p-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-black text-white truncate">{item.taskText}</p>
                              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider truncate">{item.blockTitle}</p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 text-[10px] font-black text-amber-500 font-mono">
                              <Clock className="w-3 h-3 text-amber-500/80" />
                              <span>{item.startTime} – {item.endTime}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleConfirm}
                  className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/10 flex items-center justify-center gap-2.5 transition-all"
                >
                  <Check className="w-4 h-4" />
                  Cargar Plan al Sistema
                </button>
                <button
                  onClick={() => { setPreviewPlan(null); SoundService.play('CLICK'); }}
                  className="px-6 h-12 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl font-black uppercase text-xs tracking-widest transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
