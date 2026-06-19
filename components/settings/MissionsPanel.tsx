
import React, { useState } from 'react';
import { Save, Edit2, Trash2 } from 'lucide-react';
import { ConquestLevel } from '../../types';

interface MissionsPanelProps {
  levels: ConquestLevel[];
  updateLevel: (updatedLevel: ConquestLevel) => void;
  deleteLevel: (id: string) => void;
  filterList: (list: any[], key: string) => any[];
}

export const MissionsPanel: React.FC<MissionsPanelProps> = ({ levels, updateLevel, deleteLevel, filterList }) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editItemValue1, setEditItemValue1] = useState(''); // Title
  const [editItemValue2, setEditItemValue2] = useState(''); // Amount

  const startGenericEdit = (id: string, val1: string, val2: string = '') => {
     setEditingItemId(id);
     setEditItemValue1(val1);
     setEditItemValue2(val2);
  };

  const saveGenericEdit = () => {
     if(!editingItemId) return;
     const existing = levels.find(l => l.id === editingItemId);
     if(existing) {
        updateLevel({
           ...existing, 
           title: editItemValue1, 
           targetAmount: parseFloat(editItemValue2) || 0 
        });
     }
     setEditingItemId(null);
  };

  return (
    <div className="space-y-4"> 
        {filterList(levels, 'title').length > 0 ? filterList(levels, 'title').map(lvl => ( 
        <div key={lvl.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 shadow-sm"> 
            <div className="flex items-center gap-4"> 
                <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center text-xl">{lvl.imageIcon || '🎯'}</div> 
                <div> 
                    {editingItemId === lvl.id ? (
                    <div className="flex flex-col gap-1">
                        <input className="text-sm font-bold border border-slate-300 rounded p-1" value={editItemValue1} onChange={e => setEditItemValue1(e.target.value)} />
                        <input type="number" placeholder="Meta $" className="text-xs border border-slate-300 rounded p-1" value={editItemValue2} onChange={e => setEditItemValue2(e.target.value)} />
                    </div>
                    ) : (
                    <>
                        <div className="font-black text-sm text-slate-800">{lvl.title}</div> 
                        <div className="text-[10px] text-slate-400 font-mono flex gap-2"> <span>{lvl.type}</span> <span>•</span> <span>{Math.round((lvl.currentAmount/lvl.targetAmount)*100)}%</span> </div> 
                    </>
                    )}
                </div> 
            </div> 
            <div className="flex items-center gap-1">
                {editingItemId === lvl.id ? (
                    <button onClick={saveGenericEdit} className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Save className="w-4 h-4"/></button>
                ) : (
                    <button onClick={() => startGenericEdit(lvl.id, lvl.title, lvl.targetAmount.toString())} className="p-2 text-slate-300 hover:text-indigo-500 rounded-lg hover:bg-slate-100"><Edit2 className="w-4 h-4"/></button>
                )}
                <button onClick={() => deleteLevel && deleteLevel(lvl.id)} className="bg-white border border-slate-200 text-slate-300 hover:text-red-500 hover:border-red-200 hover:bg-red-50 p-2 rounded-lg transition-all"><Trash2 className="w-4 h-4"/></button> 
            </div>
        </div> 
        )) : <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">No hay misiones activas.</div>} 
    </div>
  );
};
