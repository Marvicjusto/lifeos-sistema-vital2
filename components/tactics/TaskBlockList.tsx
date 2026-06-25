
import React, { useState, useEffect } from 'react';
import {
  Plus, Check, Trash2, Edit2, ChevronDown, ChevronRight,
  Repeat, CalendarDays, ArrowRightLeft, GripVertical,
  Ghost, Briefcase, Play, Pause, Clock, Flag, AlertTriangle, Globe, EyeOff, Eye, Snowflake,
  Cloud, Sun, Moon
} from 'lucide-react';
import { SimpleTaskBlock, SimpleTaskItem, TaskCategoryDef, TaskPreset } from '../../types';
import { extractEmoji } from '../../services/geminiService';
import { SoundService } from '../../services/soundService';
import { ConfettiService } from '../../services/confettiService';
import { TacticBlockEditorModal } from './modals/TacticBlockEditorModal';

interface TaskBlockListProps {
  blocks: SimpleTaskBlock[];
  taskCategories: TaskCategoryDef[];
  activeSection: 'TODAY' | 'POSTPONED' | 'TOMORROW';
  activeFilter: string;
  presets?: TaskPreset[];
  onCreateBlock: (title: string, section: 'TODAY' | 'POSTPONED' | 'TOMORROW', category: string, icon: string, color: string) => void;
  onDeleteBlock: (id: string) => void;
  onMoveBlock: (id: string, section: 'TODAY' | 'POSTPONED' | 'TOMORROW') => void;
  onReorderBlocks?: (fromId: string, toId: string) => void;
  onAddTask: (blockId: string, text: string, categoryName?: string, categoryEmoji?: string, categoryColor?: string) => void;
  onDeleteTask: (blockId: string, taskId: string) => void;
  onUpdateTask: (blockId: string, taskId: string, updates: any) => void;
  onCompleteTask: (blockId: string, taskId: string, clientX: number, clientY: number) => void;
  onUpdateFullBlock: (id: string, title: string, category: string, icon: string, color: string, tasks: SimpleTaskItem[], dueDate?: number, stages?: any[]) => void;
  onSaveAsPreset?: (title: string, category: string, iconKey: string, color: string, tasks: string[]) => void;
  onApplyPreset?: (presetId: string, blockId: string) => void;
  onDeletePreset?: (id: string) => void;
  onStartStageTimer?: (blockId: string, stageId: string) => void;
  onStopStageTimer?: (blockId: string, stageId: string) => void;
  onToggleStageTask?: (blockId: string, stageId: string, taskId: string) => void;
  onAddTaskToStage?: (blockId: string, stageId: string, text: string) => void;
  onConvertToWebProject?: (blockId: string) => void;
  onHibernateBlock?: (id: string) => void;
  onMoveTaskToSection?: (blockId: string, taskId: string, section: 'TODAY' | 'POSTPONED' | 'TOMORROW') => void;
  hibernatedBlocks?: SimpleTaskBlock[];
  AVAILABLE_ICONS: any;
}

// Formats seconds into "Xh Mm" or "M:SS"
const formatTimer = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

// Due date badge color and label
const getDueDateInfo = (dueDate: number): { label: string; cls: string } => {
  const now = Date.now();
  const diffDays = Math.ceil((dueDate - now) / 86400000);
  if (diffDays < 0) return { label: `Vencida hace ${Math.abs(diffDays)}d`, cls: 'bg-red-100 text-red-600 border-red-200' };
  if (diffDays === 0) return { label: 'Entrega hoy', cls: 'bg-red-100 text-red-600 border-red-200' };
  if (diffDays <= 3) return { label: `${diffDays}d restantes`, cls: 'bg-amber-100 text-amber-700 border-amber-200' };
  if (diffDays <= 7) return { label: `${diffDays}d restantes`, cls: 'bg-yellow-50 text-yellow-700 border-yellow-200' };
  return { label: new Date(dueDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }), cls: 'bg-slate-100 text-slate-500 border-slate-200' };
};

