
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Tag, Home, Wifi, Zap, Droplets, Smartphone, Music, Shield, Car, Heart, Coffee, ShoppingBag, Gamepad, Tv, Dumbbell, Book, Briefcase, CreditCard, Landmark, Plane, Shirt, Gift } from 'lucide-react';
import { TaskCategoryDef } from '../../types';

interface CategoriesPanelProps {
  taskCategories: TaskCategoryDef[];
  addCategory: (label: string, iconKey: string, color: string) => void;
  updateCategory: (updates: Partial<TaskCategoryDef> & { id: string }) => void;
  deleteCategory: (id: string) => void;
  filterList: (list: any[], key: string) => any[];
}

// Icon Mapping
const AVAILABLE_ICONS: {[key: string]: React.ElementType} = {
  Tag, Home, Wifi, Zap, Droplets, Smartphone, Music, Shield, Car, Heart, Coffee, ShoppingBag,
  Gamepad, Tv, Dumbbell, Book, Briefcase, CreditCard, Landmark, Plane, Shirt, Gift
};

// Available Colors
const AVAILABLE_COLORS = [
  'indigo', 'blue', 'emerald', 'amber', 'red', 'purple', 'pink', 'orange', 'cyan', 'lime', 'fuchsia'
];

export const CategoriesPanel: React.FC<CategoriesPanelProps> = ({ taskCategories, addCategory, updateCategory, deleteCategory, filterList }) => {
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatLabel, setEditCatLabel] = useState('');
  const [editCatColor, setEditCatColor] = useState('indigo');
  const [editCatIcon, setEditCatIcon] = useState('Tag');
  const [isAddingCat, setIsAddingCat] = useState(false);

  const handleSaveCategory = () => {
     if (!editCatLabel) return;
     if (editingCatId) {
        updateCategory({ id: editingCatId, label: editCatLabel, color: editCatColor, iconKey: editCatIcon });
        setEditingCatId(null);
     } else if (isAddingCat) {
        addCategory(editCatLabel, editCatIcon, editCatColor);
        setIsAddingCat(false);
     }
     setEditCatLabel('');
     setEditCatColor('indigo');
     setEditCatIcon('Tag');
  };

  const startEditCategory = (cat: TaskCategoryDef) => {
     setEditingCatId(cat.id);
     setEditCatLabel(cat.label);
     setEditCatColor(cat.color);
     setEditCatIcon(cat.iconKey);
     setIsAddingCat(false);
  };

  const startAddCategory = () => {
     setIsAddingCat(true);
     setEditingCatId(null);
     setEditCatLabel('');
     setEditCatColor('indigo');
     setEditCatIcon('Tag');
  };

  return (
    <div className="space-y-6"> 
        {/* Category Editor */}
        {(isAddingCat || editingCatId) && (
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-indigo-200 animate-fade-in relative">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">{editingCatId ? 'Editar Categoría' : 'Nueva Categoría'}</h4>
                <div className="space-y-4">
                    <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Nombre</label>
                    <input className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 outline-none focus:border-indigo-500" value={editCatLabel} onChange={e => setEditCatLabel(e.target.value)} placeholder="Ej: TRABAJO" autoFocus />
                    </div>
                    
                    <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Color</label>
                    <div className="flex flex-wrap gap-2">
                        {AVAILABLE_COLORS.map(c => (
                            <button key={c} onClick={() => setEditCatColor(c)} className={`w-6 h-6 rounded-full bg-${c}-500 transition-transform ${editCatColor === c ? 'scale-125 ring-2 ring-slate-300' : 'hover:scale-110'}`} />
                        ))}
                    </div>
                    </div>

                    <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Icono</label>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar p-1">
                        {Object.keys(AVAILABLE_ICONS).map(k => {
                            const Icon = AVAILABLE_ICONS[k];
                            return (
                                <button key={k} onClick={() => setEditCatIcon(k)} className={`p-2 rounded-lg transition-all ${editCatIcon === k ? 'bg-slate-800 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50'}`}>
                                <Icon className="w-4 h-4" />
                                </button>
                            );
                        })}
                    </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                    <button onClick={handleSaveCategory} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wide">Guardar</button>
                    <button onClick={() => { setIsAddingCat(false); setEditingCatId(null); }} className="px-6 bg-slate-200 text-slate-500 font-bold py-3 rounded-xl text-xs uppercase hover:bg-slate-300">Cancelar</button>
                    </div>
                </div>
            </div>
        )}

        {!isAddingCat && !editingCatId && (
            <button onClick={startAddCategory} className="w-full py-4 border-2 border-dashed border-indigo-200 text-indigo-500 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2 uppercase tracking-wide"><Plus className="w-4 h-4"/> Crear Nueva Categoría</button>
        )}

        <div className="space-y-3">
            {filterList(taskCategories, 'label').length > 0 ? filterList(taskCategories, 'label').map(c => {
                const Icon = AVAILABLE_ICONS[c.iconKey] || Tag;
                return ( 
                    <div key={c.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 shadow-sm"> 
                    <div className="flex items-center gap-4"> 
                        <div className={`w-10 h-10 bg-${c.color}-50 text-${c.color}-500 rounded-xl flex items-center justify-center`}><Icon className="w-5 h-5" /></div> 
                        <div> <div className="font-black text-sm text-slate-800">{c.label}</div> <div className="text-[10px] text-slate-400 font-mono">Categoría de Tarea</div> </div> 
                    </div> 
                    <div className="flex gap-2">
                        <button onClick={() => startEditCategory(c)} className="p-2 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"><Edit2 className="w-4 h-4"/></button>
                        <button onClick={() => deleteCategory && deleteCategory(c.id)} className="bg-white border border-slate-200 text-slate-300 hover:text-red-500 hover:border-red-200 hover:bg-red-50 p-2 rounded-lg transition-all"><Trash2 className="w-4 h-4"/></button> 
                    </div>
                    </div> 
                );
            }) : <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">No hay categorías definidas.</div>} 
        </div>
    </div> 
  );
};
