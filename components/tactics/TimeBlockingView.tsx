
import React, { useState, useEffect } from 'react';
import {
  Sun, Clock, LayoutDashboard, Plus, X, Check, Briefcase,
  Tag, Home, Wifi, Zap, Droplets, Smartphone, Music, Shield,
  Car, Heart, Coffee, ShoppingBag, Gamepad, Tv, Dumbbell,
  Book, CreditCard, Landmark, Plane, Shirt, Gift,
  Play, Pause, Repeat, CalendarDays, AlertTriangle, Layers,
  Bookmark, Trash2, Settings, Flag, ChevronUp, ChevronDown
} from 'lucide-react';
import {
  SimpleTaskBlock, ScheduledTask, VigorWindow, TaskPreset, RecurrenceConfig
} from '../../types';
import { extractEmoji } from '../../services/geminiService';


const ICONS: { [key: string]: React.ElementType } = {
  Tag, Home, Wifi, Zap, Droplets, Smartphone, Music, Shield,
  Car, Heart, Coffee, ShoppingBag, Gamepad, Tv, Dumbbell,
  Book, Briefcase, CreditCard, Landmark, Plane, Shirt, Gift
};

const DAYS_SHORT = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

interface TimeBlockingViewProps {
  blocks: SimpleTaskBlock[];
  timeAgenda: ScheduledTask[];
  currentHour: number;
  vigorWindows: VigorWindow[];
  taskPresets?: TaskPreset[];
  onAddToAgenda: (taskId: string, text: string, start: string, end: string, color?: string, emoji?: string, sourceBlockTitle?: string, stageId?: string, estimatedMinutes?: number, recurrence?: RecurrenceConfig, blockId?: string) => void;
  onAddBulkToAgenda: (items: any[]) => void;
  onRemoveFromAgenda: (id: string) => void;
  onUpdateAgendaTask: (id: string, updates: any) => void;
  onSetVigorWindows: (windows: VigorWindow[]) => void;
  onStartAgendaTimer: (id: string) => void;
  onStopAgendaTimer: (id: string) => void;
  onClearAgenda?: () => void;
  onToggleTaskInBlock?: (blockId: string, taskId: string) => void;
  onToggleStageTask?: (blockId: string, stageId: string, taskId: string) => void;
  onMoveBlock?: (blockId: string, section: 'TODAY' | 'POSTPONED') => void;
  activeFilter?: string;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

const fromMinutes = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  const min = m % 60;
  return `${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
};

const formatTimer = (secs: number, targetSecs?: number) => {
  const displaySecs = targetSecs ? Math.max(0, targetSecs - secs) : secs;
  const h = Math.floor(displaySecs / 3600);
  const m = Math.floor((displaySecs % 3600) / 60);
  const s = displaySecs % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const isInVigor = (startTime: string, windows: VigorWindow[]) => {
  const mins = toMinutes(startTime);
  return windows.some(w => mins >= toMinutes(w.startTime) && mins < toMinutes(w.endTime));
};

const getVigorLabel = (startTime: string, windows: VigorWindow[]) => {
  const mins = toMinutes(startTime);
  return windows.find(w => mins >= toMinutes(w.startTime) && mins < toMinutes(w.endTime))?.label ?? null;
};

const getRemainingMinutes = (endTime: string | undefined, nowTs: number) => {
  if (!endTime) return 0;
  const parts = endTime.split(':');
  if (parts.length < 2) return 0;
  const [h, m] = parts.map(Number);
  const end = new Date(nowTs);
  end.setHours(h, m, 0, 0);
  const diff = end.getTime() - nowTs;
  return Math.max(0, Math.floor(diff / 1000 / 60));
};

const formatTime12 = (t: string | undefined) => {
  if (!t) return '--:--';
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'p. m.' : 'a. m.';
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
};

// ─── component ────────────────────────────────────────────────────────────────

export const TimeBlockingView: React.FC<TimeBlockingViewProps> = ({
  blocks, timeAgenda, currentHour,
  vigorWindows, taskPresets = [],
  onAddToAgenda, onAddBulkToAgenda, onRemoveFromAgenda, onUpdateAgendaTask,
  onSetVigorWindows, onStartAgendaTimer, onStopAgendaTimer, onClearAgenda,
  onToggleTaskInBlock, onToggleStageTask, onMoveBlock, activeFilter
}) => {

  // ─── live clock for running timers ──
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    // Update every second if any timer is running, or every minute for the clock
    const hasActive = timeAgenda.some(a => a.activeTimerStart);
    const interval = hasActive ? 1000 : 60000;
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [timeAgenda]);

  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ─── source picker state ──
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<'BLOCKS' | 'STAGES' | 'PRESETS'>('BLOCKS');

  // ─── vigor editor state ──
  const [vigorEditing, setVigorEditing] = useState(false);
  const [localWindows, setLocalWindows] = useState<VigorWindow[]>([]);

  // ─── recurrence picker per agenda item ──
  const [openRecId, setOpenRecId] = useState<string | null>(null);

  const openVigorEditor = () => {
    setLocalWindows(vigorWindows.map(w => ({ ...w })));
    setVigorEditing(true);
  };

  const saveVigorWindows = () => {
    onSetVigorWindows(localWindows.filter(w => w.startTime && w.endTime));
    setVigorEditing(false);
  };

  const addVigorWindow = () => {
    setLocalWindows(prev => [...prev, {
      id: `vw${Date.now()}`,
      label: `Ventana ${prev.length + 1}`,
      startTime: '09:00',
      endTime: '12:00'
    }]);
  };

  // ─── next available slot ──
  const nextSlot = (extra: ScheduledTask[] = []) => {
    const all = [...timeAgenda, ...extra];
    if (all.length === 0) {
      const h = currentHour || new Date().getHours();
      return { start: `${h.toString().padStart(2,'0')}:00`, end: `${((h+1)%24).toString().padStart(2,'0')}:00` };
    }
    const latest = [...all].sort((a, b) => b.endTime.localeCompare(a.endTime))[0];
    const endMin = toMinutes(latest.endTime);
    return { start: latest.endTime, end: fromMinutes(endMin + 60) };
  };

  // ─── add handlers ──
  const handleSelectTask = (task: { id: string; text: string }, block: SimpleTaskBlock, stageId?: string) => {
    const { start, end } = nextSlot();
    onAddToAgenda(task.id, task.text, start, end, block.color, block.iconKey, block.title, stageId, undefined, undefined, block.id);
  };

  const handleAddFullBlock = (block: SimpleTaskBlock) => {
    if (timeAgenda.some(a => a.blockId === block.id && a.taskId === `block_${block.id}`)) {
       setPickerOpen(false);
       return;
    }
    const { start, end } = nextSlot();
    const estMins = 60; // Estimated 1 hour for a full block
    onAddToAgenda(`block_${block.id}`, block.title, start, end, block.color, block.iconKey, block.title, undefined, estMins, undefined, block.id);
    setPickerOpen(false);
  };

  const handleAddStage = (stage: any, block: SimpleTaskBlock) => {
    const { start, end } = nextSlot();
    const estMins = Math.round((stage.allocatedHours || 1) * 60);
    const endTime = fromMinutes(toMinutes(start) + estMins);
    onAddToAgenda(stage.id, stage.name, start, endTime, block.color, block.iconKey, block.title, stage.id, estMins, undefined, block.id);
    setPickerOpen(false);
  };

  const handleAddPreset = (preset: TaskPreset) => {
    let temp: any[] = [];
    const items = preset.tasks.map((text, i) => {
      const { start, end } = nextSlot(temp as ScheduledTask[]);
      const item = { taskId: `preset_${preset.id}_${i}`, text, startTime: start, endTime: end, color: 'indigo', sourceBlockTitle: preset.title, totalTimeSpent: 0 };
      temp.push(item);
      return item;
    });
    onAddBulkToAgenda(items);
    setPickerOpen(false);
  };

  const toggleRecurrence = (item: ScheduledTask) => {
    const rec = item.recurrence;
    if (!rec) {
      onUpdateAgendaTask(item.id, { recurrence: { type: 'DAILY', days: [0,1,2,3,4,5,6] } });
    } else if (rec.type === 'DAILY') {
      onUpdateAgendaTask(item.id, { recurrence: { type: 'SPECIFIC', days: [1,2,3,4,5] } });
    } else {
      onUpdateAgendaTask(item.id, { recurrence: undefined });
    }
  };

  const toggleSpecificDay = (item: ScheduledTask, dayIdx: number) => {
    if (item.recurrence?.type !== 'SPECIFIC') return;
    const days = item.recurrence.days || [];
    const newDays = days.includes(dayIdx) ? days.filter(d => d !== dayIdx) : [...days, dayIdx].sort();
    onUpdateAgendaTask(item.id, { recurrence: { ...item.recurrence, days: newDays } });
  };

  // ─── DYNAMIC SYNC & CASCADE LOGIC ───
  
  // 1. Get Today blocks, filtered by the SAME category as the main list to ensure 100% consistency
  let todayBlocks = blocks.filter(b => b.section === 'TODAY');
  if (activeFilter && activeFilter !== 'ALL') {
    todayBlocks = todayBlocks.filter(b => (b.category || 'GENERAL') === activeFilter);
  }
  
  // 2. Separate into Pending and Completed by checking the timeAgenda state
  const rawPending: ScheduledTask[] = [];
  const rawCompleted: ScheduledTask[] = [];

  todayBlocks.forEach(block => {
    const agendaEntry = timeAgenda.find(a => a.blockId === block.id || a.sourceBlockTitle === block.title);
    
    if (agendaEntry?.isCompleted) {
      rawCompleted.push(agendaEntry);
    } else {
      rawPending.push({
        id: agendaEntry?.id || `temp_${block.id}`,
        taskId: `block_${block.id}`,
        text: block.title,
        startTime: agendaEntry?.startTime || '', 
        endTime: agendaEntry?.endTime || '',     
        color: block.color,
        emoji: block.iconKey,
        blockId: block.id,
        sourceBlockTitle: block.title,
        totalTimeSpent: agendaEntry?.totalTimeSpent || 0,
        activeTimerStart: agendaEntry?.activeTimerStart,
        isCompleted: false,
        estimatedMinutes: agendaEntry?.estimatedMinutes || 60
      } as ScheduledTask);
    }
  });

  // Sort raw pending by Block Priority (Top 5) first, then by saved startTime
  rawPending.sort((a, b) => {
    const blockA = todayBlocks.find(blk => blk.id === a.blockId);
    const blockB = todayBlocks.find(blk => blk.id === b.blockId);
    
    const getBlockScore = (blk?: SimpleTaskBlock) => {
       if (!blk) return 999;
       if (blk.priorityType === 'URGENT') return blk.priorityLevel || 999;
       if (blk.priorityType === 'IMPORTANT') return 3 + (blk.priorityLevel || 999);
       return 999;
    };

    const scoreA = getBlockScore(blockA);
    const scoreB = getBlockScore(blockB);

    if (scoreA !== scoreB) return scoreA - scoreB;
    return (a.startTime || '99:99').localeCompare(b.startTime || '99:99');
  });

  // CASCADE CALCULATION: Starting from NOW (DR Time)
  const drTime = new Date(); 
  const nowStr = `${drTime.getHours().toString().padStart(2,'0')}:${drTime.getMinutes().toString().padStart(2,'0')}`;
  let currentStartTimeMins = toMinutes(nowStr);

  const pendingItems = rawPending.map((item) => {
    const startMins = currentStartTimeMins;
    const duration = Math.max(1, Math.floor(item.estimatedMinutes || 60));
    const endMins = startMins + duration;
    
    const calculatedItem = {
      ...item,
      startTime: fromMinutes(startMins),
      endTime: fromMinutes(endMins)
    };
    
    currentStartTimeMins = endMins; 
    return calculatedItem;
  });

  const completedItems = rawCompleted.sort((a, b) => (b.startTime || '').localeCompare(a.startTime || ''));

  // ─── HELPERS ───

  const ensureAgendaEntry = (item: ScheduledTask) => {
    if (!item.id.startsWith('temp_')) return item.id;
    const newId = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    onAddToAgenda(`block_${item.blockId}`, item.text, item.startTime, item.endTime, item.color, item.emoji, item.sourceBlockTitle, undefined, item.estimatedMinutes || 60, undefined, item.blockId);
    return newId;
  };

  const handleStartTimer = (item: ScheduledTask) => {
    if (item.id.startsWith('temp_')) {
      onAddToAgenda(`block_${item.blockId}`, item.text, item.startTime, item.endTime, item.color, item.emoji, item.sourceBlockTitle, undefined, item.estimatedMinutes || 60, undefined, item.blockId);
    } else {
      onStartAgendaTimer(item.id);
    }
  };

  const handleUpdateDuration = (item: ScheduledTask, durationMins: number) => {
    const startMins = toMinutes(item.startTime);
    const newEndTime = fromMinutes(startMins + durationMins);
    if (item.id.startsWith('temp_')) {
       onAddToAgenda(`block_${item.blockId}`, item.text, item.startTime, newEndTime, item.color, item.emoji, item.sourceBlockTitle, undefined, durationMins, undefined, item.blockId);
    } else {
       onUpdateAgendaTask(item.id, { endTime: newEndTime, estimatedMinutes: durationMins });
    }
  };

  const moveItem = (item: ScheduledTask, direction: 'UP' | 'DOWN') => {
    const idx = pendingItems.findIndex(p => p.id === item.id);
    if (direction === 'UP' && idx > 0) {
      const prev = pendingItems[idx - 1];
      const myTime = item.startTime;
      const prevTime = prev.startTime;
      if (item.id.startsWith('temp_')) ensureAgendaEntry(item);
      if (prev.id.startsWith('temp_')) ensureAgendaEntry(prev);
      setTimeout(() => {
        onUpdateAgendaTask(item.id, { startTime: prevTime });
        onUpdateAgendaTask(prev.id, { startTime: myTime });
      }, 100);
    } else if (direction === 'DOWN' && idx < pendingItems.length - 1) {
      const next = pendingItems[idx + 1];
      const myTime = item.startTime;
      const nextTime = next.startTime;
      if (item.id.startsWith('temp_')) ensureAgendaEntry(item);
      if (next.id.startsWith('temp_')) ensureAgendaEntry(next);
      setTimeout(() => {
        onUpdateAgendaTask(item.id, { startTime: nextTime });
        onUpdateAgendaTask(next.id, { startTime: myTime });
      }, 100);
    }
  };

  const handleRemoveItem = (item: ScheduledTask) => {
     if (item.blockId) {
        if (onMoveBlock) onMoveBlock(item.blockId, 'POSTPONED');
     }
     // Always attempt to remove from agenda state to clean up ghost entries
     onRemoveFromAgenda(item.id);
  };

  // ─── TIMELINE BUILDING ───
  type TimelineEntry = | { kind: 'ITEM'; data: ScheduledTask } | { kind: 'ZONE'; label: string; isVigor: boolean } | { kind: 'COMPLETED_HEADER' };
  const timeline: TimelineEntry[] = [];
  let lastZoneLabel: string | null = '---initial---';

  pendingItems.forEach(item => {
    const inVigor = isInVigor(item.startTime, vigorWindows);
    const zoneLabel = getVigorLabel(item.startTime, vigorWindows) ?? (inVigor ? 'Vigor' : 'Fuera de ventanas');
    if (zoneLabel !== lastZoneLabel) {
      timeline.push({ kind: 'ZONE', label: zoneLabel, isVigor: inVigor });
      lastZoneLabel = zoneLabel;
    }
    timeline.push({ kind: 'ITEM', data: item });
  });

  if (completedItems.length > 0) {
    timeline.push({ kind: 'COMPLETED_HEADER' });
    completedItems.forEach(item => timeline.push({ kind: 'ITEM', data: item }));
  }


  // ─── stages from all today blocks ──
  const allStages = blocks.flatMap(b =>
    (b.stages || []).map(s => ({ stage: s, block: b }))
  );

  const isMorning = currentHour >= 5 && currentHour < 11;
  const morningMult = currentHour < 7 ? '2.0' : currentHour < 10 ? '1.5' : '1.0';

  return (
    <div className="flex-1 flex flex-col p-4 space-y-4 animate-fade-in h-full overflow-hidden">

      {/* ── VIGOR WINDOWS BAR ── */}
      <div className="bg-white/80 backdrop-blur-md rounded-[28px] border border-slate-100 shadow-sm px-5 py-3 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-600">Ventanas de Vigor</span>
          </div>
          <button
            onClick={openVigorEditor}
            className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-all"
            title="Editar ventanas"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        {vigorEditing ? (
          <div className="space-y-3 animate-fade-in">
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
               <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-black uppercase tracking-widest text-indigo-700">¿Qué son las Ventanas de Vigor?</span>
               </div>
               <p className="text-[11px] font-medium text-indigo-600 leading-relaxed">
                  Son tus periodos de máxima energía. Las tareas programadas dentro de estas ventanas aparecen resaltadas en la agenda y otorgan un **bono de puntos (x1.5)** al completarse.
               </p>
            </div>
            <div className="grid grid-cols-1 gap-2">
               {localWindows.map(win => (
                  <div key={win.id} className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-200 rounded-xl group">
                     <div className="flex-1 space-y-1">
                        <input 
                           className="w-full text-[10px] font-black uppercase tracking-widest text-slate-700 bg-transparent outline-none"
                           value={win.label}
                           onChange={e => setLocalWindows(p => p.map(w => w.id === win.id ? { ...w, label: e.target.value } : w))}
                        />
                        <div className="flex items-center gap-2">
                           <input type="time" className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-600 outline-none" value={win.startTime} onChange={e => setLocalWindows(p => p.map(w => w.id === win.id ? { ...w, startTime: e.target.value } : w))} />
                           <span className="text-slate-300">–</span>
                           <input type="time" className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-600 outline-none" value={win.endTime} onChange={e => setLocalWindows(p => p.map(w => w.id === win.id ? { ...w, endTime: e.target.value } : w))} />
                        </div>
                     </div>
                     <button onClick={() => setLocalWindows(p => p.filter(w => w.id !== win.id))} className="p-1.5 text-slate-300 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
               ))}
            </div>
            <div className="flex gap-2">
               <button onClick={addVigorWindow} className="flex items-center gap-1 text-[10px] font-black text-indigo-500 uppercase px-2"><Plus className="w-3 h-3" /> Añadir</button>
               <button onClick={saveVigorWindows} className="flex-1 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Guardar</button>
               <button onClick={() => setVigorEditing(false)} className="py-2 px-4 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-black uppercase">Cancelar</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-wrap">
            {vigorWindows.length === 0 ? (
              <span className="text-xs text-slate-400 italic">Sin ventanas configuradas</span>
            ) : vigorWindows.map(w => (
              <div key={w.id} className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1">
                <Sun className="w-3 h-3 text-amber-500" />
                <span className="text-[11px] font-black text-amber-700">{w.label}</span>
                <span className="text-[10px] font-bold text-amber-500 font-mono">{w.startTime}–{w.endTime}</span>
              </div>
            ))}
            {isMorning && (
              <div className="flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl px-3 py-1 relative overflow-hidden group">
                <Sun className="w-3 h-3 text-white animate-[spin_5s_linear_infinite]" />
                <span className="text-[10px] font-black text-white">×{morningMult}</span>
                {/* Time progress bar for morning */}
                {(() => {
                  const start = toMinutes('05:00');
                  const end = toMinutes('11:00');
                  const current = toMinutes(`${new Date(now).getHours().toString().padStart(2,'0')}:${new Date(now).getMinutes().toString().padStart(2,'0')}`);
                  const progress = Math.min(100, Math.max(0, ((current - start) / (end - start)) * 100));
                  return <div className="absolute bottom-0 left-0 h-0.5 bg-white/40" style={{ width: `${progress}%` }} />;
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── HEADER BAR ── */}
      <div className="flex items-center justify-between shrink-0 px-1">
        <div className="flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-500" />
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-600">Mi Agenda</span>
            {pendingItems.length + completedItems.length > 0 && (
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                {completedItems.length}/{pendingItems.length + completedItems.length}
              </span>
            )}
          </div>
          {/* Progress Bar for Tasks */}
          {pendingItems.length + completedItems.length > 0 && (
            <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-500 ease-out shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                style={{ width: `${(completedItems.length / (pendingItems.length + completedItems.length)) * 100}%` }}
              />
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {timeAgenda.length > 0 && onClearAgenda && (
            <button
              onClick={() => { if (confirm('¿Limpiar la agenda?')) onClearAgenda(); }}
              className="p-2 text-slate-300 hover:text-red-400 hover:bg-red-50 rounded-xl transition-all"
              title="Limpiar agenda"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── TIMELINE ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pb-20 px-1">
        {timeline.length === 0 ? (
          <div className="h-full bg-white/40 border-2 border-dashed border-slate-200 rounded-[48px] flex flex-col items-center justify-center p-12 text-center">
            <LayoutDashboard className="w-12 h-12 text-slate-200 mb-4" />
            <h3 className="text-lg font-black text-slate-300 uppercase tracking-widest">Agenda vacía</h3>
            <p className="max-w-xs text-xs font-bold text-slate-300 mt-3 leading-relaxed uppercase tracking-wider">
              Añade tareas, etapas o presets para armar tu día
            </p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute top-6 bottom-6 w-0.5 bg-gradient-to-b from-slate-200 via-slate-100 to-transparent" style={{ left: '110px' }} />
            <div className="space-y-5">
              {timeline.map((entry, idx) => {
                if (entry.kind === 'ZONE') {
                  return (
                    <div key={`zone-${idx}`} className="flex items-center gap-5 relative z-10">
                      <div className="w-[85px] shrink-0" />
                      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${entry.isVigor ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                        {entry.isVigor ? <Zap className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                        {entry.label}
                      </div>
                    </div>
                  );
                }
                
                if (entry.kind === 'COMPLETED_HEADER') {
                  return (
                    <div key="completed-header" className="flex items-center gap-5 mt-8 mb-2 opacity-60 relative z-10">
                      <div className="w-[85px] shrink-0" />
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-[10px] font-black uppercase tracking-wider text-emerald-600">
                        <Check className="w-2.5 h-2.5" />
                        Completadas ({completedItems.length})
                      </div>
                    </div>
                  );
                }

                const item = entry.data;
                const isRunning = !!item.activeTimerStart;
                const elapsed = isRunning
                  ? (item.totalTimeSpent || 0) + Math.floor((now - item.activeTimerStart!) / 1000)
                  : (item.totalTimeSpent || 0);
                const estimatedSecs = (item.estimatedMinutes || 0) * 60;
                const isOver = estimatedSecs > 0 && elapsed > estimatedSecs;
                const inVigor = isInVigor(item.startTime, vigorWindows);
                const Icon = ICONS[item.emoji || 'Briefcase'] || Briefcase;
                const recType = item.recurrence?.type ?? 'NONE';
                const isDone = item.isCompleted;

                // Find original data if it's a stage
                const originalBlock = item.blockId 
                  ? blocks.find(b => b.id === item.blockId) 
                  : (item.sourceBlockTitle ? blocks.find(b => b.title === item.sourceBlockTitle) : blocks.find(b => b.tasks?.some(t => t.id === item.taskId) || (b.stages || []).some(s => s.id === item.stageId || s.tasks?.some(t => t.id === item.taskId))));
                
                const originalStage = item.stageId && originalBlock ? (originalBlock.stages || []).find(s => s.id === item.stageId) : null;
                const originalTask = item.taskId && originalBlock ? (originalBlock.tasks || []).find(t => t.id === item.taskId) : null;
                
                const displayText = originalStage ? originalStage.name : (originalTask ? originalTask.text : item.text);
                const groupTasks = entry.kind === 'ITEM' ? (entry as any).groupTasks : undefined;
                
                // Extract emoji from various sources: stage emoji, task text, or block title
                let displayEmoji = '';
                if (originalStage?.emoji) {
                  displayEmoji = originalStage.emoji;
                } else {
                  const taskEmojiRes = extractEmoji(displayText);
                  if (taskEmojiRes.emoji) {
                    displayEmoji = taskEmojiRes.emoji;
                  } else {
                    const blockEmojiRes = extractEmoji(originalBlock?.title || item.sourceBlockTitle || '');
                    if (blockEmojiRes.emoji) {
                      displayEmoji = blockEmojiRes.emoji;
                    }
                  }
                }

                const blockTitleForDisplay = originalBlock?.title || item.sourceBlockTitle || '';
                const cleanBlockTitle = blockTitleForDisplay ? extractEmoji(blockTitleForDisplay).cleanText : 'Tareas Generales';
                const cleanTaskText = extractEmoji(displayText).cleanText;

                const remainingMins = getRemainingMinutes(item.endTime, now);
                const isLast5Min = remainingMins > 0 && remainingMins <= 5;

                return (
                  <div key={item.id} className={`relative flex items-start gap-5 group animate-in slide-in-from-left-4 duration-300 ${isDone ? 'opacity-60' : ''}`} style={{ animationDelay: `${(idx % 20) * 30}ms` }}>

                    {/* TIME COLUMN */}
                    <div className="flex flex-col items-end pt-1 w-[85px] shrink-0">
                      <div className="flex flex-col items-end w-full">
                        <span className={`text-sm font-black tabular-nums transition-colors w-full text-right ${isDone ? 'text-slate-300' : 'text-slate-800'}`}>
                          {formatTime12(item.startTime)}
                        </span>
                        {!isDone && (
                          <div className="flex items-center gap-1 mt-0.5 opacity-40 hover:opacity-100 transition-opacity justify-end w-full">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">a</span>
                            <span className="text-xs font-black tabular-nums text-slate-500">{formatTime12(item.endTime)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* DOT */}
                    <div className="relative z-10 mt-2 shrink-0">
                      <div className={`w-3 h-3 rounded-full border-2 border-white shadow-sm transition-transform group-hover:scale-125 ${isDone ? 'bg-emerald-400' : isRunning ? 'bg-indigo-500 animate-pulse' : inVigor ? 'bg-amber-400' : 'bg-slate-300'}`} />
                    </div>

                    {/* CARD */}
                    <div className={`flex-1 bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${isDone ? 'border-emerald-200 bg-emerald-50/30' : isRunning ? 'border-indigo-300 shadow-indigo-100 ring-2 ring-indigo-50' : 'border-slate-200'}`}>
                      {/* left accent line removed in favor of top minimal bar or full background */}
                      <div className={`h-1 w-full ${isDone ? 'bg-emerald-400' : isRunning ? 'bg-indigo-500' : inVigor ? 'bg-amber-400' : 'bg-slate-200'}`} />

                      <div className="p-3.5 flex items-start gap-3.5">
                        {/* checkbox */}
                        <button
                          onClick={async () => {
                            const realId = await ensureAgendaEntry(item);
                            onUpdateAgendaTask(realId, { isCompleted: !isDone });
                            if (item.taskId && originalBlock && !item.taskId.startsWith('block_')) {
                              if (item.stageId) {
                                onToggleStageTask?.(originalBlock.id, item.stageId, item.taskId);
                              } else {
                                onToggleTaskInBlock?.(originalBlock.id, item.taskId);
                              }
                            }
                          }}
                          className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 hover:border-indigo-400 text-transparent'}`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>

