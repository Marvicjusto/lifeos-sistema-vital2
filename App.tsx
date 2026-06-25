
import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Zap, Wallet, Settings, LogOut, Plus, Lock, Loader2, Briefcase } from 'lucide-react';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase';
import { useCRMSync } from './hooks/useCRMSync';
import { SmartFinanceModal } from './components/SmartFinanceModal';
import { FinanceView } from './components/FinanceView';
import { SettingsView } from './components/SettingsView';
import { DaySummaryModal } from './components/DaySummaryModal';
import { TaskTactics } from './components/TaskTactics';
import { DopamineRoutineView } from './components/tactics/DopamineRoutineView';
import { ComboHUD } from './components/ComboHUD';
import { RestLockout } from './components/RestLockout';
import { BootScreen } from './components/BootScreen';
import { UnifiedFloatingNav } from './components/UnifiedFloatingNav';
import { TacticalBottomBar } from './components/EliteBottomBar';
import { LateralStatus } from './components/LateralStatus';

import { DashboardGrid } from './components/DashboardGrid';
import { ViewType } from './types';
import { SoundService } from './services/soundService';
import { useLifeGame } from './hooks/useLifeGame';
import { useIsMobile } from './hooks/useIsMobile';
import { MobileView } from './components/mobile/MobileView';
export const App: React.FC = () => {
  // --- AUTH ---
  const [authUser, setAuthUser] = useState<any>(undefined); // undefined = loading
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, u => setAuthUser(u ?? null));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
    } catch {
      setLoginError('Credenciales incorrectas');
    } finally {
      setLoginLoading(false);
    }
  };

  // --- USE GAME BRAIN ---
  const game = useLifeGame();
  const { state, habits } = game;
  const isMobile = useIsMobile(1024);
  const { syncMsg: crmSyncMsg } = useCRMSync(game.setState);

  // -- UI LOCAL STATE (ROUTING) --
  const [currentView, setCurrentView] = useState<ViewType>(
    () => (localStorage.getItem('lt_view') as ViewType) || 'DASHBOARD'
  );
  const [isFinanceOpen, setFinanceOpen] = useState(false);
  const [isDaySummaryOpen, setIsDaySummaryOpen] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  useEffect(() => {
    const handler = (e: Event) => setIsBlockModalOpen((e as CustomEvent).detail);
    window.addEventListener('blockEditModalChange', handler);
    return () => window.removeEventListener('blockEditModalChange', handler);
  }, []);
  const [activeSection, setActiveSection] = useState<'TODAY' | 'POSTPONED' | 'COMPLETED' | 'NOTES' | 'ROUTINE' | 'PLANNING' | 'TOMORROW'>(
    () => (localStorage.getItem('lt_section') as any) || 'TODAY'
  );

  const handleSectionChange = (section: string) => {
    setActiveSection(section as any);
    localStorage.setItem('lt_section', section);
    SoundService.play('CLICK');
  };

  // -- TIME SYSTEM (REAL OR SIMULATED) --
  const currentHour = state.debugHour !== undefined ? state.debugHour : new Date().getHours();

  // --- UI HANDLERS ---
  const handleViewChange = (view: ViewType) => {
    SoundService.play('CLICK');
    setCurrentView(view);
    localStorage.setItem('lt_view', view);
  };

  // --- RENDER: AUTH GATE ---
  if (authUser === undefined) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;
  }

  if (authUser === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">☀️</div>
            <h1 className="text-xl font-black text-slate-900">LifeOS</h1>
            <p className="text-sm text-slate-500 mt-1">Acceso personal</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)}
              placeholder="Email" required autoComplete="email"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 transition-all" />
            <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)}
              placeholder="Contraseña" required autoComplete="current-password"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 transition-all" />
            {loginError && <p className="text-red-500 text-xs font-bold text-center">{loginError}</p>}
            <button type="submit" disabled={loginLoading}
              className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50">
              {loginLoading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              {loginLoading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- RENDER ---
  if (state.dayStatus === 'SLEEPING') {
    return <BootScreen onStart={game.handleStartDay} isBooting={game.isBooting} />;
  }

  const isPendingClose = state.dayStatus === 'PENDING_CLOSE';

  // --- MOBILE VIEW SURPRISE --- 
  if (isMobile) {
    return (
      <>
        {isPendingClose && (
          <div className="fixed top-0 left-0 right-0 z-[500] bg-amber-500 text-black text-[9px] font-black uppercase text-center py-1">
             Día pendiente de cierre
          </div>
        )}
        <MobileView 
          game={game} 
          currentView={currentView} 
          onViewChange={handleViewChange} 
        />
        {/* MODALS STILL ACCESSIBLE VIA PROPS/GLOBAL STATE */}
        <DaySummaryModal 
           isOpen={isDaySummaryOpen} 
           onCancel={() => setIsDaySummaryOpen(false)} 
           onConfirm={game.confirmEndDay}
           onCloseBusinessDay={game.closeBusinessDay}
           habitsCompleted={habits.filter(h => h.completed).length}
           totalHabits={habits.length}
           identityGain={game.calculateIdentityGain()} 
           dailyIncome={game.dailyFinancials.income} 
           dailyExpense={game.dailyFinancials.expense}
        />
        <SmartFinanceModal
           fixedCosts={0}
           isOpen={isFinanceOpen}
           onClose={() => setFinanceOpen(false)}
           onSubmit={game.handleFinanceInput}
           categories={state.financeCategories}
           onAddCategory={game.addFinanceCategory}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen font-sans selection:bg-sys-accent selection:text-white transition-colors duration-1000 bg-white text-slate-800">

      {/* PENDING CLOSE: amber border ring + banner */}
      {isPendingClose && (
        <>
          <div className="fixed inset-0 z-[150] pointer-events-none border-4 border-amber-400/70 rounded-none" />
          <div className="fixed top-0 left-0 right-0 z-[151] flex items-center justify-center gap-2 bg-amber-500 text-black text-[11px] font-black uppercase tracking-widest py-1.5 px-4">
            <span>⚠</span>
            <span>Día {state.currentDay} pendiente de cerrar — ciérralo cuando termines</span>
            <span>⚠</span>
          </div>
        </>
      )}
      
      {/* --- GLOBAL HUD OVERLAYS --- */}
      <RestLockout hour={currentHour} />
      
      <ComboHUD 
        streak={state.comboStreak} 
        lastTaskTime={state.lastTaskTime} 
        isDailyComboUsed={state.dailyComboUsed} 
        currentHour={currentHour} 
      />
      
      {/* CRM SYNC FEEDBACK BANNER */}
      {crmSyncMsg && (
        <div className="fixed top-0 left-0 right-0 z-[200] flex items-center justify-center gap-2 bg-violet-600 text-white text-[11px] font-black uppercase tracking-widest py-2">
          {crmSyncMsg}
        </div>
      )}

      {/* Spacer so TopStatus doesn't hide behind amber banner */}
      {isPendingClose && <div className="h-7" />}

      <div className="max-w-7xl mx-auto h-screen flex flex-col overflow-hidden animate-[fadeIn_1s_ease-out] relative">
        
        {/* GLOBAL NAVIGATION HEADER (Floating Glass) */}
        {!isMobile ? (
          <div className={`absolute top-6 right-10 z-[100] transition-opacity duration-200 ${isBlockModalOpen ? 'opacity-0 pointer-events-none' : ''}`}>
            <div className="flex gap-2 bg-white/60 backdrop-blur-md p-1.5 rounded-2xl border border-white/50 shadow-sm">
               <button 
                 onClick={() => handleViewChange('DASHBOARD')} 
                 className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all group ${currentView === 'DASHBOARD' ? 'bg-blue-500 text-white shadow-lg shadow-blue-200' : 'bg-blue-50/50 text-blue-500 hover:bg-blue-100'}`}
                 title="Dashboard"
               >
                  <LayoutDashboard className="w-5 h-5 group-hover:scale-110 transition-transform" />
               </button>
               <button 
                 onClick={() => handleViewChange('TACTICS')} 
                 className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all group ${currentView === 'TACTICS' ? 'bg-amber-500 text-white shadow-lg shadow-amber-200' : 'bg-amber-50/50 text-amber-500 hover:bg-amber-100'}`}
                 title="Tácticas"
               >
                  <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
               </button>
               <button 
                 onClick={() => handleViewChange('FINANCE')} 
                 className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all group ${currentView === 'FINANCE' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-emerald-50/50 text-emerald-500 hover:bg-emerald-100'}`}
                 title="Finanzas"
               >
                  <Wallet className="w-5 h-5 group-hover:scale-110 transition-transform" />
               </button>
               <button 
                 onClick={() => handleViewChange('SETTINGS')} 
                 className={`w-11 h-11 flex items-center justify-center rounded-2xl transition-all group ${currentView === 'SETTINGS' ? 'bg-slate-800 text-white shadow-lg' : 'bg-slate-100/50 text-slate-500 hover:bg-slate-200'}`}
                 title="Configuración"
               >
                  <Settings className="w-5 h-5 group-hover:scale-110 transition-transform" />
               </button>

               <div className="w-px h-6 bg-slate-300/50 mx-1 self-center"></div>

               <button 
                 onClick={() => setFinanceOpen(true)} 
                 className="w-11 h-11 flex items-center justify-center rounded-2xl bg-emerald-100/50 text-emerald-600 hover:bg-emerald-200 transition-all group"
                 title="Acción Rápida"
               >
                  <Plus className="w-5 h-5 group-hover:scale-125 transition-transform" />
               </button>

               <button
                 onClick={() => setIsDaySummaryOpen(true)}
                 className="w-11 h-11 flex items-center justify-center rounded-2xl bg-red-100/50 text-red-600 hover:bg-red-200 transition-all group"
                 title="Cerrar Día"
               >
                  <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
               </button>
            </div>
          </div>
        ) : (
          /* Mobile Banner for Cerrar Día */
          isPendingClose && (
            <button 
              onClick={() => setIsDaySummaryOpen(true)}
              className="fixed top-0 left-0 right-0 z-[600] bg-red-600 text-white text-[10px] font-black uppercase text-center py-2 shadow-lg animate-pulse"
            >
               ⚠ Click para cerrar día y subir reporte ⚠
            </button>
          )
        )}

        <div className="flex-1 overflow-y-auto flex flex-col no-scrollbar px-6 pt-24 pb-12">
          {currentView === 'DASHBOARD' && (
            <DashboardGrid game={game} />
          )}

          {currentView === 'TACTICS' && (
            <TaskTactics 
              game={game} 
              isCompact={false} 
              currentHour={currentHour} 
              activeSection={activeSection}
              onSectionChange={handleSectionChange}
            />
          )}

          {currentView === 'FINANCE' && (
            <FinanceView game={game} onViewChange={handleViewChange} />
          )}

          {currentView === 'SETTINGS' && (
            <SettingsView game={game} />
          )}
        </div>
      </div>

      {/* --- FLOATING COMMAND CENTER --- */}


      {/* --- VITAL SIDEBAR (Always visible) --- */}
      <LateralStatus 
        lives={state.habitLives}
        shields={state.shields}
      />

      {/* --- TACTICAL NAVIGATION (Only in Tactics View) --- */}
      {currentView === 'TACTICS' && !isBlockModalOpen && (
        <TacticalBottomBar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          todayCount={state.taskBlocks.filter(b => b.section === 'TODAY').reduce((acc, b) => acc + b.tasks.length, 0)}
          currentHour={currentHour}
        />
      )}

      {/* --- GLOBAL MODALS --- */}
      <SmartFinanceModal 
        fixedCosts={0}
        isOpen={isFinanceOpen} 
        onClose={() => setFinanceOpen(false)} 
        onSubmit={game.handleFinanceInput} 
        categories={state.financeCategories} 
        onAddCategory={game.addFinanceCategory}
      />
      
      <DaySummaryModal
        isOpen={isDaySummaryOpen}
        onCancel={() => setIsDaySummaryOpen(false)}
        onConfirm={game.confirmEndDay}
        onCloseBusinessDay={game.closeBusinessDay}
        habitsCompleted={habits.filter(h => h.completed).length}
        totalHabits={habits.length}
        identityGain={game.calculateIdentityGain()}
        dailyIncome={game.dailyFinancials.income}
        dailyExpense={game.dailyFinancials.expense}
      />

      {/* --- GLOBAL ROUTINE OVERLAYS (PORTALS) --- */}
      {state.routine?.phase && state.routine.phase !== 'IDLE' && (
        <DopamineRoutineView game={game} />
      )}

    </div>
  );
};
