
export type ViewType = 'DASHBOARD' | 'TACTICS' | 'FINANCE' | 'SETTINGS';
export type DayStatus = 'SLEEPING' | 'ACTIVE' | 'PENDING_CLOSE';
export type SourceType = string;

export type RoutinePhase = 
  | 'IDLE' 
  | 'MOBILE_PREP'
  | 'MOBILE_SPRINT'
  | 'MOBILE_DISCONNECT'
  | 'PC_FOCUS'
  | 'COMPLETED';

export interface RoutineStep {
  id: string;
  label: string;
  isCompleted: boolean;
  durationMins?: number; // Para el temporizador de cada paso
}

export interface DopamineRoutineState {
  phase: RoutinePhase;
  customSteps: RoutineStep[];
  sprintStartTime?: number;
  focusStartTime?: number;
  focusSegment: number; // 0=focus1, 1=rest1, 2=focus2, 3=rest2, 4=focus3
  blocksCompleted: number;
  streak: number;
  isPaused?: boolean;
  timeRemainingMs?: number; // para reanudar pausas
}

export enum Category {
  RESPONSIBILITY = 'RESPONSIBILITY',
  HYGIENE = 'HYGIENE',
  FINANCE = 'FINANCE',
  SYSTEM = 'SYSTEM'
}

export type DebtType = 'CARD' | 'LOAN';

export interface RecurrenceConfig {
  type: 'DAILY' | 'SPECIFIC';
  days: number[];
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  milestoneId?: string; // For linking back
}

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  emoji: string;
  targetDate: number;
  completed: boolean;
  type: 'ACHIEVEMENT' | 'PREREQUISITE';
  subTasks?: SubTask[];
  prerequisiteId?: string;
  daysFromNow?: number; // Used in generator
}

export interface ConquestLevel {
  id: string;
  title: string;
  description?: string;
  type: 'CUSTOM' | 'DEBT' | 'HABIT';
  linkedDebtIds?: string[];
  linkedHabitId?: string;
  currentAmount: number;
  targetAmount: number;
  startDate: number;
  deadline: number;
  isLocked: boolean;
  isCompleted: boolean;
  imageIcon?: string;
  milestones: Milestone[];
  prerequisiteId?: string;
  reqLoginStreak?: number;
  reqIdentityScore?: number;
  reqFinanceDays?: number;
  reqTotalMissions?: number;
  reqHabitId?: string;
  reqHabitStreak?: number;
  reqSavingsBalance?: number;
  reqZeroDebt?: boolean;
  requiredDebtIds?: string[];
}

export interface ClientSlot {
  id: string;
  isOccupied: boolean;
  clientName?: string;
  value?: number;
}

export interface DailyStats {
  tacticsAddedPoints: number;
  tacticsCompletedPoints: number;
}

export interface SavingsBucket {
  id: string;
  label: string;
  amount: number;
  icon: string;
  color: string;
  targetAmount?: number;
}

export interface FixedCost {
  id: string;
  label: string;
  amount: number;
  isPaid: boolean;
  dueDay: number;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  lastPaidMonth?: number; // Mes del último pago reportado (0-11)
  customSchedule?: number[]; // Días de pago (ej: [15, 30])
  paidSchedule?: boolean[]; // Estado de cada pago del calendario
  lastPaidScheduleMonths?: number[]; // Mes de cada pago del calendario
}

export interface Debt {
  id: string;
  name: string;
  type: DebtType;
  currentBalance: number;
  initialBalance?: number;
  creditLimit?: number;
  interestRate: number;
  paymentDay: number;
  cutOffDay?: number;
  minimumPayment?: number;
  fixedInstallment?: number;
  overdueAmount?: number;
  isPaid: boolean;
  lastInterestApplied?: number; // Timestamp of last capitalization
  compoundsInterest?: boolean; // NEW: Determines if interest is added to principal
}

export interface Receivable {
  id: string;
  debtorName: string;
  amount: number;
}