                        {/* icon */}
                        <div className={`mt-0.5 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isDone ? 'bg-emerald-100' : isRunning ? 'bg-indigo-100 text-indigo-600' : inVigor ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                          {displayEmoji ? (
                            <span className="text-xl select-none leading-none">{displayEmoji}</span>
                          ) : (
                            <Icon className={`w-5 h-5 ${isDone ? 'text-emerald-600' : ''}`} />
                          )}
                        </div>

                        {/* text + meta */}
                        <div className="flex-1 min-w-0 cursor-pointer pt-0.5">
                           {/* Context Line: List/Block Name */}
                           <div className="flex items-center gap-1.5 mb-1.5">
                             <div className={`text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${isDone ? 'text-emerald-600 bg-emerald-100/50' : isRunning ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 bg-slate-100'}`}>
                               {cleanBlockTitle}
                             </div>
                             
                             {!isDone && (
                               <div className="flex items-center gap-1 bg-slate-50 rounded-lg px-2 py-0.5 border border-slate-100 group/dur">
                                 <Clock className="w-2.5 h-2.5 text-slate-400" />
                                 <input 
                                   type="number"
                                   value={item.estimatedMinutes || 60}
                                   onChange={(e) => handleUpdateDuration(item, parseInt(e.target.value) || 60)}
                                   className="w-8 bg-transparent text-[10px] font-black text-slate-600 outline-none"
                                 />
                                 <span className="text-[8px] font-bold text-slate-400 uppercase">min</span>
                               </div>
                             )}
                           </div>
                           
                           {/* Main Content: Single Task or Group List */}
                           {originalBlock ? (
                             <div className="space-y-1.5 mt-2">
                               {(originalBlock.tasks || []).map(bt => (
                                 <div key={bt.id} className="flex items-center gap-2 group/task">
                                   <button 
                                     onClick={(e) => { 
                                       e.stopPropagation(); 
                                       onToggleTaskInBlock?.(originalBlock.id, bt.id);
                                     }}
                                     className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${bt.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 hover:border-indigo-300 text-transparent'}`}
                                   >
                                     <Check className="w-2.5 h-2.5" />
                                   </button>
                                   <span className={`text-[13px] font-bold truncate flex-1 ${bt.isCompleted ? 'text-slate-300 line-through' : 'text-slate-600 group-hover/task:text-slate-900'}`}>{bt.text}</span>
                                 </div>
                               ))}
                             </div>
                           ) : groupTasks ? (
                             <div className="space-y-1.5 mt-1">
                               {groupTasks.map(gt => (
                                 <div key={gt.id} className="flex items-center gap-2 group/task">
                                   <button 
                                     onClick={(e) => { e.stopPropagation(); onUpdateAgendaTask(gt.id, { isCompleted: !gt.isCompleted }); }}
                                     className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${gt.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200 hover:border-indigo-300 text-transparent'}`}
                                   >
                                     <Check className="w-2.5 h-2.5" />
                                   </button>
                                   <span className={`text-[13px] font-bold truncate flex-1 ${gt.isCompleted ? 'text-slate-300 line-through' : 'text-slate-600 group-hover/task:text-slate-900'}`}>{gt.text}</span>
                                   <button 
                                     onClick={(e) => { e.stopPropagation(); onRemoveFromAgenda(gt.id); }}
                                     className="opacity-0 group-hover/task:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-all"
                                   >
                                     <X className="w-3 h-3" />
                                   </button>
                                 </div>
                               ))}
                               {groupTasks.length > 3 && !originalBlock && (
                                 <button 
                                   onClick={(e) => { e.stopPropagation(); if(confirm('¿Limpiar estas tareas?')) groupTasks.forEach(gt => onRemoveFromAgenda(gt.id)); }}
                                   className="mt-2 text-[9px] font-black uppercase text-rose-400 hover:text-rose-600 transition-colors"
                                 >
                                   Limpiar esta lista
                                 </button>
                               )}
                             </div>
                           ) : (
                             <div className="flex items-center gap-2" onClick={() => originalBlock && toggleExpand(item.id)}>
                                <p className={`text-[15px] font-bold truncate leading-tight flex-1 ${isDone ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                  {cleanTaskText}
                                </p>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); onRemoveFromAgenda(item.id); }}
                                  className="p-1 text-slate-300 hover:text-red-500 transition-all"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                             </div>
                           )}
                        </div>

                        {/* timer display */}
                        <div className="flex flex-col items-end justify-center gap-1 shrink-0 ml-2">
                          {isRunning && !isDone ? (
                             <div className={`flex flex-col items-end ${isLast5Min ? 'animate-pulse' : ''}`}>
                                <span className={`text-[9px] font-black uppercase tracking-tighter ${isLast5Min ? 'text-rose-500' : 'text-indigo-400'}`}>Quedan</span>
                                <span className={`text-base font-black tabular-nums font-mono leading-none ${isLast5Min ? 'text-rose-600' : 'text-indigo-600'}`}>
                                   {remainingMins > 0 ? `${remainingMins}m` : '¡Ya!'}
                                </span>
                             </div>
                          ) : !isDone && remainingMins > 0 && !elapsed ? (
                             <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                                <Clock className="w-3 h-3 text-slate-300" />
                                <span className="text-[10px] font-bold text-slate-400">{remainingMins}m</span>
                             </div>
                          ) : null}
                          
                          {(elapsed > 0 || isRunning) && (
                            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md ${isDone ? 'bg-emerald-100/50' : 'bg-slate-50'}`}>
                              {isOver && !isDone && <AlertTriangle className="w-3 h-3 text-amber-500" />}
                              <span className={`text-[10px] font-black tabular-nums font-mono ${isDone ? 'text-emerald-600' : isRunning ? 'text-indigo-600' : 'text-slate-500'} ${isOver && !isDone ? 'text-amber-600' : ''}`}>
                                {formatTimer(elapsed, estimatedSecs)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* actions */}
                        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                          {/* timer btn */}
                          {!isDone && (
                            <button
                              onClick={() => isRunning ? onStopAgendaTimer(item.id) : handleStartTimer(item)}
                              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-sm ${isRunning ? 'bg-amber-100 text-amber-600' : inVigor ? 'bg-amber-500 text-white' : 'bg-indigo-600 text-white'}`}
                              title={isRunning ? 'Pausar' : 'Iniciar bloque'}
                            >
                              {isRunning ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                            </button>
                          )}

                          {!isDone && (
                             <div className="flex flex-col gap-0.5 ml-1">
                                <button onClick={() => moveItem(item, 'UP')} className="p-1 text-slate-300 hover:text-indigo-500 transition-colors"><ChevronUp className="w-4 h-4" /></button>
                                <button onClick={() => moveItem(item, 'DOWN')} className="p-1 text-slate-300 hover:text-indigo-500 transition-colors"><ChevronDown className="w-4 h-4" /></button>
                             </div>
                          )}

                          {/* delete btn */}
                          <button
                            onClick={() => handleRemoveItem(item)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                            title="Remover de la agenda"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* SUB-TASKS & STAGES (Expanded View) */}
                      {expandedItems[item.id] && originalBlock && (
                         <div className="px-4 pb-4 pt-2 border-t border-slate-50 bg-slate-50/30 space-y-4 animate-fade-in">
                            {/* If it's a block-based task, show all stages of that block */}
                            {originalBlock.stages && originalBlock.stages.length > 0 && (
                               <div className="space-y-3">
                                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fases del Bloque</p>
                                  {originalBlock.stages.map(s => (
                                     <div key={s.id} className="space-y-2 pl-2 border-l-2 border-indigo-100">
                                        <div className="flex items-center justify-between">
                                           <span className="text-xs font-black text-indigo-600 uppercase tracking-wider">{s.emoji} {s.name}</span>
                                           {s.dueDate && (
                                              <span className="text-[9px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                                                 <Flag className="w-2.5 h-2.5" /> {new Date(s.dueDate).toLocaleDateString()}
                                              </span>
                                           )}
                                        </div>
                                        <div className="space-y-1">
                                           {s.tasks.map(t => (
                                              <div key={t.id} className="flex items-center gap-2 p-1.5 bg-white rounded-lg border border-slate-100 shadow-sm group/st">
                                                 <button
                                                   onClick={() => onToggleStageTask?.(originalBlock.id, s.id, t.id)}
                                                   className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${t.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200'}`}
                                                 >
                                                   <Check className="w-2.5 h-2.5" />
                                                 </button>
                                                 <span className={`text-[11px] font-bold ${t.isCompleted ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{t.text}</span>
                                              </div>
                                           ))}
                                        </div>
                                     </div>
                                  ))}
                               </div>
                            )}

                            {/* Legacy tasks of the block */}
                            {originalBlock.tasks && originalBlock.tasks.length > 0 && (
                               <div className="space-y-2">
                                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tareas Sueltas</p>
                                  {originalBlock.tasks.map(t => (
                                     <div key={t.id} className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-100 shadow-sm">
                                        <button
                                          onClick={() => onToggleTaskInBlock?.(originalBlock.id, t.id)}
                                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${t.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200'}`}
                                        >
                                          <Check className="w-3 h-3" />
                                        </button>
                                        <span className={`text-xs font-bold ${t.isCompleted ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{t.text}</span>
                                     </div>
                                  ))}
                               </div>
                            )}
                         </div>
                      )}

                      {/* estimated bar */}
                      {estimatedSecs > 0 && !isDone && (
                        <div className="h-0.5 bg-slate-100">
                          <div
                            className={`h-full transition-all ${isOver ? 'bg-amber-400' : isRunning ? 'bg-indigo-400' : 'bg-emerald-400'}`}
                            style={{ width: `${Math.min(100, (elapsed / estimatedSecs) * 100)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── SOURCE PICKER MODAL ── */}
      {pickerOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6 animate-fade-in" onClick={() => setPickerOpen(false)}>
          <div className="w-full max-w-2xl bg-slate-50 rounded-t-[40px] md:rounded-[48px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-[pop_0.2s_ease-out]" onClick={e => e.stopPropagation()}>

            {/* picker header */}
            <div className="p-6 border-b border-slate-100 bg-white flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">¿Qué atacamos hoy?</h3>
              <button onClick={() => setPickerOpen(false)} className="p-3 bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-600 transition-all active:scale-90"><X className="w-5 h-5" /></button>
            </div>

            {/* tabs */}
            <div className="flex gap-1 p-3 bg-white border-b border-slate-100">
              {(['BLOCKS', 'STAGES', 'PRESETS'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setPickerTab(tab)}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${pickerTab === tab ? 'bg-slate-900 text-white shadow' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  {tab === 'BLOCKS' ? 'Listas' : tab === 'STAGES' ? 'Etapas' : 'Presets'}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">

              {/* ─── BLOCKS TAB ─── */}
              {pickerTab === 'BLOCKS' && (
                <>
                  {blocks.map(block => {
                    const stageTasks = (block.stages || []).flatMap(s => s.tasks.map(t => ({ ...t, _stageId: s.id })));
                    const allTasks = [...block.tasks, ...stageTasks];
                    const pending = allTasks.filter(t => !timeAgenda.some(a => a.taskId === t.id));
                    if (!pending.length) return null;
                    const Icon = ICONS[block.iconKey || 'Briefcase'] || Briefcase;
                    const color = block.color || 'indigo';
                    return (
                      <div key={block.id} className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl bg-${color}-500 text-white flex items-center justify-center shadow-lg`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-black text-slate-800 uppercase tracking-wider">{block.title}</span>
                          </div>
                          <button
                            onClick={() => { handleAddFullBlock(block); setPickerOpen(false); }}
                            className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase hover:bg-black transition-all flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Lista completa
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {pending.map(task => (
                            <button
                              key={task.id}
                              onClick={() => { handleSelectTask(task, block, (task as any)._stageId); }}
                              className="w-full p-3 bg-white hover:bg-emerald-50 rounded-2xl border border-transparent hover:border-emerald-200 hover:shadow-md transition-all flex items-center justify-between text-left group/t"
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-lg">{task.categoryEmoji || '•'}</span>
                                <span className="text-sm font-bold text-slate-600 group-hover/t:text-slate-900">{task.text}</span>
                              </div>
                              <span className="text-[10px] font-black text-emerald-500 uppercase opacity-0 group-hover/t:opacity-100">+ Añadir</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {blocks.every(b => b.tasks.filter(t => !timeAgenda.some(a => a.taskId === t.id)).length === 0) && (
                    <div className="text-center py-16">
                      <Check className="w-12 h-12 text-emerald-200 mx-auto mb-4" />
                      <p className="text-sm font-bold text-slate-400">Todas las tareas ya están en la agenda</p>
                    </div>
                  )}
                </>
              )}

              {/* ─── STAGES TAB ─── */}
              {pickerTab === 'STAGES' && (
                <>
                  {allStages.length === 0 ? (
                    <div className="text-center py-16">
                      <Layers className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-sm font-bold text-slate-400">No hay etapas en los bloques de hoy</p>
                      <p className="text-xs text-slate-400 mt-2">Crea etapas en el editor de cada táctica</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {blocks.map(block => {
                        const blockStages = block.stages || [];
                        if (!blockStages.length) return null;
                        const Icon = ICONS[block.iconKey || 'Briefcase'] || Briefcase;
                        const color = block.color || 'indigo';
                        return (
                          <div key={block.id} className="space-y-2">
                            <div className="flex items-center gap-2 pb-1 border-b border-slate-200">
                              <div className={`w-7 h-7 rounded-lg bg-${color}-500 text-white flex items-center justify-center`}>
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-xs font-black text-slate-700 uppercase tracking-wider">{block.title}</span>
                            </div>
                            {blockStages.map(stage => {
                              const doneCount = stage.tasks.filter(t => t.isCompleted).length;
                              const alreadyInAgenda = timeAgenda.some(a => a.stageId === stage.id);
                              return (
                                <button
                                  key={stage.id}
                                  onClick={() => handleAddStage(stage, block)}
                                  disabled={alreadyInAgenda}
                                  className="w-full p-3 bg-white hover:bg-indigo-50 rounded-2xl border border-transparent hover:border-indigo-200 hover:shadow-md transition-all flex items-center justify-between text-left group/s disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-700 group-hover/s:text-slate-900">{stage.name}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[10px] font-bold text-slate-400">{stage.allocatedHours}h</span>
                                      <span className="text-[10px] text-slate-300">·</span>
                                      <span className="text-[10px] font-bold text-slate-400">{doneCount}/{stage.tasks.length} tareas</span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <div className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg text-[10px] font-black uppercase font-mono">
                                      {stage.allocatedHours}h
                                    </div>
                                    {alreadyInAgenda ? (
                                      <span className="text-[9px] font-black text-emerald-500 uppercase">Ya agendada</span>
                                    ) : (
                                      <span className="text-[10px] font-black text-indigo-500 uppercase opacity-0 group-hover/s:opacity-100">+ Añadir</span>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* ─── PRESETS TAB ─── */}
              {pickerTab === 'PRESETS' && (
                <>
                  {taskPresets.length === 0 ? (
                    <div className="text-center py-16">
                      <Bookmark className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                      <p className="text-sm font-bold text-slate-400">No hay presets guardados</p>
                      <p className="text-xs text-slate-400 mt-2">Guarda presets desde el editor de tácticas</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {taskPresets.map(preset => (
                        <button
                          key={preset.id}
                          onClick={() => handleAddPreset(preset)}
                          className="w-full p-4 bg-white hover:bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all flex items-center justify-between text-left group/p"
                        >
                          <div>
                            <p className="text-sm font-black text-slate-700">{preset.title}</p>
                            <p className="text-[10px] font-bold text-slate-400 mt-0.5">{preset.tasks.length} tareas</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col gap-0.5 max-w-[120px]">
                              {preset.tasks.slice(0, 2).map((t, i) => (
                                <span key={i} className="text-[9px] text-slate-400 truncate">• {t}</span>
                              ))}
                              {preset.tasks.length > 2 && (
                                <span className="text-[9px] text-slate-300">+{preset.tasks.length - 2} más</span>
                              )}
                            </div>
                            <span className="text-[10px] font-black text-slate-500 uppercase opacity-0 group-hover/p:opacity-100 bg-slate-100 px-2 py-1 rounded-lg">Añadir</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-5 border-t border-slate-100 bg-white flex justify-end">
              <button
                onClick={() => setPickerOpen(false)}
                className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
              >Listo</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
