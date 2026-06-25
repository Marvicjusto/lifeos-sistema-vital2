/**
 * CONSTANTES Y DATOS INICIALES — LifeOS
 * Extraído de useLifeGame.ts para mantenerlo legible.
 */

import { WidgetConfig, NoteItem, SimpleTaskBlock, TaskCategoryDef, GameRules } from '../types';

export const SAVE_KEY = 'LIFEOS_DATA_V1';

export const DEFAULT_LAYOUT: WidgetConfig[] = [
  { id: 'w1', type: 'IDENTITY', colSpan: 8, isVisible: true, order: 0 },
  { id: 'w2', type: 'GAUGE', colSpan: 4, isVisible: true, order: 1 },
  { id: 'w3', type: 'MAP', colSpan: 12, isVisible: true, order: 2 },
  { id: 'w4', type: 'HQ', colSpan: 6, isVisible: true, order: 3 },
  { id: 'w5', type: 'ENGINE', colSpan: 6, isVisible: true, order: 4 },
  { id: 'w6', type: 'ROUTINE', colSpan: 4, isVisible: false, order: 5 },
  { id: 'w7', type: 'TASKS_PREVIEW', colSpan: 4, isVisible: false, order: 6 },
  { id: 'w8', type: 'FINANCE_SUMMARY', colSpan: 4, isVisible: false, order: 7 },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'n1',
    title: 'Plan de Acción - Etapa 1',
    content: `META: RD$100,000 / Mes\n\n🎯 OBJETIVOS FINANCIEROS\n• RD$25,000 por semana (Obligatorio)\n• RD$3,666 por día (Obligatorio)\n\n📅 CALENDARIO DE INGRESOS\n[ ] 18/12 - Semana 1: RD$0\n[ ] 25/12 - Semana 2: RD$0\n[ ] 01/01 - Semana 3: RD$0\n[ ] 08/01 - Semana 4: RD$0`,
    color: 'bg-[#fffdf5]',
    lastEdited: Date.now()
  }
];

export const INITIAL_BLOCKS: SimpleTaskBlock[] = [
  {
    id: 'b1', title: '📈 Marketvise', section: 'TODAY', category: 'EMPRESA',
    iconKey: 'TrendingUp', color: 'indigo',
    tasks: [{ id: 'mv1', text: 'Revisar métricas iniciales', isCompleted: false }],
    stages: []
  },
  {
    id: 'b2', title: '🌐 Dominios', section: 'TODAY', category: 'EMPRESA',
    iconKey: 'Globe', color: 'blue',
    tasks: [{ id: 'dom1', text: 'Configurar registros DNS', isCompleted: false }],
    stages: []
  },
  {
    id: 'b3', title: '🎣 Clienta de Anguilas', section: 'TODAY', category: 'EMPRESA',
    iconKey: 'User', color: 'emerald',
    tasks: [{ id: 'ang1', text: 'Enviar propuesta de diseño', isCompleted: false }],
    stages: []
  },
  {
    id: 'b4', title: '⚠️ Páginas con problema de dominio', section: 'TODAY', category: 'EMPRESA',
    iconKey: 'ShieldAlert', color: 'red',
    tasks: [{ id: 'prob1', text: 'Identificar sitios caídos', isCompleted: false }],
    stages: []
  }
];

export const INITIAL_CATEGORIES: TaskCategoryDef[] = [
  { id: 'cat1', label: 'EMPRESA', color: 'indigo', iconKey: 'Briefcase' },
  { id: 'cat2', label: 'CREATIVO', color: 'amber', iconKey: 'Zap' },
  { id: 'cat3', label: 'SALUD', color: 'emerald', iconKey: 'Heart' },
  { id: 'cat4', label: 'CASA', color: 'orange', iconKey: 'Home' },
  { id: 'cat5', label: 'PAGINAS WEBS', color: 'blue', iconKey: 'Globe' },
];

export const DEFAULT_GAME_RULES: GameRules = {
  pointsPerTactic: 0.5,
  pointsPerHabit: 5,
  pointsPerMission: 50,
  pointsPerAddTactic: 1,
  pointsPerAddNote: 1,
  maxDailyTacticPoints: 30,
  penaltyMissedDay: 25,
  penaltyAntiHabit: 10,
  showClients: true,
  showCognitiveLoad: true
};

export const INITIAL_FINANCE_CATEGORIES = [
  { id: 'c1', label: 'Agencia',   iconKey: 'Briefcase', color: 'indigo', type: 'INCOME' as const },
  { id: 'c2', label: 'Préstamo',  iconKey: 'Banknote',  color: 'emerald', type: 'INCOME' as const },
  { id: 'c3', label: 'Regalo',    iconKey: 'Gift',      color: 'pink',   type: 'INCOME' as const },
  { id: 'c4', label: 'Comida',    iconKey: 'Coffee',    color: 'orange', type: 'EXPENSE' as const },
  { id: 'c5', label: 'Transporte',iconKey: 'Car',       color: 'blue',   type: 'EXPENSE' as const },
  { id: 'c6', label: 'Lujos',     iconKey: 'Gem',       color: 'purple', type: 'EXPENSE' as const },
  { id: 'c7', label: 'Casa',      iconKey: 'Home',      color: 'cyan',   type: 'EXPENSE' as const },
];
