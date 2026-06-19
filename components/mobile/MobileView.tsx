import React, { useState, useMemo, useEffect } from 'react';
import { LifeGameHook } from '../../hooks/useLifeGame';
import { ViewType, SimpleTaskBlock, SimpleTaskItem, FinanceCategory } from '../../types';
import { 
  AlertOctagon,
  Activity,
  HeartPulse,
  Users,
  ClipboardList,
  Target as TargetIcon,
  ShieldCheck,
  Award,
  BookOpen,
  Coffee as CoffeeIcon,
  ShoppingBag as ShoppingIcon,
  Dumbbell as GymIcon,
  Briefcase as BriefcaseIcon,
  Search,
  Mail,
  MessageSquare,
  Compass,
  Map as MapIcon,
  Anchor,
  Wind,
  Sun as SunIcon,
  Moon as MoonIcon,
  Cloud,
  Umbrella,
  Camera as CameraIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Mic,
  Headphones,
  HardDrive,
  Cpu,
  MousePointer,
  Keyboard,
  Monitor,
  Watch,
  Tv as TvIcon,
  Radio,
  Cast,
  Bluetooth,
  Nfc,
  Battery,
  Database,
  Server,
  Cloud as CloudIcon,
  Lock,
  Unlock,
  Key,
  KeyRound,
  Eye,
  EyeOff,
  User as UserIcon,
  UserPlus,
  UserMinus,
  Users as UsersIcon,
  Home as HomeIcon,
  Inbox,
  Archive,
  Trash as TrashIcon,
  Save,
  Share,
  Share2,
  ExternalLink,
  Link,
  Link2,
  MoreHorizontal,
  MoreVertical,
  Minus,
  X as XIcon,
  Info,
  HelpCircle,
  AlertCircle,
  Check as CheckIcon,
  CheckCircle,
  CheckCircle2 as CheckCircleIcon,
  XCircle,
  Clock as ClockIcon,
  Timer as TimerIcon,
  History,
  TrendingUp as TrendingUpIcon,
  TrendingDown,
  LineChart,
  BarChart,
  PieChart,
  Activity as ActivityIcon,
  Settings as SettingsIcon,
  File,
  FileText,
  Folder,
  FolderOpen as FolderOpenIcon,
  Package,
  Layers as LayersIcon,
  Grid,
  List,
  Layout,
  LayoutDashboard as DashboardIcon,
  Zap as ZapIcon,
  Flame as FlameIcon,
  Star as StarIcon,
  Heart as HeartIcon,
  Bell as BellIcon,
  Smartphone as PhoneIcon,
  Music as MusicIcon,
  Ghost,
  Plus,
  Wallet,
  ChevronRight,
  ArrowRight,
  PlusCircle,
  Menu,
  ShieldAlert,
  Play,
  Square,
  ArrowUpCircle,
  ArrowDownCircle,
  Utensils,
  Wifi,
  Droplets,
  Gamepad,
  Landmark,
  Plane,
  Shirt,
  Gift,
  ListTodo,
  Globe,
  Banknote,
  Gem,
  Tag,
  Car,
  Shield,
  Book,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SoundService } from '../../services/soundService';

// ─── COLOR MAP ──────────────────────────────────────────────────────────────

const COLOR_HEX: Record<string, string> = {
  indigo: '#6366f1', amber: '#f59e0b', emerald: '#10b981', orange: '#f97316',
  red: '#ef4444', blue: '#3b82f6', green: '#22c55e', purple: '#a855f7',
  pink: '#ec4899', slate: '#64748b', gray: '#6b7280', yellow: '#eab308',
  teal: '#14b8a6', cyan: '#06b6d4', lime: '#84cc16', rose: '#f43f5e',
  sky: '#0ea5e9', violet: '#8b5cf6', fuchsia: '#d946ef',
};

// ─── ICON MAPPING ───────────────────────────────────────────────────────────

