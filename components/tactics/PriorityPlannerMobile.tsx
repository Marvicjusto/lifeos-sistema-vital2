import React, { useMemo } from 'react';
import { 
  Star, Flame, ShieldAlert,
  ArrowDownToLine, Zap, Plus, X, ArrowUp, GripVertical
} from 'lucide-react';
import { 
  DndContext, closestCenter, useSensor, useSensors, 
  PointerSensor, DragEndEvent
} from '@dnd-kit/core';
import { 
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SimpleTaskBlock } from '../../types';
import { SoundService } from '../../services/soundService';

const SortableMobileBlock = ({ block, idx, handleRemoveFromPriority, swapPriority, total }: any) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: block.id, 
    data: { type: 'MOBILE_BLOCK', block } 
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`relative group bg-white border rounded-2xl p-3 flex flex-col gap-2 shadow-sm transition-all
        ${isDragging ? 'opacity-50 scale-95 border-indigo-300 shadow-xl z-50' : 'border-slate-200'}
      `}
    >
      <div className="flex items-center gap-3">
        <div {...attributes} {...listeners} className="p-2 -ml-2 text-slate-300 active:text-indigo-500 cursor-grab active:cursor-grabbing">
          <GripVertical className="w-5 h-5" />
        </div>
        <div className="w-6 h-6 bg-indigo-500 text-white rounded-lg flex items-center justify-center font-black text-xs shrink-0 shadow-md">
          {idx + 1}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black text-slate-800 truncate">{block.title}</p>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter truncate">{block.category}</p>
        </div>
        <button onClick={() => handleRemoveFromPriority(block.id)} className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 rounded-xl">
          <X className="w-4 h-4" />
        </button>
      </div>
      
      {/* UP/DOWN CONTROLS (Still available for quick taps) */}
      <div className="flex items-center gap-1 border-t border-slate-100 pt-2 mt-1">
         <button 
           onClick={() => swapPriority(idx, idx - 1)}
           disabled={idx === 0}
           className="flex-1 py-1.5 bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-lg disabled:opacity-30 flex items-center justify-center transition-colors"
         >
           <ArrowUp className="w-4 h-4" />
         </button>
         <button 
           onClick={() => swapPriority(idx, idx + 1)}
           disabled={idx === total - 1}
           className="flex-1 py-1.5 bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-lg disabled:opacity-30 flex items-center justify-center transition-colors"
         >
           <ArrowDownToLine className="w-4 h-4 rotate-180" />
         </button>
      </div>
    </div>
  );
};

interface PriorityPlannerMobileProps {
  game: any;
}

export const PriorityPlannerMobile: React.FC<PriorityPlannerMobileProps> = ({ game }) => {
  const { state: { taskBlocks }, setPriorityOrder } = game;

  const activeBlocks = useMemo(() => {
    return taskBlocks.filter((b: SimpleTaskBlock) => {
      const hasTasks = b.tasks.length > 0 || (b.stages || []).some(s => s.tasks.length > 0);
      return (b.section === 'TODAY' || b.section === 'POSTPONED') && hasTasks;
    });
  }, [taskBlocks]);

  // Stable list of prioritized blocks
  const prioritizedBlocks = useMemo(() => {
    return activeBlocks
      .filter((b: SimpleTaskBlock) => !!b.priorityType)
      .sort((a: any, b: any) => (a.priorityLevel || 0) - (b.priorityLevel || 0));
  }, [activeBlocks]);

  const backpackBlocks = useMemo(() => {
    return activeBlocks.filter((b: SimpleTaskBlock) => !b.priorityType);
  }, [activeBlocks]);

  const handleAddToPriority = (blockId: string) => {
    SoundService.play('CLICK');
    const newOrder = [...prioritizedBlocks.map(b => b.id), blockId];
    setPriorityOrder(newOrder);
  };

  const handleRemoveFromPriority = (blockId: string) => {
    SoundService.play('CLICK');
    const newOrder = prioritizedBlocks.filter(b => b.id !== blockId).map(b => b.id);
    setPriorityOrder(newOrder);
  };

  const swapPriority = (idx1: number, idx2: number) => {
    if (idx1 < 0 || idx2 < 0 || idx1 >= prioritizedBlocks.length || idx2 >= prioritizedBlocks.length) return;
    SoundService.play('CLICK');
    const arr = prioritizedBlocks.map(b => b.id);
    const temp = arr[idx1];
    arr[idx1] = arr[idx2];
    arr[idx2] = temp;
    setPriorityOrder(arr);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      SoundService.play('CLICK');
      const oldIndex = prioritizedBlocks.findIndex(b => b.id === active.id);
      const newIndex = prioritizedBlocks.findIndex(b => b.id === over.id);
      const newOrder = arrayMove(prioritizedBlocks.map(b => b.id), oldIndex, newIndex);
      setPriorityOrder(newOrder);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in pb-10">
      {/* HEADER */}
      <div className="bg-slate-900 p-6 rounded-[32px] shadow-2xl relative border border-white/5 overflow-hidden">
         <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
            <Zap className="w-32 h-32 text-indigo-400 rotate-12" />
         </div>
         <div className="relative z-10 flex flex-col gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-600 text-white rounded-[20px] flex items-center justify-center shadow-xl shadow-red-500/20">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight leading-none mb-1">Élite Móvil</h2>
              <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest opacity-80">Organiza tu enfoque</p>
            </div>
         </div>
      </div>

      {/* PRIORITIZED SECTION */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 px-2">
           <div className="w-6 h-6 bg-indigo-500/10 text-indigo-600 rounded-lg flex items-center justify-center border border-indigo-500/20">
              <ShieldAlert className="w-3 h-3" />
           </div>
           <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">En Orden de Batalla</h3>
        </div>

        <div className="flex flex-col gap-2 min-h-[100px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-[24px] p-3">
          {prioritizedBlocks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 py-8">
              <ArrowDownToLine className="w-6 h-6 text-indigo-300 mb-2" />
              <p className="text-[10px] font-black uppercase tracking-widest text-center">Sin misiones</p>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={prioritizedBlocks.map((b: any) => b.id)} strategy={verticalListSortingStrategy}>
                {prioritizedBlocks.map((block, idx) => (
                  <SortableMobileBlock 
                    key={block.id} 
                    block={block} 
                    idx={idx} 
                    total={prioritizedBlocks.length}
                    handleRemoveFromPriority={handleRemoveFromPriority}
                    swapPriority={swapPriority}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      {/* BACKPACK SECTION */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 px-2 mt-4">
           <div className="w-6 h-6 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center border border-slate-200">
              <Star className="w-3 h-3" />
           </div>
           <h3 className="text-xs font-black text-slate-700 uppercase tracking-widest">Mochila</h3>
        </div>

        <div className="flex flex-col gap-2">
          {backpackBlocks.length === 0 ? (
             <div className="text-center py-6 text-[10px] font-bold text-slate-400 uppercase border-2 border-dashed border-slate-200 rounded-[24px]">Vacío</div>
          ) : (
             backpackBlocks.map((block: any) => (
                <div key={block.id} className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-3">
                   <div className="flex-1 min-w-0">
                     <p className="text-xs font-black text-slate-700 truncate">{block.title}</p>
                     <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter truncate">{block.category}</p>
                   </div>
                   <button onClick={() => handleAddToPriority(block.id)} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl font-black">
                     <Plus className="w-4 h-4" />
                   </button>
                </div>
             ))
          )}
        </div>
      </div>

    </div>
  );
};