export interface Transaction {
  id: string;
  date: number;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'DEBT_PAYMENT' | 'TRANSFER';
  description: string;
  category?: string;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface FinanceCategory {
  id: string;
  label: string;
  iconKey: string;
  color: string;
  type: 'INCOME' | 'EXPENSE';
}

export type TaskCategory = string;

export interface SimpleTaskItem {
  id: string;
  text: string;
  isCompleted: boolean;
  categoryName?: string;
  categoryEmoji?: string;
  categoryColor?: string;
  recurrence?: RecurrenceConfig;
  completedAt?: number;
  source?: string;
  prerequisiteTaskId?: string;
  priorityLevel?: number; // 1, 2, 3 for URGENT, 1, 2 for IMPORTANT
  priorityType?: 'URGENT' | 'IMPORTANT';
  blockId?: string;
}

export interface TacticStage {
  id: string;
  name: string;
  allocatedHours: number;
  tasks: SimpleTaskItem[];
  activeTimerStart?: number; // ms timestamp when timer started
  totalTimeSpent: number;    // total seconds accumulated
  order: number;
  color?: string;
  emoji?: string;
  dueDate?: number;
}

export interface VigorWindow {
  id: string;
  label: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
}

export interface ScheduledTask {
  id: string;
  taskId: string;
  text: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  isCompleted?: boolean;
  color?: string;
  emoji?: string;
  blockId?: string;       // ADDED: for better sync with source block
  sourceBlockTitle?: string;
  stageId?: string;
  estimatedMinutes?: number;
  recurrence?: RecurrenceConfig; // daily planner recurrence
  activeTimerStart?: number;     // ms timestamp when session timer started
  totalTimeSpent?: number;       // accumulated seconds in this scheduled session
}

export interface SimpleTaskBlock {
  id: string;
  title: string;
  section: 'TODAY' | 'POSTPONED' | 'TOMORROW';
  category: TaskCategory;
  iconKey?: string;
  color?: string;
  tasks: SimpleTaskItem[]; // Legacy / ungrouped tasks
  dueDate?: number;       // ms timestamp for delivery deadline
  stages?: TacticStage[]; // Work phases (formerly Groups) with hour budgets and timers
  priorityLevel?: number; // Overall ranking (1, 2, 3...)
  priorityType?: 'URGENT' | 'IMPORTANT' | 'NORMAL';
  hibernated?: boolean;  // Hidden from main view until reactivated
}

export interface TaskCategoryDef {
  id: string;
  label: string;
  iconKey: string;
  color: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: string;
  lastEdited: number;
}

export interface TaskPreset {
  id: string;
  title: string;
  category: string;
  iconKey: string;
  color: string;
  tasks: string[]; // just the text of each task
}

export interface DailyHabit {
  id: string;
  label: string;
  icon: string;
  completed: boolean;
  streak: number;
  mastered: boolean;
  checklist: { label: string; completed: boolean; }[];
}

export interface AntiHabit {
  id: string;
  label: string;
  penalty: number;
  count: number;
  lastCommitted?: number;
}

export interface DayLogEntry {
  time: number;
  text: string;
  category: 'HABIT' | 'TACTIC' | 'FINANCE' | 'SYSTEM';
  type: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  points?: number;
}

export interface HistoryEntry {
  date: number;
  identityScore: number;
  habitsCompleted: number;
  status: 'GOOD' | 'BAD';
  dailyLog: DayLogEntry[];
  financials: { income: number; expense: number };
  habitsSnapshot: any[];
  tacticsSnapshot: any;
}

export interface MissedDaySnapshot {
  date: number;
  dayNumber: number;
  habits: DailyHabit[];
  identityScore: number;
  dayLog: DayLogEntry[];
  taskBlocks: SimpleTaskBlock[];
}

export interface WidgetConfig {
  id: string;
  type: string;
  colSpan: number;
  isVisible: boolean;
  order: number;
}

export interface GameRules {
  pointsPerTactic: number;
  pointsPerHabit: number;
  pointsPerMission: number;
  pointsPerAddTactic: number;
  pointsPerAddNote: number;
  maxDailyTacticPoints: number;
  penaltyMissedDay: number;
  penaltyAntiHabit: number;
  pointsPerFinanceLog?: number;
  showClients?: boolean;
  showCognitiveLoad?: boolean;
}

export interface Lock {
  label: string;
  current: number;
  target: number;
  isMet: boolean;
}

export interface GameState {
  dayStatus: DayStatus;
  identityScore: number;
  backlogScore: number;
  clientSlots: ClientSlot[];
  loginStreak: number;
  eliteStreak: number;
  lastLoginDate: string; 
  habitLives: number;
  shields: number;
  financeDaysLogged: number;
  lastFinanceDate: string;
  dailyStats: DailyStats;
  walletBalance: number; 
  savingsBalance: number; 
  savingsBuckets: SavingsBucket[]; 
  fixedCosts: FixedCost[];
  debts: Debt[];
  receivables: Receivable[]; 
  transactions: Transaction[]; 
  financeCategories: FinanceCategory[]; 
  taskBlocks: SimpleTaskBlock[];
  taskCategories: TaskCategoryDef[];
  taskPresets: TaskPreset[];
  completedTasks: SimpleTaskItem[]; 
  tacticalNotes: NoteItem[]; 
  lastLogin: number;
  currentDay: number; 
  history: HistoryEntry[];
  dayLog: DayLogEntry[]; 
  dashboardLayout: WidgetConfig[];
  gameRules: GameRules;
  // COMBO MECHANIC STATE
  comboStreak: number;
  lastTaskTime: number;
  dailyComboUsed: boolean;
  // TIME BLOCKING
  timeAgenda: ScheduledTask[];
  vigorWindows: VigorWindow[];
  // DEBUG STATE
  debugHour?: number; // Optional override for time
  debugDate?: number; // Optional override for date
  // MISSED DAY RECOVERY
  missedDaySnapshot?: MissedDaySnapshot;
  // DOPAMINE ROUTINE
  routine?: DopamineRoutineState;
  morningRoutineCompleted?: boolean;
}
