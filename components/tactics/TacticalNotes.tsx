
import React, { useState, useRef } from 'react';
import { StickyNote, Plus, Maximize2, Trash2, Bold, Italic, List } from 'lucide-react';
import { NoteItem } from '../../types';
import { ModalExpanded } from '../ModalExpanded';
import { SoundService } from '../../services/soundService';

interface TacticalNotesProps {
  notes: NoteItem[];
  onAddNote: (title: string, content: string, color: string) => void;
  onUpdateNote: (id: string, content: string) => void;
  onDeleteNote: (id: string) => void;
}

export const TacticalNotes: React.FC<TacticalNotesProps> = ({ notes, onAddNote, onUpdateNote, onDeleteNote }) => {
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteColor, setNewNoteColor] = useState('bg-[#fffdf5]');
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);
  const noteTextAreaRef = useRef<HTMLTextAreaElement>(null);

  const handleCreateNote = () => {
     if (newNoteTitle) {
        onAddNote(newNoteTitle, '', newNoteColor);
        setNewNoteTitle('');
        setIsAddingNote(false);
        SoundService.play('SUCCESS');
     }
  };

  const insertFormat = (format: 'BOLD' | 'ITALIC' | 'H1' | 'H2' | 'LIST') => {
     const textarea = noteTextAreaRef.current;
     if (!textarea || !expandedNoteId) return;

     const start = textarea.selectionStart;
     const end = textarea.selectionEnd;
     const text = textarea.value;
     const before = text.substring(0, start);
     const selection = text.substring(start, end);
     const after = text.substring(end);

     let newText = '';
     let newCursorPos = end;

     switch (format) {
        case 'BOLD': newText = `${before}**${selection}**${after}`; newCursorPos = end + 4; break;
        case 'ITALIC': newText = `${before}_${selection}_${after}`; newCursorPos = end + 2; break;
        case 'H1': newText = `${before}\n# ${selection}${after}`; newCursorPos = end + 3; break;
        case 'H2': newText = `${before}\n## ${selection}${after}`; newCursorPos = end + 4; break;
        case 'LIST': newText = `${before}\n- ${selection}${after}`; newCursorPos = end + 3; break;
     }

     onUpdateNote(expandedNoteId, newText);
     setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
     }, 0);
  };

  const renderExpandedNote = () => {
     const note = notes.find(n => n.id === expandedNoteId);
     if (!note) return null;

     return (
        <div className={`w-full h-full flex flex-col ${note.color} relative`}>
           <div className="flex justify-between items-start mb-4 p-8 pb-0">
              <input className="text-3xl font-black text-slate-800 bg-transparent outline-none flex-1 border-b border-transparent focus:border-slate-300 placeholder:text-slate-400 mr-8" value={note.title} disabled />
              <button onClick={() => { if(confirm("¿Borrar nota permanentemente?")) { onDeleteNote(note.id); setExpandedNoteId(null); } }} className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"><Trash2 className="w-6 h-6"/></button>
           </div>
           <div className="px-8 py-2 flex items-center gap-2 border-b border-slate-900/5 mb-4 mx-8">
              <button onClick={() => insertFormat('BOLD')} className="p-2 hover:bg-black/5 rounded text-slate-600"><Bold className="w-4 h-4" /></button>
              <button onClick={() => insertFormat('ITALIC')} className="p-2 hover:bg-black/5 rounded text-slate-600"><Italic className="w-4 h-4" /></button>
              <div className="w-px h-4 bg-slate-300 mx-1"></div>
              <button onClick={() => insertFormat('H1')} className="p-2 hover:bg-black/5 rounded text-slate-600 font-black text-xs">H1</button>
              <button onClick={() => insertFormat('H2')} className="p-2 hover:bg-black/5 rounded text-slate-600 font-bold text-xs">H2</button>
              <div className="w-px h-4 bg-slate-300 mx-1"></div>
              <button onClick={() => insertFormat('LIST')} className="p-2 hover:bg-black/5 rounded text-slate-600"><List className="w-4 h-4" /></button>
           </div>
           <div className="flex-1 px-8 pb-8">
              <textarea ref={noteTextAreaRef} className="w-full h-full bg-transparent text-lg text-slate-700 font-medium leading-relaxed resize-none outline-none font-mono" value={note.content} onChange={(e) => onUpdateNote(note.id, e.target.value)} placeholder="Escribe tus pensamientos..." autoFocus />
           </div>
           <div className="text-right text-[10px] text-slate-400 font-mono p-4 bg-black/5">Última edición: {new Date(note.lastEdited).toLocaleDateString()}</div>
        </div>
     );
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
        <ModalExpanded isOpen={!!expandedNoteId} onClose={() => setExpandedNoteId(null)}>{renderExpandedNote()}</ModalExpanded>
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight flex items-center gap-2"><StickyNote className="w-5 h-5 text-indigo-500"/> Notas Tácticas</h3>
            <button onClick={() => setIsAddingNote(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors flex items-center gap-2"><Plus className="w-4 h-4"/> Nueva Nota</button>
        </div>

        {isAddingNote && (
            <div className="bg-[#fffdf5] p-6 rounded-3xl border-2 border-slate-200 shadow-lg mb-6 animate-[pop_0.2s_ease-out] relative">
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-slate-200 to-transparent rounded-bl-lg"></div>
                <input autoFocus className="w-full text-sm font-bold text-slate-800 placeholder:text-slate-400 border-none outline-none mb-4 bg-transparent" placeholder="Título de la nota..." value={newNoteTitle} onChange={e => setNewNoteTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreateNote()} />
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {['bg-[#fffdf5]', 'bg-red-50', 'bg-blue-50', 'bg-green-50', 'bg-purple-50'].map(c => (<button key={c} onClick={() => setNewNoteColor(c)} className={`w-6 h-6 rounded-full border border-slate-200 ${c} ${newNoteColor === c ? 'ring-2 ring-indigo-400 scale-110' : ''}`}></button>))}
                </div>
                <div className="flex justify-end gap-2 mt-2"><button onClick={() => setIsAddingNote(false)} className="text-xs font-bold text-slate-400 px-3 py-1">Cancelar</button><button onClick={handleCreateNote} className="text-xs font-bold bg-indigo-600 text-white px-4 py-1.5 rounded-lg">Guardar</button></div>
            </div>
        )}

        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {notes.map(note => (
                <div key={note.id} className={`break-inside-avoid p-6 rounded-3xl shadow-sm border border-slate-200/60 hover:shadow-lg transition-all relative group cursor-pointer ${note.color}`} onClick={() => setExpandedNoteId(note.id)}>
                    <div className="flex justify-between items-start mb-2 relative z-10">
                    <h4 className="font-black text-slate-800 text-sm leading-tight pr-4">{note.title}</h4>
                    <button onClick={(e) => {e.stopPropagation(); setExpandedNoteId(note.id)}} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-indigo-500"><Maximize2 className="w-3 h-3"/></button>
                    </div>
                    <div className="text-xs text-slate-600 font-medium leading-relaxed font-mono line-clamp-6 relative z-10 whitespace-pre-wrap">{note.content}</div>
                    <div className="text-[9px] text-slate-400 font-mono mt-4 text-right relative z-10 border-t border-slate-800/5 pt-2">{new Date(note.lastEdited).toLocaleDateString()}</div>
                </div>
            ))}
        </div>
    </div>
  );
};