const ICON_MAP: { [key: string]: React.ElementType } = {
  Tag, Home: HomeIcon, Wifi, Zap: ZapIcon, Droplets, Smartphone: PhoneIcon, Music: MusicIcon, Shield, Car, Heart: HeartIcon, 
  Coffee: CoffeeIcon, ShoppingBag: ShoppingIcon, Gamepad, Tv: TvIcon, Dumbbell: GymIcon, Book, Briefcase: BriefcaseIcon, CreditCard, Landmark, 
  Plane, Shirt, Gift, Settings: SettingsIcon, Bell: BellIcon, CheckCircle2: CheckCircleIcon, Star: StarIcon, Flame: FlameIcon, 
  TrendingUp: TrendingUpIcon, Globe, User: UserIcon, ShieldAlert, AlertOctagon, Banknote, Gem, Target: TargetIcon, Layers: LayersIcon, LayoutDashboard: DashboardIcon,
  ListTodo, List, Check: CheckIcon, Activity, HeartPulse, Users, ClipboardList, ShieldCheck, Award, BookOpen, Clock: ClockIcon, Timer: TimerIcon,
  SettingsIcon, Gear: SettingsIcon, Cog: SettingsIcon, Tool: SettingsIcon, CheckIcon, Search, Mail, MessageSquare, Compass, Map: MapIcon,
  Anchor, Wind, Sun: SunIcon, Moon: MoonIcon, Cloud: CloudIcon, Umbrella, Camera: CameraIcon, Image: ImageIcon, Video: VideoIcon,
  Mic, Headphones, HardDrive, Cpu, MousePointer, Keyboard, Monitor, Watch, Radio, Cast, Bluetooth, Nfc, Battery, Database, Server,
  Lock, Unlock, Key, KeyRound, Eye, EyeOff, UserPlus, UserMinus, Inbox, Archive, Trash: TrashIcon, Save, Share, Share2,
  ExternalLink, Link, Link2, MoreHorizontal, MoreVertical, Minus, X: XIcon, Info, HelpCircle, AlertCircle,
  XCircle, History, TrendingDown, LineChart, BarChart, PieChart, File, FileText, Folder, FolderOpen: FolderOpenIcon, Package, Grid, Layout, Ghost
};

const RenderIcon = ({ iconKey, className, fallbackIcon: Fallback = ListTodo }: { iconKey?: string, className?: string, fallbackIcon?: React.ElementType }) => {
  if (!iconKey) return <Fallback className={className} />;
  
  // 1. Try exact match
  let IconComponent = ICON_MAP[iconKey];
  
  // 2. Try case-insensitive match
  if (!IconComponent) {
    const lowerKey = iconKey.toLowerCase();
    const foundKey = Object.keys(ICON_MAP).find(k => k.toLowerCase() === lowerKey);
    if (foundKey) IconComponent = ICON_MAP[foundKey];
  }

  if (IconComponent) return <IconComponent className={className} />;
  
  // 3. If it's a single character or starts with a non-alphanumeric, treat as emoji/text
  const isEmoji = !/^[a-zA-Z0-9]+$/.test(iconKey) || iconKey.length <= 2;
  if (isEmoji) return <span className={className}>{iconKey}</span>;
  
  // 4. Default fallback
  return <Fallback className={className} />;
};

// ─── TYPES ──────────────────────────────────────────────────────────────────

interface MobileViewProps {
  game: LifeGameHook;
  currentView: ViewType;
  onViewChange: (v: ViewType) => void;
}

// ─── FOCUS MODE (POMODORO) ──────────────────────────────────────────────────

const FocusModeOverlay = ({ task, block, onClose, onComplete }: any) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col items-center justify-center p-8 text-white"
    >
      <div className="absolute top-10 right-8">
        <button onClick={onClose} className="p-4 bg-white/5 rounded-full backdrop-blur-md">
          <XIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="text-center space-y-4 mb-12">
        <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
          {block.title}
        </div>
        <h2 className="text-3xl font-black leading-tight uppercase tracking-tight max-w-xs mx-auto">
          {task.text}
        </h2>
      </div>

      <div className="relative mb-16">
        <div className="w-64 h-64 rounded-full border-2 border-white/5 flex items-center justify-center">
          <div className="text-6xl font-black tracking-tighter tabular-nums">
            {formatTime(seconds)}
          </div>
        </div>
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border-t-2 border-indigo-500 rounded-full"
        />
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={() => setIsActive(!isActive)}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-white/10 text-white' : 'bg-white text-slate-950 shadow-xl'}`}
        >
          {isActive ? <Square className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current translate-x-1" />}
        </button>
        <button 
          onClick={onComplete}
          className="px-10 py-5 bg-indigo-600 rounded-[2rem] font-black uppercase text-sm tracking-widest shadow-xl shadow-indigo-600/30 active:scale-95 transition-transform"
        >
          Finalizar Táctica
        </button>
      </div>
    </motion.div>
  );
};

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

