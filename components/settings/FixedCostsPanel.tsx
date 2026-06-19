
import React, { useState } from 'react';
import { Plus, Check, AlertOctagon, Save, Edit2, Trash2 } from 'lucide-react';
import { FixedCost } from '../../types';

interface FixedCostsPanelProps {
  fixedCosts: FixedCost[];
  updateFixedCosts: (costs: FixedCost[]) => void;
  filterList: (list: any[], key: string) => any[];
}

export const FixedCostsPanel: React.FC<FixedCostsPanelProps> = ({ fixedCosts, updateFixedCosts, filterList }) => {
  const [isAddingCost, setIsAddingCost] = useState(false);
  const [newCostLabel, setNewCostLabel] = useState('');
  const [newCostAmount, setNewCostAmount] = useState('');
  const [newCostDay, setNewCostDay] = useState('1');
  
  const [editingCostId, setEditingCostId] = useState<string | null>(null);
  const [editCostLabel, setEditCostLabel] = useState('');
  const [editCostAmount, setEditCostAmount] = useState('');
  const [editCostDay, setEditCostDay] = useState('');

  const handleAddFixedCost = () => {
     if(newCostLabel && newCostAmount) {
        updateFixedCosts([...fixedCosts, {
           id: Date.now().toString(),
           label: newCostLabel,
           amount: parseFloat(newCostAmount),
           dueDay: parseInt(newCostDay) || 1,
           isPaid: false,
           priority: 'MEDIUM'
        }]);
        setIsAddingCost(false);
        setNewCostLabel(''); setNewCostAmount(''); setNewCostDay('1');
     }
  };

  const startEditCost = (fc: FixedCost) => {
     setEditingCostId(fc.id);
     setEditCostLabel(fc.label);
     setEditCostAmount(fc.amount.toString());
     setEditCostDay(fc.dueDay.toString());
  };

  const saveEditCost = () => {
     if(editingCostId && editCostLabel && editCostAmount) {
        const updated = fixedCosts.map(fc => fc.id === editingCostId ? {
           ...fc,
           label: editCostLabel,
           amount: parseFloat(editCostAmount),
           dueDay: parseInt(editCostDay) || 1
        } : fc);
        updateFixedCosts(updated);
        setEditingCostId(null);
     }
  };

  const handleDeleteCostAdmin = (id: string) => {
     if(confirm("¿Eliminar este costo fijo permanentemente?")) {
        const newCosts = fixedCosts.filter(c => c.id !== id);
        updateFixedCosts(newCosts);
     }
  };

  return (
    <div className="space-y-4"> 
        {/* ADD BUTTON */}
        <button onClick={() => setIsAddingCost(!isAddingCost)} className="w-full py-3 border-2 border-dashed border-emerald-200 text-emerald-600 rounded-xl text-xs font-bold hover:bg-emerald-50 transition-colors flex items-center justify-center gap-2 mb-4"><Plus className="w-4 h-4"/> AGREGAR COSTO FIJO</button>
        
        {isAddingCost && (
            <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-sm animate-fade-in mb-4 flex gap-2">
                <input placeholder="Nombre" className="flex-[2] text-xs font-bold p-2 border border-slate-200 rounded outline-none focus:border-emerald-500" value={newCostLabel} onChange={e => setNewCostLabel(e.target.value)} />
                <input type="number" placeholder="$" className="flex-1 text-xs font-bold p-2 border border-slate-200 rounded outline-none focus:border-emerald-500" value={newCostAmount} onChange={e => setNewCostAmount(e.target.value)} />
                <input type="number" placeholder="Día" className="w-16 text-xs font-bold p-2 border border-slate-200 rounded outline-none focus:border-emerald-500" value={newCostDay} onChange={e => setNewCostDay(e.target.value)} />
                <button onClick={handleAddFixedCost} className="bg-emerald-500 text-white p-2 rounded hover:bg-emerald-600"><Check className="w-4 h-4"/></button>
            </div>
        )}

        {filterList(fixedCosts, 'label').length > 0 ? filterList(fixedCosts, 'label').map(fc => ( 
            <div key={fc.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 shadow-sm"> 
                <div className="flex items-center gap-4 flex-1"> 
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center"><AlertOctagon className="w-5 h-5" /></div> 
                    <div className="flex-1"> 
                    {editingCostId === fc.id ? (
                        <div className="flex gap-2">
                            <input className="w-full text-xs font-bold border p-1 rounded" value={editCostLabel} onChange={e => setEditCostLabel(e.target.value)} />
                            <input className="w-20 text-xs font-bold border p-1 rounded" value={editCostAmount} onChange={e => setEditCostAmount(e.target.value)} />
                            <input className="w-12 text-xs font-bold border p-1 rounded" value={editCostDay} onChange={e => setEditCostDay(e.target.value)} />
                        </div>
                    ) : (
                        <>
                            <div className="font-black text-sm text-slate-800">{fc.label}</div> 
                            <div className="text-[10px] text-slate-400 font-mono flex gap-2"> <span>Día {fc.dueDay}</span> <span>•</span> <span>RD${fc.amount.toLocaleString()}</span> </div> 
                        </>
                    )}
                    </div> 
                </div> 
                <div className="flex gap-1 ml-2">
                    {editingCostId === fc.id ? (
                    <button onClick={saveEditCost} className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><Save className="w-4 h-4"/></button>
                    ) : (
                    <button onClick={() => startEditCost(fc)} className="p-2 text-slate-300 hover:text-indigo-500 hover:bg-slate-100 rounded-lg"><Edit2 className="w-4 h-4"/></button>
                    )}
                    <button onClick={() => handleDeleteCostAdmin(fc.id)} className="bg-white border border-slate-200 text-slate-300 hover:text-red-500 hover:border-red-200 hover:bg-red-50 p-2 rounded-lg transition-all"><Trash2 className="w-4 h-4"/></button> 
                </div>
            </div> 
        )) : <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">No hay costos fijos registrados.</div>} 
    </div> 
  );
};
