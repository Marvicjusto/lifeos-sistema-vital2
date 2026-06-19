
import React from 'react';
import { Move, EyeOff, Scaling } from 'lucide-react';
import { WidgetConfig } from '../types';

interface DashboardWidgetProps {
  widget: WidgetConfig;
  index: number;
  isEditMode: boolean;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnter: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onToggleVisibility: (id: string) => void;
  onResizeStart: (e: React.MouseEvent, id: string, colSpan: number) => void;
  onClick: (widget: WidgetConfig) => void;
  children: React.ReactNode;
}

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
  widget,
  index,
  isEditMode,
  onDragStart,
  onDragEnter,
  onToggleVisibility,
  onResizeStart,
  onClick,
  children
}) => {
  if (!widget.isVisible && !isEditMode) return null;

  const isCompact = widget.colSpan <= 3;
  const gridClass = `col-span-12 md:col-span-${widget.colSpan}`;
  // Height adjustments based on type are handled by CSS class or passed props, keeping it simple here
  const heightClass = isCompact ? 'h-32 md:h-40' : (widget.type === 'IDENTITY' || widget.type === 'GAUGE') ? 'h-auto min-h-[16rem] md:h-64' : 'h-auto min-h-[18rem]';

  return (
    <div 
      className={`${gridClass} ${heightClass} relative group/widget transition-all duration-200 select-none
         ${isEditMode ? 'cursor-move ring-2 ring-transparent hover:ring-indigo-400 rounded-2xl' : ''}
         min-w-[85vw] md:min-w-0 snap-center
      `}
      draggable={isEditMode}
      onDragStart={(e) => onDragStart(e, index)}
      onDragEnter={(e) => onDragEnter(e, index)}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => onClick(widget)}
    >
      {isEditMode && (
        <div className="absolute inset-0 z-50 rounded-2xl border-2 border-dashed border-slate-300 group-hover/widget:border-indigo-500 bg-white/10 backdrop-blur-[1px] transition-all">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover/widget:opacity-60 transition-opacity"><Move className="w-8 h-8 text-indigo-600" /></div>
           <button onClick={(e) => { e.stopPropagation(); onToggleVisibility(widget.id); }} className="absolute top-2 left-2 bg-white p-1.5 rounded-lg shadow-sm text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"><EyeOff className="w-4 h-4" /></button>
           <div className="absolute bottom-0 right-0 p-2 cursor-ew-resize group/handle hidden md:block" onMouseDown={(e) => onResizeStart(e, widget.id, widget.colSpan)}><div className="w-8 h-8 bg-indigo-500 rounded-tl-xl rounded-br-xl shadow-lg flex items-center justify-center text-white transition-transform group-hover/handle:scale-110 active:scale-95"><Scaling className="w-4 h-4" /></div></div>
           <div className="absolute bottom-2 left-2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded font-mono font-bold opacity-0 group-hover/widget:opacity-100 pointer-events-none">{widget.colSpan < 4 ? 'MODO WIDGET' : 'MODO APP'} ({widget.colSpan}/12)</div>
        </div>
      )}
      <div className={`h-full w-full transition-all ${!widget.isVisible ? 'opacity-40 grayscale blur-sm' : ''} ${isCompact && !isEditMode ? 'cursor-pointer hover:scale-[1.02] active:scale-95 transition-transform' : ''}`}>
        {children}
      </div>
    </div>
  );
};