export const MobileView: React.FC<MobileViewProps> = ({ game, currentView, onViewChange }) => {
  const { state, habits, handleFinanceInput, addTacticTask, toggleHabit, handleCompleteTask } = game;
  const [activeTab, setActiveTab] = useState<'HOME' | 'CAPTURE' | 'MORE'>('HOME');
  
  // Quick Entry State
  const [newTaskText, setNewTaskText] = useState('');
  const [financeAmount, setFinanceAmount] = useState('');
  const [financeDesc, setFinanceDesc] = useState('');
  const [financeType, setFinanceType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  
  const [focusTask, setFocusTask] = useState<{task: any, block: any} | null>(null);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  // 1. Get Top 3 Urgent Blocks
  const urgentBlocks = useMemo(() => {
    return state.taskBlocks
      .filter(b => b.section === 'TODAY' && (b.priorityType === 'URGENT' || (b.priorityLevel && b.priorityLevel <= 3)))
      .sort((a, b) => (a.priorityLevel || 99) - (b.priorityLevel || 99))
      .slice(0, 2);
  }, [state.taskBlocks]);

  // 2. All Today Tasks
  const todayTasks = useMemo(() => {
    const tasks: any[] = [];
    state.taskBlocks.filter(b => b.section === 'TODAY').forEach(b => {
      b.tasks.forEach(t => tasks.push({ ...t, block: b }));
      (b.stages || []).forEach(s => {
        s.tasks.forEach(t => tasks.push({ ...t, block: b, stage: s }));
      });
    });
    return tasks.filter(t => !t.isCompleted);
  }, [state.taskBlocks]);

  // 3. Mochila Tasks (Inbox)
  const backpackCount = useMemo(() => {
    return state.taskBlocks
      .filter(b => b.section === 'POSTPONED')
      .reduce((acc, b) => acc + b.tasks.length, 0);
  }, [state.taskBlocks]);

  // 4. Finance Categories from System
  const currentCategories = useMemo(() => {
    return state.financeCategories.filter(c => c.type === financeType);
  }, [state.financeCategories, financeType]);

  // 5. Handlers
  const quickAddTask = () => {
    if (!newTaskText.trim()) return;
    let targetBlock = state.taskBlocks.find(b => b.title === '🚀 Mi Proyecto') || state.taskBlocks[0];
    addTacticTask(targetBlock.id, newTaskText);
    setNewTaskText('');
    SoundService.play('SUCCESS');
  };

  const quickFinanceLog = (catLabel?: string) => {
    const amt = parseFloat(financeAmount);
    if (isNaN(amt) || amt <= 0) return;
    handleFinanceInput(amt, financeDesc || catLabel || (financeType === 'INCOME' ? 'Ingreso Rápido' : 'Gasto Rápido'), financeType);
    setFinanceAmount('');
    setFinanceDesc('');
    SoundService.play(financeType === 'INCOME' ? 'CASH' : 'DAMAGE');
  };

  const startFocus = (task: any, block: any) => {
    SoundService.play('POWER_UP');
    setFocusTask({ task, block });
  };

  const finishFocusTask = () => {
    if (!focusTask) return;
    handleCompleteTask(focusTask.block.id, focusTask.task.id);
    setFocusTask(null);
  };

  const handleQuickComplete = (blockId: string, taskId: string) => {
    setCompletingTaskId(taskId);
    SoundService.play('SUCCESS');
    setTimeout(() => {
      handleCompleteTask(blockId, taskId);
      setCompletingTaskId(null);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col font-sans pb-24 overflow-x-hidden">
      
      {/* FOCUS MODE OVERLAY */}
      <AnimatePresence>
        {focusTask && (
          <FocusModeOverlay 
            task={focusTask.task} 
            block={focusTask.block} 
            onClose={() => setFocusTask(null)}
            onComplete={finishFocusTask}
          />
        )}
      </AnimatePresence>

      {/* ULTRA COMPACT HEADER */}
      <div className="bg-white/80 backdrop-blur-xl px-6 pt-10 pb-4 sticky top-0 z-50 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-2">
           <ZapIcon className="w-4 h-4 text-amber-500 fill-current" />
           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-800">Elite Remote</span>
        </div>
        <div className="flex items-center gap-2">
           <div className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-2 py-1 rounded-md uppercase tracking-widest">
              Día {state.currentDay}
           </div>
           {backpackCount > 0 && (
             <div className="text-[8px] font-black text-slate-400 bg-slate-50 px-2 py-1 rounded-md uppercase tracking-widest">
                📦 {backpackCount}
             </div>
           )}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 px-5 pt-4 space-y-8">
        <AnimatePresence mode="wait">
          
          {/* TAB: HOME (REVISIÓN) */}
          {activeTab === 'HOME' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* VITALS SLIM GRID */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950 p-5 rounded-[2rem] text-white flex flex-col gap-1 shadow-2xl shadow-slate-900/20 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-5"><TargetIcon className="w-14 h-14" /></div>
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Identidad</span>
                   <div className="text-2xl font-black tabular-nums">{state.identityScore}%</div>
                   <div className="w-full h-1 bg-white/5 rounded-full mt-2">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(0, state.identityScore)}%` }} className="h-full bg-indigo-500" />
                   </div>
                </div>
                <div className="bg-emerald-500 p-5 rounded-[2rem] text-white flex flex-col gap-1 shadow-2xl shadow-emerald-500/20 relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-5"><Wallet className="w-14 h-14" /></div>
                   <span className="text-[8px] font-black text-emerald-100/60 uppercase tracking-widest">Caja Libre</span>
                   <div className="text-xl font-black tabular-nums">RD${state.walletBalance.toLocaleString()}</div>
                </div>
              </div>

              {/* HABITS QUICK CHECK */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Hábitos Críticos</h3>
                  <span className="text-[9px] font-black text-indigo-500">{habits.filter(h => h.completed).length}/{habits.length}</span>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {habits.map(h => (
                    <button 
                      key={h.id} 
                      onClick={() => toggleHabit(h.id)}
                      className={`shrink-0 w-28 p-4 rounded-3xl border transition-all duration-300 ${h.completed ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white border-slate-100 text-slate-400 shadow-sm'}`}
                    >
                      <div className="flex flex-col gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${h.completed ? 'bg-white/20' : 'bg-slate-50'}`}>
                           {h.completed ? <CheckCircleIcon className="w-5 h-5" /> : <RenderIcon iconKey={h.icon} className="w-5 h-5" />}
                        </div>
                        <p className={`text-[9px] font-black leading-tight text-left uppercase tracking-tighter ${h.completed ? 'text-white' : 'text-slate-600'}`}>{h.label}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* ZONA ROJA (Urgente) */}
              {urgentBlocks.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 px-1">
                    Zona Roja <FlameIcon className="w-3 h-3 text-red-500 fill-current" />
                  </h3>
                  <div className="space-y-3">
                    {urgentBlocks.map(block => {
                      const catDef = state.taskCategories?.find((c: any) => c.label === block.category);
                      const blockIcon = catDef?.iconKey || block.iconKey;
                      return (
                      <div
                        key={block.id}
                        onClick={() => startFocus({ text: block.title, id: 'block-main' }, block)}
                        className="bg-white p-5 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between group active:scale-95 transition-all"
                      >
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500">
                               <RenderIcon iconKey={blockIcon} className="w-6 h-6" fallbackIcon={BriefcaseIcon} />
                            </div>
                            <div className="min-w-0">
                               <p className="text-sm font-black text-slate-800 uppercase leading-tight break-words">{block.title}</p>
                               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{block.category}</p>
                            </div>
                         </div>
                         <Play className="w-4 h-4 text-slate-200 fill-current" />
                      </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* LISTA DE HOY (Lista Real) */}
              <div className="space-y-4">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Lista de Hoy</h3>
                <div className="space-y-3">
                   {todayTasks.length > 0 ? todayTasks.slice(0, 10).map((t) => {
                     return (
                     <motion.div
                       key={t.id}
                       layout
                       className={`w-full p-4 pr-5 rounded-[2rem] border flex items-center gap-4 shadow-sm overflow-hidden relative transition-all duration-300 ${completingTaskId === t.id ? 'bg-emerald-500 border-emerald-500 border-opacity-50 scale-[0.98]' : 'bg-white border-slate-100'}`}
                     >
                       <button
                         onClick={(e) => { e.stopPropagation(); handleQuickComplete(t.block.id, t.id); }}
                         className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shrink-0 active:scale-90 ${completingTaskId === t.id ? 'bg-white text-emerald-500' : 'text-slate-400'}`}
                         style={completingTaskId !== t.id ? { backgroundColor: `${COLOR_HEX[t.block.color || 'slate']}18` } : {}}
                       >
                          {completingTaskId === t.id
                            ? <CheckIcon className="w-6 h-6 stroke-[4]" />
                            : <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLOR_HEX[t.block.color || 'slate'] ?? '#64748b' }} />}
                       </button>
                       
                       <div className="flex-1 min-w-0" onClick={() => startFocus(t, t.block)}>
                         <p className={`text-[11px] font-black uppercase leading-snug break-words transition-colors ${completingTaskId === t.id ? 'text-white' : 'text-slate-800'}`}>{t.text}</p>
                         <p className={`text-[8px] font-bold uppercase tracking-tight mt-0.5 transition-colors ${completingTaskId === t.id ? 'text-white/70' : 'text-slate-300'}`}>{t.block.title}</p>
                       </div>

                       <ChevronRight className={`w-3 h-3 shrink-0 transition-colors ${completingTaskId === t.id ? 'text-white/40' : 'text-slate-200'}`} />
                     </motion.div>
                     );
                   }) : (
                     <div className="py-10 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 gap-2">
                        <ListTodo className="w-6 h-6 opacity-20" />
                        <p className="text-[9px] font-black uppercase">Nada más por hoy</p>
                     </div>
                   )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB: CAPTURE (ENTRADA RÁPIDA AVANZADA) */}
          {activeTab === 'CAPTURE' && (
            <motion.div 
              key="capture"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Centro de Captura</h2>
              
              {/* TASK INBOX */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
                <div className="flex items-center gap-3 mb-5">
                   <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center"><ZapIcon className="w-4 h-4" /></div>
                   <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mochila (Nueva Tarea)</h3>
                </div>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="¿Qué necesitas hacer?"
                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-300"
                  />
                  <button 
                    onClick={quickAddTask}
                    className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-transform flex items-center justify-center gap-3"
                  >
                    <PlusCircle className="w-5 h-5 text-indigo-400" />
                    Capturar Tarea
                  </button>
                </div>
              </div>

              {/* ADVANCED FINANCE LOG */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-100/50">
                <div className="flex items-center justify-between mb-6">
                   <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${financeType === 'EXPENSE' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                         {financeType === 'EXPENSE' ? <ArrowDownCircle className="w-5 h-5" /> : <ArrowUpCircle className="w-5 h-5" />}
                      </div>
                      <h3 className="text-[11px] font-black uppercase text-slate-800 tracking-widest">{financeType === 'EXPENSE' ? 'Nuevo Gasto' : 'Nuevo Ingreso'}</h3>
                   </div>
                </div>

                <div className="space-y-6">
                  {/* AMOUNT INPUT */}
                  <div className="relative">
                    <span className={`absolute left-5 top-1/2 -translate-y-1/2 font-black text-xl ${financeType === 'EXPENSE' ? 'text-red-300' : 'text-emerald-300'}`}>RD$</span>
                    <input 
                      type="number" 
                      value={financeAmount}
                      onChange={(e) => setFinanceAmount(e.target.value)}
                      placeholder="0.00"
                      className={`w-full p-6 pl-16 bg-slate-50 border border-slate-100 rounded-[2rem] text-3xl font-black outline-none transition-all placeholder:text-slate-200 ${financeType === 'EXPENSE' ? 'focus:ring-4 focus:ring-red-500/10 focus:border-red-500' : 'focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500'}`}
                    />
                  </div>

                  {/* CONCEPT INPUT */}
                  <input 
                    type="text" 
                    value={financeDesc}
                    onChange={(e) => setFinanceDesc(e.target.value)}
                    placeholder="Concepto (opcional)..."
                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-slate-200 transition-all"
                  />

                  {/* CATEGORY GRID (DYNAMIC) */}
                  <div className="space-y-3">
                     <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest px-1">Categorías de {financeType === 'EXPENSE' ? 'Gasto' : 'Ingreso'}</p>
                     <div className="grid grid-cols-4 gap-2">
                        {currentCategories.slice(0, 8).map(cat => (
                           <button 
                             key={cat.id} 
                             onClick={() => quickFinanceLog(cat.label)}
                             className="flex flex-col items-center gap-2 group active:scale-90 transition-transform"
                           >
                              <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all ${financeType === 'EXPENSE' ? 'bg-red-50 border-red-100 text-red-500 active:bg-red-500 active:text-white' : 'bg-emerald-50 border-emerald-100 text-emerald-500 active:bg-emerald-500 active:text-white'}`}>
                                 <RenderIcon iconKey={cat.iconKey} className="w-6 h-6" fallback="💰" />
                              </div>
                              <span className="text-[8px] font-black uppercase text-slate-400 truncate w-full text-center">{cat.label}</span>
                           </button>
                        ))}
                     </div>
                  </div>

                  {/* DOUBLE ACTION BUTTONS */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                     <button 
                       onClick={() => { setFinanceType('EXPENSE'); quickFinanceLog(); }}
                       className={`py-5 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${financeType === 'EXPENSE' ? 'bg-red-600 text-white shadow-red-500/30' : 'bg-slate-100 text-slate-400'}`}
                     >
                       <ArrowDownCircle className="w-5 h-5" />
                       - Gasto
                     </button>
                     <button 
                       onClick={() => { setFinanceType('INCOME'); quickFinanceLog(); }}
                       className={`py-5 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${financeType === 'INCOME' ? 'bg-emerald-600 text-white shadow-emerald-500/30' : 'bg-slate-100 text-slate-400'}`}
                     >
                       <ArrowUpCircle className="w-5 h-5" />
                       + Ingreso
                     </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB: MORE (PANEL DE ÉLITE) */}
          {activeTab === 'MORE' && (
             <motion.div 
               key="more"
               initial={{ opacity: 0, x: 10 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -10 }}
               className="space-y-6"
             >
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Opciones de Élite</h2>
                <div className="grid grid-cols-1 gap-4">
                   <button onClick={() => onViewChange('FINANCE')} className="p-6 bg-white border border-slate-100 rounded-[2.5rem] flex items-center justify-between active:bg-slate-50 transition-all shadow-sm">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><Wallet className="w-6 h-6" /></div>
                         <div className="text-left">
                            <span className="text-sm font-black uppercase text-slate-800 block">Gestión de Capital</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Balances y Deudas</span>
                         </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300" />
                   </button>
                   <button onClick={() => onViewChange('SETTINGS')} className="p-6 bg-white border border-slate-100 rounded-[2.5rem] flex items-center justify-between active:bg-slate-50 transition-all shadow-sm">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center"><SettingsIcon className="w-6 h-6" /></div>
                         <div className="text-left">
                            <span className="text-sm font-black uppercase text-slate-800 block">Configuración</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Ajustes del Sistema</span>
                         </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-300" />
                   </button>
                </div>

                <div className="py-8 text-center space-y-2">
                   <div className="w-10 h-10 bg-indigo-50 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50"><TimerIcon className="w-5 h-5" /></div>
                   <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Versión 4.0 • Elite Remote</p>
                </div>
             </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* SUPER SLIM FOOTER NAVIGATION */}
      <div className="fixed bottom-0 left-0 right-0 px-6 pb-8 z-[100]">
        <div className="bg-slate-950/95 backdrop-blur-xl p-1.5 rounded-full border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center justify-between">
           <button 
             onClick={() => { SoundService.play('CLICK'); setActiveTab('HOME'); }}
             className={`flex-1 py-3 flex flex-col items-center gap-1 transition-all ${activeTab === 'HOME' ? 'text-white' : 'text-slate-600'}`}
           >
              <DashboardIcon className="w-5 h-5" />
              <span className="text-[7px] font-black uppercase tracking-widest">Vitals</span>
           </button>
           
           <button 
             onClick={() => { SoundService.play('POWER_UP'); setActiveTab('CAPTURE'); }}
             className={`w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-90 border-4 border-slate-900 ${activeTab === 'CAPTURE' ? 'text-indigo-600 scale-105' : 'text-slate-950'}`}
           >
              <Plus className="w-7 h-7" strokeWidth={3} />
           </button>

           <button 
             onClick={() => { SoundService.play('CLICK'); setActiveTab('MORE'); }}
             className={`flex-1 py-3 flex flex-col items-center gap-1 transition-all ${activeTab === 'MORE' ? 'text-white' : 'text-slate-600'}`}
           >
              <Menu className="w-5 h-5" />
              <span className="text-[7px] font-black uppercase tracking-widest">More</span>
           </button>
        </div>
      </div>

    </div>
  );
};