export const TaskBlockList: React.FC<TaskBlockListProps> = ({
  blocks, taskCategories, activeSection, activeFilter,
  presets = [],
  onCreateBlock, onDeleteBlock, onMoveBlock, onReorderBlocks, onAddTask, onDeleteTask, onUpdateTask, onCompleteTask, onUpdateFullBlock,
  onSaveAsPreset, onApplyPreset, onDeletePreset,
  onStartStageTimer, onStopStageTimer, onToggleStageTask, onAddTaskToStage,
  onConvertToWebProject,
  onHibernateBlock,
  onMoveTaskToSection,
  hibernatedBlocks,
  AVAILABLE_ICONS
}) => {
  const [newTaskTexts, setNewTaskTexts] = useState<{[key: string]: string}>({});
  const [editingBlock, setEditingBlock] = useState<SimpleTaskBlock | null>(null);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('blockEditModalChange', { detail: !!editingBlock }));
  }, [editingBlock]);

  const [colCount, setColCount] = useState(3);
  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth >= 1280) setColCount(3);
      else if (window.innerWidth >= 768) setColCount(2);
      else setColCount(1);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  const getColumns = (items: any[]) => {
    const cols: any[][] = Array.from({ length: colCount }, () => []);
    items.forEach((item, i) => cols[i % colCount].push(item));
    return cols;
  };

  // Live clock for running timers (updates every second only if needed)
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const hasActiveTimers = blocks.some(b => (b.stages || []).some(s => s.activeTimerStart));
    if (!hasActiveTimers) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [blocks]);

  // Block-level collapse (empty blocks collapsed by default)
  const [collapsedBlocks, setCollapsedBlocks] = useState<{[blockId: string]: boolean}>({});
  const [emptyOpen, setEmptyOpen] = useState(false);
  const [hibernatedOpen, setHibernatedOpen] = useState(false);

  const isBlockCollapsed = (blockId: string, _isEmpty: boolean) => {
    if (collapsedBlocks[blockId] !== undefined) return collapsedBlocks[blockId];
    return true; // collapsed by default
  };

  const toggleBlockCollapse = (blockId: string, isEmpty: boolean) => {
    setCollapsedBlocks(prev => ({ ...prev, [blockId]: !isBlockCollapsed(blockId, isEmpty) }));
    SoundService.play('CLICK');
  };

  // Collapsed stages per block
  const [collapsedStages, setCollapsedStages] = useState<{[key: string]: boolean}>({});
  const [stageTaskInputs, setStageTaskInputs] = useState<{[key: string]: string}>({});

  const toggleStageCollapse = (blockId: string, stageId: string) => {
    const key = `${blockId}-${stageId}`;
    setCollapsedStages(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isStageCollapsed = (blockId: string, stageId: string) => {
    return collapsedStages[`${blockId}-${stageId}`] ?? true;
  };

  // undefined or true = collapsed (default), false = expanded
  const [collapsedTaskGroups, setCollapsedTaskGroups] = useState<{[key: string]: boolean}>({});

  // Block-level drag & drop
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [dragOverBlockId, setDragOverBlockId] = useState<string | null>(null);

  // Grouping management
  const [groupInputVisible, setGroupInputVisible] = useState<string | null>(null);
  const [groupInputText, setGroupInputText] = useState('');

  // Drag and drop for groups
  const [groupOrders, setGroupOrders] = useState<{[blockId: string]: string[]}>({});
  const [draggingGroup, setDraggingGroup] = useState<{blockId: string, name: string} | null>(null);
  const [dragOverGroup, setDragOverGroup] = useState<string | null>(null);

  // Collapsed by default: key not set (undefined) or true = collapsed
  const isGroupCollapsed = (key: string) => collapsedTaskGroups[key] !== false;

  const toggleTaskGroup = (blockId: string, groupKey: string) => {
    const key = `${blockId}-${groupKey}`;
    setCollapsedTaskGroups(prev => ({ ...prev, [key]: prev[key] !== false ? false : true }));
    SoundService.play('CLICK');
  };

  const getOrderedGroups = (blockId: string, groupNames: string[]): string[] => {
    const order = groupOrders[blockId];
    if (!order) return groupNames;
    return [
      ...order.filter(n => groupNames.includes(n)),
      ...groupNames.filter(n => !order.includes(n))
    ];
  };

  const handleGroupDragStart = (e: React.DragEvent, blockId: string, name: string) => {
    e.stopPropagation();
    setDraggingGroup({ blockId, name });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleGroupDragOver = (e: React.DragEvent, blockId: string, name: string) => {
    e.preventDefault();
    if (draggingGroup?.blockId === blockId) {
      setDragOverGroup(`${blockId}-${name}`);
    }
  };

  const handleGroupDrop = (blockId: string, targetName: string, allGroupNames: string[]) => {
    if (!draggingGroup || draggingGroup.blockId !== blockId || draggingGroup.name === targetName) {
      setDraggingGroup(null);
      setDragOverGroup(null);
      return;
    }
    const current = getOrderedGroups(blockId, allGroupNames);
    const fromIdx = current.indexOf(draggingGroup.name);
    const toIdx = current.indexOf(targetName);
    const newOrder = [...current];
    newOrder.splice(fromIdx, 1);
    newOrder.splice(toIdx, 0, draggingGroup.name);
    setGroupOrders(prev => ({ ...prev, [blockId]: newOrder }));
    setDraggingGroup(null);
    setDragOverGroup(null);
  };

  const handleBlockDragStart = (e: React.DragEvent, blockId: string) => {
    // Only fire if NOT dragging a group inside
    if (draggingGroup) return;
    setDraggingBlockId(blockId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleBlockDragOver = (e: React.DragEvent, blockId: string) => {
    e.preventDefault();
    if (draggingBlockId && draggingBlockId !== blockId) {
      setDragOverBlockId(blockId);
    }
  };

  const handleBlockDrop = (targetId: string) => {
    if (draggingBlockId && draggingBlockId !== targetId) {
      onReorderBlocks?.(draggingBlockId, targetId);
    }
    setDraggingBlockId(null);
    setDragOverBlockId(null);
  };

  const handleCreateTask = (blockId: string) => {
    const text = newTaskTexts[blockId];
    if (!text?.trim()) return;
    onAddTask(blockId, text);
    setNewTaskTexts(prev => ({ ...prev, [blockId]: '' }));
    SoundService.play('CLICK');
  };

  const handleCreateGroupTask = (blockId: string, groupData: { name: string, emoji: string, color: string }) => {
    if (!groupInputText.trim()) return;
    onAddTask(blockId, groupInputText, groupData.name, groupData.emoji, groupData.color);
    setGroupInputText('');
    setGroupInputVisible(null);
    SoundService.play('CLICK');
  };

  const withTasks = blocks.filter(b => ((b.tasks?.length || 0) + (b.stages?.reduce((a, s) => a + (s.tasks?.length || 0), 0) || 0)) > 0);
  const empty = blocks.filter(b => ((b.tasks?.length || 0) + (b.stages?.reduce((a, s) => a + (s.tasks?.length || 0), 0) || 0)) === 0);
  const renderBlock = (block: SimpleTaskBlock) => {
          const def = taskCategories.find(c => c.label === block.category);
          const Icon = def ? (AVAILABLE_ICONS[def.iconKey] || Briefcase) : Briefcase;
          const color = def ? def.color : 'indigo';

          const groups: Record<string, { tasks: SimpleTaskItem[], emoji: string, color: string }> = {};
          const noCategoryTasks: SimpleTaskItem[] = [];

          // Completed recurring tasks stay visible inline (reset next day)
          block.tasks.forEach(t => {
            if (t.categoryName?.trim()) {
              const name = t.categoryName.trim();
              if (!groups[name]) {
                groups[name] = {
                  tasks: [],
                  emoji: t.categoryEmoji || '📋',
                  color: t.categoryColor || 'slate'
                };
              }
              groups[name].tasks.push(t);
            } else {
              noCategoryTasks.push(t);
            }
          });

          const allTasksCount = (block.tasks?.length || 0) + (block.stages?.reduce((acc, s) => acc + (s.tasks?.length || 0), 0) || 0);
  const isEmpty = allTasksCount === 0;
          const containerClass = isEmpty
            ? 'bg-transparent border-dashed border-slate-300 opacity-40 hover:opacity-100 hover:border-slate-400'
            : (block as any).lastInteraction && (Date.now() - (block as any).lastInteraction) > (15 * 24 * 60 * 60 * 1000) && block.tasks.some(t => !t.isCompleted)
              ? 'bg-amber-50/50 border-amber-900/20 grayscale-[0.3] hover:grayscale-0'
              : 'bg-white border-slate-200';

          const orderedGroupNames = getOrderedGroups(block.id, Object.keys(groups));
          const isDraggedOver = dragOverBlockId === block.id;
          const isDragging = draggingBlockId === block.id;


          return (
            <div key={block.id} className="group relative mb-6 break-inside-avoid">
              <div className="opacity-0 group-hover:opacity-100 transition-all duration-200 absolute right-0 -top-12 z-30 scale-90 group-hover:scale-100 pointer-events-none group-hover:pointer-events-auto">
                <div className="absolute -bottom-6 left-0 right-0 h-6 bg-transparent" />
                <div className="flex gap-1 bg-white/95 backdrop-blur-md p-1.5 rounded-xl shadow-md border border-slate-200">
                  {activeSection !== 'TOMORROW' && (
                    <button onClick={(e) => { e.stopPropagation(); onMoveBlock(block.id, 'TOMORROW'); }} className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Mover a Mañana"><Cloud className="w-4 h-4" /></button>
                  )}
                  {activeSection !== 'POSTPONED' && (
                    <button onClick={(e) => { e.stopPropagation(); onMoveBlock(block.id, 'POSTPONED'); }} className="p-1.5 text-slate-400 hover:text-purple-500 hover:bg-purple-50 rounded-lg transition-colors" title="Posponer (Sin fecha)"><Moon className="w-4 h-4" /></button>
                  )}
                  {activeSection !== 'TODAY' && (
                    <button onClick={(e) => { e.stopPropagation(); onMoveBlock(block.id, 'TODAY'); }} className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Mover a Hoy"><Sun className="w-4 h-4" /></button>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); setEditingBlock(block); }} className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Editar"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={(e) => { e.stopPropagation(); onHibernateBlock?.(block.id); SoundService.play('CLICK'); }} className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors" title="Hibernar"><EyeOff className="w-4 h-4" /></button>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteBlock(block.id); }} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div
                id={`block-${block.id}`}
                draggable
                onDragStart={e => handleBlockDragStart(e, block.id)}
                onDragOver={e => handleBlockDragOver(e, block.id)}
                onDrop={() => handleBlockDrop(block.id)}
                onDragEnd={() => { setDraggingBlockId(null); setDragOverBlockId(null); }}
                className={`flex flex-col rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden
                  ${containerClass}
                  ${isDragging ? 'opacity-40 scale-95' : ''}
                  ${isDraggedOver ? 'ring-2 ring-indigo-400 ring-offset-2' : ''}
                `}
              >

              <div className="absolute top-0 left-0 w-full h-12 overflow-hidden rounded-t-[calc(1rem-1px)] pointer-events-none z-0">
                <div className={`absolute top-0 right-0 p-3 rounded-bl-2xl rounded-tr-[calc(1rem-1px)] ${isEmpty ? 'text-slate-300' : `bg-${color}-50 text-${color}-500`}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className={`h-1 w-full ${isEmpty ? 'bg-slate-200' : (activeSection === 'TODAY' ? 'bg-amber-400' : 'bg-indigo-400')}`} />
              </div>

              <div className={`relative z-10 flex flex-col ${isBlockCollapsed(block.id, isEmpty) ? 'px-4 py-3' : 'p-6 pt-7'}`}>
                <div className={`flex justify-between items-start pt-1 ${isBlockCollapsed(block.id, isEmpty) ? 'mb-0 pb-0 border-none' : 'mb-3 pr-0 border-b border-slate-50 pb-2'}`}>
                  <div
                    className="flex-1 min-w-0 pr-2 flex items-start gap-1.5 cursor-pointer group/collapse"
                    onClick={() => toggleBlockCollapse(block.id, isEmpty)}
                  >
                    <span className="shrink-0 mt-0.5">
                      {isBlockCollapsed(block.id, isEmpty)
                        ? <ChevronRight className="w-3 h-3 text-slate-300 group-hover/collapse:text-slate-500" />
                        : <ChevronDown className="w-3 h-3 text-slate-300 group-hover/collapse:text-slate-500" />
                      }
                    </span>
                    <div className="min-w-0">
                      <h3 className={`font-black text-sm uppercase leading-tight ${isEmpty ? 'text-slate-400' : 'text-slate-800'}`}>
                        {block.title}
                      </h3>
                      {block.dueDate && (() => {
                        const di = getDueDateInfo(block.dueDate);
                        return (
                          <div className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full border text-[10px] font-black ${di.cls}`}>
                            <Flag className="w-2.5 h-2.5" />
                            {di.label}
                          </div>
                        );
                      })()}
                    </div>
                    {!isEmpty && (
                      <span className="text-[10px] font-bold text-slate-300 shrink-0 ml-1">
                        {(block.tasks?.length || 0) + (block.stages?.reduce((a, s) => a + s.tasks.length, 0) || 0)}
                      </span>
                    )}
                  </div>

                </div>

                {!isBlockCollapsed(block.id, isEmpty) && (
                <><div className="flex flex-col gap-4 mb-4">
                  {/* UNIFIED STAGES (Formerly Groups + Stages) */}
                  {(block.stages || []).length > 0 && (
                    <div className="space-y-4">
                      {getOrderedGroups(block.id, (block.stages || []).map(s => s.name)).map(stageName => {
                        const stage = (block.stages || []).find(s => s.name === stageName)!;
                        const groupKey = `${block.id}-${stage.id}`;
                        const isCol = isGroupCollapsed(groupKey);
                        const isAddingToGroup = groupInputVisible === groupKey;
                        const isDragOver = dragOverGroup === groupKey;
                        
                        const isRunning = !!stage.activeTimerStart;
                        const elapsed = isRunning
                          ? stage.totalTimeSpent + Math.floor((now - stage.activeTimerStart!) / 1000)
                          : stage.totalTimeSpent;
                        const allocatedSecs = (stage.allocatedHours || 0) * 3600;
                        const pct = allocatedSecs > 0 ? Math.min(100, (elapsed / allocatedSecs) * 100) : 0;
                        const isOver = elapsed > allocatedSecs && allocatedSecs > 0;
                        const doneCount = stage.tasks.filter(t => t.isCompleted).length;
                        const stageColor = stage.color || 'indigo';

                        return (
                          <div
                            key={stage.id}
                            className={`flex flex-col transition-all rounded-xl border ${isRunning ? 'border-indigo-300 shadow-md shadow-indigo-100' : 'border-transparent'} ${isDragOver ? 'ring-2 ring-indigo-400 ring-offset-1' : ''} ${draggingGroup?.blockId === block.id && draggingGroup?.name === stage.name ? 'opacity-50' : ''}`}
                            draggable
                            onDragStart={e => handleGroupDragStart(e, block.id, stage.name)}
                            onDragOver={e => handleGroupDragOver(e, block.id, stage.name)}
                            onDrop={() => handleGroupDrop(block.id, stage.name, (block.stages || []).map(s => s.name))}
                            onDragEnd={() => { setDraggingGroup(null); setDragOverGroup(null); }}
                          >
                            <div className={`flex items-center justify-between py-1.5 px-2 rounded-xl transition-all border-l-4 mb-0.5 border-${stageColor}-400 ${isRunning ? 'bg-indigo-50' : `bg-${stageColor}-50/50`} group/header`}>
                              {/* DRAG HANDLE */}
                              <div className="mr-1 text-slate-300 cursor-grab active:cursor-grabbing opacity-40 hover:opacity-100">
                                <GripVertical className="w-3.5 h-3.5" />
                              </div>

                              <button
                                onClick={() => toggleTaskGroup(block.id, stage.id)}
                                className="flex-1 flex items-center gap-2 text-left min-w-0"
                              >
                                <span className="text-sm">{stage.emoji || '📋'}</span>
                                <span className={`text-[11px] font-black uppercase tracking-wider truncate ${isRunning ? 'text-indigo-700' : `text-${stageColor}-700`}`}>
                                  {stage.name}
                                </span>
                                <span className="text-[10px] font-bold opacity-30">({doneCount}/{stage.tasks.length})</span>
                              </button>

                              <div className="flex items-center gap-1.5">
                                {/* Timer display */}
                                { (elapsed > 0 || isRunning) && (
                                  <div className="flex items-center gap-1 mr-1">
                                    {isOver && <AlertTriangle className="w-3 h-3 text-amber-500" />}
                                    <span className={`text-[10px] font-black tabular-nums font-mono ${isRunning ? 'text-indigo-600' : 'text-slate-500'} ${isOver ? 'text-amber-600' : ''}`}>
                                      {formatTimer(elapsed)}
                                    </span>
                                  </div>
                                )}

                                {/* Timer button */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    isRunning ? onStopStageTimer?.(block.id, stage.id) : onStartStageTimer?.(block.id, stage.id);
                                  }}
                                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all ${isRunning ? 'bg-indigo-500 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-400 hover:text-indigo-500 hover:border-indigo-300'}`}
                                >
                                  {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                                </button>

                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setGroupInputVisible(isAddingToGroup ? null : groupKey);
                                    setGroupInputText('');
                                    if (isCol) toggleTaskGroup(block.id, stage.id);
                                  }}
                                  className={`p-1 rounded-md transition-all hover:bg-${stageColor}-200/50 text-${stageColor}-600`}
                                  title="Añadir tarea"
                                >
                                  <Plus className={`w-3.5 h-3.5 transition-transform ${isAddingToGroup ? 'rotate-45' : ''}`} />
                                </button>
                                
                                <button onClick={(e) => { e.stopPropagation(); toggleTaskGroup(block.id, stage.id); }}>
                                  {isCol ? <ChevronRight className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                                </button>
                              </div>
                            </div>

                            {/* Progress bar */}
                            {allocatedSecs > 0 && (
                              <div className="h-0.5 bg-slate-100 mx-2 overflow-hidden rounded-full">
                                <div
                                  className={`h-full transition-all ${isOver ? 'bg-amber-400' : isRunning ? 'bg-indigo-400' : 'bg-emerald-400'}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            )}

                            {!isCol && (
                              <div className="flex flex-col gap-0.5 animate-fade-in pl-1 pt-1">
                                {isAddingToGroup && (
                                  <div className="flex items-center gap-2 px-2 py-1.5 mb-1 bg-white border border-dashed border-indigo-200 rounded-lg shadow-sm mx-2">
                                    <input
                                      autoFocus
                                      className="flex-1 bg-transparent text-[11px] font-bold text-slate-600 outline-none placeholder:text-slate-300"
                                      placeholder={`Nueva en ${stage.name}...`}
                                      value={groupInputText}
                                      onChange={e => setGroupInputText(e.target.value)}
                                      onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                           if (groupInputText.trim()) {
                                              onAddTaskToStage?.(block.id, stage.id, groupInputText.trim());
                                              setGroupInputText('');
                                              setGroupInputVisible(null);
                                              SoundService.play('CLICK');
                                           }
                                        }
                                        if (e.key === 'Escape') setGroupInputVisible(null);
                                      }}
                                    />
                                    <button
                                      onClick={() => {
                                        if (groupInputText.trim()) {
                                          onAddTaskToStage?.(block.id, stage.id, groupInputText.trim());
                                          setGroupInputText('');
                                          setGroupInputVisible(null);
                                          SoundService.play('CLICK');
                                        }
                                      }}
                                      disabled={!groupInputText.trim()}
                                      className="w-5 h-5 flex items-center justify-center bg-indigo-600 disabled:opacity-30 text-white rounded-md"
                                    >
                                      <Check className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                                {stage.tasks.map(task => {
                                  const recType = (task.recurrence as any)?.type || 'NONE';
                                  const isUrgent = task.priorityType === 'URGENT';
                                  const isImportant = task.priorityType === 'IMPORTANT';
                                  const pLevel = task.priorityLevel;

                                  return (
                                    <div 
                                      key={task.id} 
                                      className={`group/item flex items-center p-2 rounded-xl cursor-pointer transition-all border-2 
                                        ${task.isCompleted ? 'opacity-50 border-transparent' : 'hover:bg-slate-50 border-transparent'}
                                        ${!task.isCompleted && isUrgent ? 'border-red-400 bg-red-50/50 shadow-sm shadow-red-100' : ''}
                                        ${!task.isCompleted && isImportant ? 'border-amber-400 bg-amber-50/50 shadow-sm shadow-amber-100' : ''}
                                      `}
                                    >
                                      <div className="flex items-center gap-3 flex-1 min-w-0" onClick={e => {
                                        if (!task.isCompleted) {
                                          SoundService.play('COMPLETE');
                                          ConfettiService.miniBlast(e.clientX, e.clientY);
                                        } else {
                                          SoundService.play('CLICK');
                                        }
                                        onToggleStageTask?.(block.id, stage.id, task.id);
                                      }}>
                                        <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${task.isCompleted ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 group-hover/item:border-indigo-500'}`}>
                                          {task.isCompleted && <Check className="w-3 h-3 text-emerald-500" />}
                                        </div>

                                        
                                        {/* Priority Number */}
                                        {!task.isCompleted && (isUrgent || isImportant) && (
                                          <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${isUrgent ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                                            {pLevel}
                                          </div>
                                        )}

                                        <span className={`text-xs font-medium text-fade-right ${task.isCompleted ? 'line-through text-slate-400' : 'text-slate-700'} ${!task.isCompleted && (isUrgent || isImportant) ? 'font-black' : ''}`}>
                                          {task.text}
                                        </span>
                                        
                                        {recType !== 'NONE' && (
                                          <div className={`p-1 rounded shrink-0 ${task.isCompleted ? 'bg-slate-50 text-slate-300' : 'bg-amber-50 text-amber-500'}`} title="Tarea Recurrente">
                                            {recType === 'DAILY' ? <Repeat className="w-2.5 h-2.5" /> : <CalendarDays className="w-2.5 h-2.5" />}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* UNGROUPED TASKS (Legacy / Loose) */}
                  {noCategoryTasks.length > 0 && (
                    <div className="flex flex-col gap-1 animate-fade-in">
                      <div className="px-2 py-1 text-[9px] font-black text-slate-300 uppercase tracking-widest">Sin Grupo</div>
                      {noCategoryTasks.map(task => {
                        const recType = (task.recurrence as any)?.type || 'NONE';
                        const isUrgent = task.priorityType === 'URGENT';
                        const isImportant = task.priorityType === 'IMPORTANT';
                        const pLevel = task.priorityLevel;

                        return (
                          <div 
                            key={task.id} 
                            className={`group/item flex items-center p-2 rounded-xl border-2 cursor-pointer transition-all 
                              ${task.isCompleted ? 'opacity-50 border-transparent' : 'hover:bg-slate-50 border-transparent'}
                              ${!task.isCompleted && isUrgent ? 'border-red-400 bg-red-50/50 shadow-sm shadow-red-100' : ''}
                              ${!task.isCompleted && isImportant ? 'border-amber-400 bg-amber-50/50 shadow-sm shadow-amber-100' : ''}
                            `}
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0" onClick={e => !task.isCompleted && onCompleteTask(block.id, task.id, e.clientX, e.clientY)}>
                              <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center transition-all shrink-0 ${task.isCompleted ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 group-hover/item:border-indigo-500'}`}>
                                {task.isCompleted && <Check className="w-3 h-3 text-emerald-500" />}
                              </div>



                              {/* Priority Number */}
                              {!task.isCompleted && (isUrgent || isImportant) && (
                                <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${isUrgent ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                                  {pLevel}
                                </div>
                              )}

                              <span className={`text-xs font-medium text-fade-right ${task.isCompleted ? 'line-through text-slate-400' : 'text-slate-700'} ${!task.isCompleted && (isUrgent || isImportant) ? 'font-black' : ''}`}>
                                {task.text}
                              </span>
                              
                              {recType !== 'NONE' && (
                                <div className={`p-1 rounded shrink-0 ${task.isCompleted ? 'bg-slate-50 text-slate-300' : 'bg-amber-50 text-amber-500'}`} title="Tarea Recurrente">
                                  {recType === 'DAILY' ? <Repeat className="w-2.5 h-2.5" /> : <CalendarDays className="w-2.5 h-2.5" />}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* TASK INPUT */}
                <div className="pt-4 border-t border-slate-100/50">
                  {isEmpty && (
                    <div className="flex flex-col gap-2 pb-3">
                      <div className="flex items-center justify-start pl-1">
                        <Ghost className="w-4 h-4 text-slate-300 animate-pulse" />
                      </div>
                      <button 
                        onClick={() => {
                          if (confirm('¿Convertir esta lista en un Proyecto Web Profesional con sus 8 fases y Scope?')) {
                            onConvertToWebProject?.(block.id);
                          }
                        }}
                        className="mx-1 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-[9px] font-black uppercase tracking-widest border border-blue-100 transition-all flex items-center justify-center gap-2"
                      >
                         <Globe className="w-3.5 h-3.5" /> Convertir a Proyecto Web
                      </button>
                    </div>
                  )}
                  <div className="flex items-center gap-2 bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 rounded-2xl px-3 py-2 transition-all">
                    <input
                      value={newTaskTexts[block.id] || ''}
                      onChange={e => setNewTaskTexts(prev => ({ ...prev, [block.id]: e.target.value }))}
                      onKeyDown={e => e.key === 'Enter' && handleCreateTask(block.id)}
                      className="flex-1 bg-transparent text-xs font-bold outline-none text-slate-700 placeholder:text-slate-300"
                      placeholder="Añadir táctica..."
                    />
                    <button
                      onClick={() => handleCreateTask(block.id)}
                      disabled={!newTaskTexts[block.id]?.trim()}
                      className={`shrink-0 transition-colors ${isEmpty ? 'text-slate-300 hover:text-slate-400' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                </> )}
              </div>
            </div>
          </div>
          );
        };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <TacticBlockEditorModal
        isOpen={!!editingBlock}
        onClose={() => setEditingBlock(null)}
        block={editingBlock}
        taskCategories={taskCategories}
        AVAILABLE_ICONS={AVAILABLE_ICONS}
        onSave={onUpdateFullBlock}
        onDeleteBlock={onDeleteBlock}
        onSaveAsPreset={onSaveAsPreset}
        presets={presets}
        onApplyPreset={onApplyPreset}
        onDeletePreset={onDeletePreset}
        onConvertToWebProject={onConvertToWebProject}
      />

      <div className={`grid ${colCount === 1 ? 'grid-cols-1' : colCount === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-4 items-start`}>
        {getColumns(withTasks).map((col, i) => (
          <div key={`col-${i}`} className="flex flex-col">
            {col.map(b => renderBlock(b))}
          </div>
        ))}
      </div>
      {empty.length > 0 && (
        <div className="mt-2">
          <button
            onClick={() => { setEmptyOpen(!emptyOpen); SoundService.play('CLICK'); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
          >
            {emptyOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            Listas vacías ({empty.length})
          </button>
          {emptyOpen && (
            <div className={`grid ${colCount === 1 ? 'grid-cols-1' : colCount === 2 ? 'grid-cols-2' : 'grid-cols-3'} gap-4 items-start mt-3`}>
              {getColumns(empty).map((col, i) => (
                <div key={`col-empty-${i}`} className="flex flex-col">
                  {col.map(b => renderBlock(b))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {(hibernatedBlocks?.length ?? 0) > 0 && (
        <div className="mt-4">
          <button
            onClick={() => { setHibernatedOpen(!hibernatedOpen); SoundService.play('CLICK'); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all"
          >
            <Snowflake className="w-3 h-3" />
            Hibernadas ({hibernatedBlocks?.length})
          </button>
          {hibernatedOpen && (
            <div className="flex flex-col gap-1 mt-2">
              {hibernatedBlocks?.map(b => (
                <div key={b.id} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-dashed border-slate-200">
                  <Snowflake className="w-3 h-3 text-indigo-300 shrink-0" />
                  <span className="text-xs font-bold text-slate-400 flex-1 truncate">{b.title}</span>
                  <span className="text-[10px] text-slate-300">
                    {(b.tasks.length + (b.stages?.reduce((a, s) => a + s.tasks.length, 0) || 0))} tareas
                  </span>
                  <button
                    onClick={() => { onHibernateBlock?.(b.id); SoundService.play('CLICK'); }}
                    className="p-1 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Reactivar"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
