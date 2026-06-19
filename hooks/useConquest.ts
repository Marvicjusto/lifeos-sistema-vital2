/**
 * useConquest — Misiones, Niveles y Objetivos (Conquest System)
 * Consumer: useLifeGame.ts
 */

import { ConquestLevel, GameRules, DayLogEntry } from '../types';
import { SoundService } from '../services/soundService';
import { ConfettiService } from '../services/confettiService';

interface ConquestContext {
  setState: (updater: (prev: any) => any) => void;
  setLevels: (updater: (prev: ConquestLevel[]) => ConquestLevel[]) => void;
  levels: ConquestLevel[];
  walletBalance: number;
  gameRules: GameRules;
  updateIdentity: (change: number) => void;
  createLog: (text: string, category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM', type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL', points?: number) => DayLogEntry;
  logTransaction: (amount: number, type: 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'DEBT_PAYMENT', description: string, category?: string, priority?: 'HIGH' | 'MEDIUM' | 'LOW') => void;
}

export const createConquestActions = (ctx: ConquestContext) => {
  const { setState, setLevels, levels, walletBalance, gameRules, updateIdentity, createLog, logTransaction } = ctx;

  const addLevel = (title: string, start: number, deadline: number, target: number) => {
    const newL: ConquestLevel = {
      id: Date.now().toString(), title, startDate: start, deadline, targetAmount: target, currentAmount: 0,
      type: 'CUSTOM', isLocked: false, isCompleted: false, milestones: []
    };
    setLevels(p => [...p, newL]);
    updateIdentity(1);
  };

  const updateLevel = (id: string, updates: Partial<ConquestLevel>) => 
    setLevels(p => p.map(l => l.id === id ? { ...l, ...updates } : l));

  const updateConquestLevel = (updatedLevel: ConquestLevel) => 
    setLevels(p => p.map(l => l.id === updatedLevel.id ? updatedLevel : l));

  const deleteLevel = (id: string) => 
    setLevels(p => p.filter(l => l.id !== id));

  const investInMission = (levelId: string, amount: number) => {
    if (amount > walletBalance) { SoundService.play('ERROR'); return; }
    const level = levels.find(l => l.id === levelId);
    if (!level) return;

    logTransaction(amount, 'EXPENSE', `Inversión: ${level.title}`, 'Misión');
    setState(prev => ({ ...prev, walletBalance: prev.walletBalance - amount }));

    setLevels(prev => prev.map(l => {
      if (l.id === levelId) {
        const newAmount = l.currentAmount + amount;
        const isComplete = l.targetAmount > 0 && newAmount >= l.targetAmount;
        if (isComplete && !l.isCompleted) {
          SoundService.play('VICTORY');
          ConfettiService.blast();
          return { ...l, currentAmount: newAmount, isCompleted: true };
        } else {
          SoundService.play('CASH');
        }
        return { ...l, currentAmount: newAmount };
      }
      return l;
    }));
  };

  const completeMission = (id: string) => {
    const points = gameRules.pointsPerMission || 50;
    updateIdentity(points);
    setLevels(prev => prev.map(l => l.id === id ? { ...l, isCompleted: true } : l));
    setState(p => ({
      ...p,
      dayLog: [...p.dayLog, createLog(`Misión Completada`, 'SYSTEM', 'POSITIVE', points)]
    }));
    ConfettiService.popPoints(window.innerWidth / 2, window.innerHeight / 2, points);
  };

  return {
    addLevel,
    updateLevel,
    updateConquestLevel,
    deleteLevel,
    investInMission,
    completeMission,
  };
};
