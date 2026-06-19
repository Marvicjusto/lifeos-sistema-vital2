
import React, { useState } from 'react';
import { Database, Search as SearchIcon } from 'lucide-react';
import { LifeGameHook } from '../hooks/useLifeGame';
import { AnalyticsDashboard } from './AnalyticsDashboard';

// Modulos
import { SettingsSidebar } from './settings/SettingsSidebar';
import { GameRulesPanel } from './settings/GameRulesPanel';
import { DataManagementPanel } from './settings/DataManagementPanel';
import { DangerZonePanel } from './settings/DangerZonePanel';
import { FixedCostsPanel } from './settings/FixedCostsPanel';
import { CategoriesPanel } from './settings/CategoriesPanel';
import { DebtsPanel } from './settings/DebtsPanel';
import { MissionsPanel } from './settings/MissionsPanel';
import { HabitsPanel } from './settings/HabitsPanel';
import { TransactionsPanel } from './settings/TransactionsPanel';
import { TaskBlocksPanel } from './settings/TaskBlocksPanel';

interface SettingsViewProps {
  game: LifeGameHook;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ game }) => {
  // Destructure
  const {
     state: appState,
     state: { fixedCosts, history, debts, taskBlocks, taskCategories, completedTasks, debugHour, debugDate },
     levels, habits, antiHabits,
     updateFixedCosts, onImportState,
     updateLevel, deleteLevel,
     updateConquestLevel, // New destructure
     deleteHabit, removeDebt,
     onHardReset, clearTransactions, deleteTransaction,
     deleteTacticBlock, 
     updateGameRules,
     addCategory, deleteCategory, updateCategory,
     updateDebt,
     debugSetCombo, setDebugHour, setDebugDate
  } = game;

  // Navigation State
  const [adminTab, setAdminTab] = useState<'MISSIONS' | 'DEBTS' | 'HABITS' | 'COSTS' | 'TXS' | 'BLOCKS' | 'CATS' | 'RULES' | 'DATA' | 'DANGER' | 'ARCHIVE'>('ARCHIVE');
  
  // Search
  const [adminSearch, setAdminSearch] = useState('');

  const handleRepairHistory = () => {
     if(confirm("¿Optimizar base de datos de historia? Se eliminarán registros duplicados o vacíos (0) si existen mejores registros para el mismo día.")) {
        const uniqueDays = new Map<string, any>();
        history.forEach(entry => {
           const dayKey = new Date(entry.date).toDateString();
           const existing = uniqueDays.get(dayKey);
           if (!existing || entry.identityScore > existing.identityScore) {
              uniqueDays.set(dayKey, entry);
           }
        });
        const cleanHistory = Array.from(uniqueDays.values()).sort((a: any, b: any) => a.date - b.date);
        onImportState({ ...appState, history: cleanHistory });
        alert("HISTORIAL REPARADO: Se han eliminado redundancias y errores de registro.");
     }
  };

  const filterList = (list: any[], key: string) => {
     if(!adminSearch) return list;
     return list.filter(item => item[key] && item[key].toString().toLowerCase().includes(adminSearch.toLowerCase()));
  };

  // RENDER CONTENT
  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="glass-panel p-6 rounded-xl min-h-[600px]">
         <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col h-[85vh] min-h-[700px] relative">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center shrink-0">
               <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-500" /> Consola de Administración
               </h3>
               {['MISSIONS', 'DEBTS', 'HABITS', 'COSTS', 'TXS', 'BLOCKS', 'CATS'].includes(adminTab) && (
                  <div className="relative w-64 hidden md:block">
                     <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                     <input 
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all text-slate-800"
                        placeholder="Buscar en la base de datos..."
                        value={adminSearch}
                        onChange={e => setAdminSearch(e.target.value)}
                     />
                  </div>
               )}
            </div>

            {/* MAIN CONTENT AREA - Mobile Optimized Layout */}
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
               {/* SIDEBAR NAVIGATION */}
               <SettingsSidebar 
                  adminTab={adminTab} 
                  setAdminTab={setAdminTab} 
                  adminSearch={adminSearch} 
                  setAdminSearch={setAdminSearch} 
               />

               {/* MAIN CONTENT AREA */}
               <div className="flex-1 bg-slate-100/50 p-4 md:p-6 overflow-y-auto custom-scrollbar">
                  
                  {adminTab === 'ARCHIVE' && (
                     <AnalyticsDashboard
                        history={history}
                        habits={habits}
                        completedTasks={completedTasks}
                        taskBlocks={taskBlocks}
                        transactions={appState.transactions}
                        onEditHistoryEntry={game.editHistoryEntry}
                        onAddManualEntry={game.addManualHistoryEntry}
                     />
                  )}
                  
                  {adminTab === 'RULES' && ( 
                     <GameRulesPanel 
                        gameRules={appState.gameRules} 
                        updateGameRules={updateGameRules} 
                     />
                  )}
                  
                  {adminTab === 'DATA' && (
                     <DataManagementPanel 
                        appState={appState} 
                        onImportState={onImportState} 
                     />
                  )}

                  {adminTab === 'DANGER' && (
                     <DangerZonePanel 
                        debugHour={debugHour}
                        setDebugHour={setDebugHour}
                        debugDate={debugDate}
                        setDebugDate={setDebugDate}
                        debugSetCombo={debugSetCombo}
                        onHardReset={onHardReset}
                        clearTransactions={clearTransactions}
                        handleRepairHistory={handleRepairHistory}
                     />
                  )}

                  {adminTab === 'DEBTS' && ( 
                     <DebtsPanel 
                        debts={debts} 
                        updateDebt={updateDebt} 
                        removeDebt={removeDebt} 
                        filterList={filterList}
                     /> 
                  )}
                  
                  {adminTab === 'MISSIONS' && ( 
                     <MissionsPanel 
                        levels={levels} 
                        updateLevel={updateConquestLevel} 
                        deleteLevel={deleteLevel} 
                        filterList={filterList} 
                     />
                  )}

                  {adminTab === 'HABITS' && ( 
                     <HabitsPanel 
                        habits={habits} 
                        deleteHabit={deleteHabit} 
                        filterList={filterList} 
                     /> 
                  )}

                  {adminTab === 'COSTS' && ( 
                     <FixedCostsPanel 
                        fixedCosts={fixedCosts} 
                        updateFixedCosts={updateFixedCosts} 
                        filterList={filterList} 
                     />
                  )}

                  {adminTab === 'TXS' && ( 
                     <TransactionsPanel 
                        transactions={appState.transactions} 
                        deleteTransaction={deleteTransaction} 
                        filterList={filterList} 
                     />
                  )}

                  {adminTab === 'BLOCKS' && ( 
                     <TaskBlocksPanel 
                        taskBlocks={taskBlocks} 
                        deleteTacticBlock={deleteTacticBlock} 
                        filterList={filterList} 
                     /> 
                  )}

                  {adminTab === 'CATS' && ( 
                     <CategoriesPanel 
                        taskCategories={taskCategories} 
                        addCategory={addCategory} 
                        updateCategory={(cat) => updateCategory(cat.id, cat)} 
                        deleteCategory={deleteCategory} 
                        filterList={filterList} 
                     />
                  )}
                  
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};