import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Trash2, Key, Eye, EyeOff, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { LifeGameHook } from '../../hooks/useLifeGame';
import {
  getClaudeApiKey,
  setClaudeApiKey,
  clearClaudeApiKey,
  isClaudeConfigured,
  callClaudeChat,
  ChatMessage,
} from '../../services/claudeService';
import { buildCoachSystemPrompt } from '../../services/ariaPrompts';
import { SoundService } from '../../services/soundService';

const LS_HISTORY_KEY = 'ARIA_CHAT_HISTORY';
const MAX_HISTORY = 50;
const MAX_CONTEXT_MSGS = 20;

interface AriaMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

const QUICK_CHIPS = [
  '¿Cómo voy hoy?',
  '¿Qué priorizo ahora?',
  'Análisis financiero',
  'Dame motivación',
];

interface AriaChatPanelProps {
  game: LifeGameHook;
  dailyProgress: number;
}

export const AriaChatPanel: React.FC<AriaChatPanelProps> = ({ game, dailyProgress }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AriaMessage[]>(() => {
    try {
      const saved = localStorage.getItem(LS_HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKeyState] = useState(() => getClaudeApiKey());
  const [showKeySection, setShowKeySection] = useState(false);
  const [showKeyValue, setShowKeyValue] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [configured, setConfigured] = useState(() => isClaudeConfigured());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const limited = messages.slice(-MAX_HISTORY);
    localStorage.setItem(LS_HISTORY_KEY, JSON.stringify(limited));
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [isOpen, messages]);

  const buildSystemPrompt = useCallback(() => {
    return buildCoachSystemPrompt({
      state: game.state,
      habits: game.habits,
      dailyProgress,
      calculateIdentityGain: game.calculateIdentityGain,
      dailyIncome: game.dailyFinancials.income,
      dailyExpense: game.dailyFinancials.expense,
    });
  }, [game, dailyProgress]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    if (!configured) {
      setShowKeySection(true);
      setError('Configura tu API key de Claude primero.');
      return;
    }

    const userMsg: AriaMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setError(null);
    SoundService.play('CLICK');

    try {
      // Construir contexto de conversación (últimos N mensajes)
      const contextMsgs: ChatMessage[] = messages
        .slice(-MAX_CONTEXT_MSGS)
        .map(m => ({ role: m.role, content: m.content }));
      contextMsgs.push({ role: 'user', content: trimmed });

      const systemPrompt = buildSystemPrompt();
      const reply = await callClaudeChat(contextMsgs, systemPrompt, 800);

      const assistantMsg: AriaMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      SoundService.play('SUCCESS');
    } catch (err: any) {
      setError(err?.message || 'Error al contactar a ARIA. Verifica tu API key.');
      SoundService.play('DAMAGE');
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleSaveKey = () => {
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    setClaudeApiKey(trimmed);
    setApiKeyState(trimmed);
    setConfigured(true);
    setKeyInput('');
    setShowKeySection(false);
    setError(null);
    SoundService.play('SUCCESS');
  };

  const handleClearKey = () => {
    clearClaudeApiKey();
    setApiKeyState('');
    setConfigured(false);
    SoundService.play('CLICK');
  };

  const handleClearHistory = () => {
    setMessages([]);
    localStorage.removeItem(LS_HISTORY_KEY);
    SoundService.play('CLICK');
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      {/* Botón flotante */}
      <motion.button
        onClick={() => { setIsOpen(true); SoundService.play('CLICK'); }}
        className="fixed bottom-8 left-8 z-[999] flex items-center gap-2 px-4 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white shadow-xl shadow-violet-900/40 border border-violet-400/30 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title="Abrir ARIA — AI Coach"
      >
        <Sparkles className="w-4 h-4" />
        <span className="text-xs font-black tracking-widest uppercase">ARIA</span>
        {!configured && (
          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
        )}
      </motion.button>

      {/* Panel de chat */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Panel */}
            <motion.div
              className="fixed right-0 top-0 bottom-0 z-[1001] w-full max-w-[420px] flex flex-col bg-[#0d1117] border-l border-violet-500/20 shadow-2xl"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-violet-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white tracking-wider">ARIA</span>
                      <span className="text-[9px] font-mono text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded uppercase tracking-wider">Claude Haiku</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${configured ? 'bg-emerald-400' : 'bg-red-400 animate-pulse'}`} />
                      <span className="text-[10px] text-slate-500">{configured ? 'Conectada' : 'Sin API key'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setShowKeySection(v => !v)}
                    className="p-2 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-slate-800 transition-colors"
                    title="Configurar API key"
                  >
                    <Key className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleClearHistory}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    title="Limpiar conversación"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sección de API Key */}
              <AnimatePresence>
                {showKeySection && (
                  <motion.div
                    className="px-5 py-4 border-b border-slate-800 bg-slate-900/50 flex-shrink-0"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                  >
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-3">API Key de Claude</p>
                    {configured ? (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-800 rounded-xl px-3 py-2 font-mono text-xs text-emerald-400 truncate">
                          {showKeyValue ? apiKey : `sk-ant-${'•'.repeat(20)}`}
                        </div>
                        <button onClick={() => setShowKeyValue(v => !v)} className="p-2 text-slate-500 hover:text-white">
                          {showKeyValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={handleClearKey}
                          className="px-3 py-2 bg-red-900/30 text-red-400 rounded-xl text-xs font-bold hover:bg-red-900/50 transition-colors"
                        >
                          Quitar
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="password"
                          placeholder="sk-ant-api..."
                          value={keyInput}
                          onChange={e => setKeyInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleSaveKey()}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-violet-500"
                        />
                        <button
                          onClick={handleSaveKey}
                          className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Guardar
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Mensajes */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar">
                {messages.length === 0 && (
                  <div className="text-center py-12">
                    <Sparkles className="w-8 h-8 text-violet-500/50 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm font-medium">Hola, soy ARIA</p>
                    <p className="text-slate-600 text-xs mt-1">Tu coach de vida con acceso a todo tu sistema.</p>
                    {!configured && (
                      <button
                        onClick={() => setShowKeySection(true)}
                        className="mt-4 px-4 py-2 bg-violet-900/40 text-violet-400 rounded-xl text-xs font-bold border border-violet-500/20 hover:bg-violet-900/60 transition-colors"
                      >
                        Configurar API key para activarme
                      </button>
                    )}
                  </div>
                )}

                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-violet-600 text-white rounded-br-sm'
                          : 'bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700/50'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Sparkles className="w-3 h-3 text-violet-400" />
                          <span className="text-[9px] font-black text-violet-400 uppercase tracking-wider">ARIA</span>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      <p className={`text-[9px] mt-1.5 ${msg.role === 'user' ? 'text-violet-300/70' : 'text-slate-600'}`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800 border border-slate-700/50 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                      <span className="text-xs text-slate-500">ARIA está pensando...</span>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-900/20 border border-red-500/20 rounded-xl px-4 py-3 text-xs text-red-400">
                    {error}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick action chips */}
              <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
                {QUICK_CHIPS.map(chip => (
                  <button
                    key={chip}
                    onClick={() => sendMessage(chip)}
                    disabled={isLoading}
                    className="flex-shrink-0 px-3 py-1.5 bg-slate-800 hover:bg-violet-900/40 text-slate-400 hover:text-violet-300 border border-slate-700 hover:border-violet-500/40 rounded-xl text-[11px] font-medium transition-all disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="px-4 pb-5 pt-2 flex-shrink-0">
                <div className="flex items-end gap-2 bg-slate-800/80 border border-slate-700 rounded-2xl px-4 py-3 focus-within:border-violet-500/50 transition-colors">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={configured ? 'Pregunta a ARIA... (Enter para enviar)' : 'Configura la API key primero'}
                    disabled={!configured || isLoading}
                    rows={1}
                    className="flex-1 bg-transparent text-sm text-white placeholder-slate-600 focus:outline-none resize-none no-scrollbar"
                    style={{ maxHeight: '120px' }}
                  />
                  <button
                    onClick={() => sendMessage(input)}
                    disabled={!configured || isLoading || !input.trim()}
                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
