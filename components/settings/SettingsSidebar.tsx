
import React from 'react';
import { BarChart3, Activity as ActivityIcon, Map as MapIcon, Gamepad2, AlertOctagon, Banknote, FileText, Cpu, Bomb, Search as SearchIcon, Tag, ListTodo } from 'lucide-react';

interface SettingsSidebarProps {
  adminTab: string;
  setAdminTab: (tab: any) => void;
  adminSearch: string;
  setAdminSearch: (val: string) => void;
}

export const SettingsSidebar: React.FC<SettingsSidebarProps> = ({ adminTab, setAdminTab, adminSearch, setAdminSearch }) => {
  return (
    <div className="w-full md:w-56 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 flex flex-row md:flex-col p-3 overflow-x-auto md:overflow-y-auto custom-scrollbar shrink-0 gap-2 md:gap-6 no-scrollbar">
      
      {/* MOBILE: SEARCH BAR (Only visible on mobile) */}
      <div className="md:hidden min-w-[200px] mr-2">
         <div className="relative h-full">
            <SearchIcon className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
               className="w-full pl-7 pr-2 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-bold h-full"
               placeholder="Buscar..."
               value={adminSearch}
               onChange={e => setAdminSearch(e.target.value)}
            />
         </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex md:flex-col gap-2 md:gap-1 shrink-0">
         <h4 className="hidden md:block text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2 pl-2">Estrategia</h4>
         <button onClick={() => setAdminTab('ARCHIVE')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'ARCHIVE' ? 'bg-amber-500 text-white shadow-md' : 'bg-white md:bg-transparent text-amber-600/70 border md:border-transparent border-slate-200'}`}><BarChart3 className="w-4 h-4"/> <span className="hidden md:inline">Analytics</span></button>
         <button onClick={() => setAdminTab('HABITS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'HABITS' ? 'bg-amber-500 text-white shadow-md' : 'bg-white md:bg-transparent text-amber-600/70 border md:border-transparent border-slate-200'}`}><ActivityIcon className="w-4 h-4"/> <span className="hidden md:inline">Hábitos</span></button>
         <button onClick={() => setAdminTab('MISSIONS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'MISSIONS' ? 'bg-amber-500 text-white shadow-md' : 'bg-white md:bg-transparent text-amber-600/70 border md:border-transparent border-slate-200'}`}><MapIcon className="w-4 h-4"/> <span className="hidden md:inline">Misiones</span></button>
         <button onClick={() => setAdminTab('RULES')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'RULES' ? 'bg-amber-500 text-white shadow-md' : 'bg-white md:bg-transparent text-amber-600/70 border md:border-transparent border-slate-200'}`}><Gamepad2 className="w-4 h-4"/> <span className="hidden md:inline">Balance & Módulos</span></button>
      </div>
      
      <div className="flex md:flex-col gap-2 md:gap-1 shrink-0">
         <h4 className="hidden md:block text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2 pl-2 mt-4">Finanzas</h4>
         <button onClick={() => setAdminTab('COSTS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'COSTS' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white md:bg-transparent text-emerald-600/70 border md:border-transparent border-slate-200'}`}><AlertOctagon className="w-4 h-4"/> <span className="hidden md:inline">Fijos</span></button>
         <button onClick={() => setAdminTab('DEBTS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'DEBTS' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white md:bg-transparent text-emerald-600/70 border md:border-transparent border-slate-200'}`}><Banknote className="w-4 h-4"/> <span className="hidden md:inline">Deudas</span></button>
         <button onClick={() => setAdminTab('TXS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'TXS' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white md:bg-transparent text-emerald-600/70 border md:border-transparent border-slate-200'}`}><FileText className="w-4 h-4"/> <span className="hidden md:inline">Historial</span></button>
      </div>

      <div className="flex md:flex-col gap-2 md:gap-1 shrink-0">
         <h4 className="hidden md:block text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-2 pl-2 mt-4">Tácticas</h4>
         <button onClick={() => setAdminTab('CATS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'CATS' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white md:bg-transparent text-indigo-600/70 border md:border-transparent border-slate-200'}`}><Tag className="w-4 h-4"/> <span className="hidden md:inline">Categorías</span></button>
         <button onClick={() => setAdminTab('BLOCKS')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'BLOCKS' ? 'bg-indigo-500 text-white shadow-md' : 'bg-white md:bg-transparent text-indigo-600/70 border md:border-transparent border-slate-200'}`}><ListTodo className="w-4 h-4"/> <span className="hidden md:inline">Listas</span></button>
      </div>

      <div className="flex md:flex-col gap-2 md:gap-1 shrink-0">
         <h4 className="hidden md:block text-[10px] font-black text-red-500 uppercase tracking-widest mb-2 pl-2 mt-4">Sistema</h4>
         <button onClick={() => setAdminTab('DATA')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'DATA' ? 'bg-slate-600 text-white shadow-md' : 'bg-white md:bg-transparent text-slate-600/70 border md:border-transparent border-slate-200'}`}><Cpu className="w-4 h-4"/> <span className="hidden md:inline">Data</span></button>
         <button onClick={() => setAdminTab('DANGER')} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all flex items-center gap-2 ${adminTab === 'DANGER' ? 'bg-red-500 text-white shadow-md' : 'bg-white md:bg-transparent text-red-600/70 border md:border-transparent border-slate-200'}`}><Bomb className="w-4 h-4"/> <span className="hidden md:inline">Peligro</span></button>
      </div>
    </div>
  );
};
