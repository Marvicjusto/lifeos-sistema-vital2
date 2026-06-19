
import React from 'react';
import { ListTodo, Trash2 } from 'lucide-react';
import { SimpleTaskBlock } from '../../types';

interface TaskBlocksPanelProps {
  taskBlocks: SimpleTaskBlock[];
  deleteTacticBlock: (id: string) => void;
  filterList: (list: any[], key: string) => any[];
}

export const TaskBlocksPanel: React.FC<TaskBlocksPanelProps> = ({ taskBlocks, deleteTacticBlock, filterList }) => {
  return (
    <div className="space-y-4"> 
        {filterList(taskBlocks, 'title').length > 0 ? filterList(taskBlocks, 'title').map(b => ( 
            <div key={b.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 shadow-sm"> 
                <div className="flex items-center gap-4"> 
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center"><ListTodo className="w-5 h-5" /></div> 
                    <div> 
                        <div className="font-black text-sm text-slate-800">{b.title}</div> 
                        <div className="text-[10px] text-slate-400 font-mono flex gap-2"> <span>{b.tasks.length} Tareas</span> <span>•</span> <span>{b.section}</span> </div> 
                    </div> 
                </div> 
                <button onClick={() => deleteTacticBlock && deleteTacticBlock(b.id)} className="bg-white border border-slate-200 text-slate-300 hover:text-red-500 hover:border-red-200 hover:bg-red-50 p-2 rounded-lg transition-all"><Trash2 className="w-4 h-4"/></button> 
            </div> 
        )) : <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">No hay listas de tareas.</div>} 
    </div>
  );
};
