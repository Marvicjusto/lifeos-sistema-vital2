
import React from 'react';
import { X } from 'lucide-react';

interface ModalExpandedProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const ModalExpanded: React.FC<ModalExpandedProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/95 backdrop-blur-md sm:p-6 animate-fade-in m-0 p-0 w-screen h-screen" onClick={onClose}>
       <div className="w-full max-w-4xl h-[90vh] sm:max-h-[90vh] overflow-y-auto bg-[#f8fafc] rounded-t-3xl sm:rounded-3xl shadow-2xl relative animate-[pop_0.3s_cubic-bezier(0.34,1.56,0.64,1)]" onClick={e => e.stopPropagation()}>
          <button onClick={onClose} className="absolute top-4 right-4 bg-slate-200 hover:bg-slate-300 p-2 rounded-full z-50 text-slate-500 transition-colors"><X className="w-6 h-6" /></button>
          <div className="p-1 h-full">{children}</div>
       </div>
    </div>
  );
};
