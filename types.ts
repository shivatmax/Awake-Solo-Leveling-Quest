
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type StatType = 'Creativity' | 'Courage' | 'Wealth' | 'Connection' | 'Health' | 'Personality' | 'Discipline';

export type PlayerClass = 'NECROMANCER' | 'ASSASSIN' | 'MAGE' | 'TANK' | 'HEALER' | 'NONE';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type RecurrenceType = 'NONE' | 'DAILY' | 'WEEKLY';

// Simplified Config for Pre-Generation Engine
export interface RecurrenceConfig {
  frequency: RecurrenceType;
  interval: number; // e.g. Every 1 day, Every 2 weeks
  endDate: string; // ISO Date REQUIRED for pre-gen (max 20 days out)

  // Weekly Specific
  weekDays?: number[]; // 0=Sun, 1=Mon, etc.
  isWeekLong?: boolean; // If true, due date is set to the end of the current week (Sunday)
}

export interface AttributeBuff {
  stat: StatType;
  value: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  rank: Rank;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  rewards: {
    xp: number;
    gold: number;
    attributes: AttributeBuff[];
  };
  dueDate?: string;
  completedAt?: string;
  type: 'DAILY' | 'SUDDEN' | 'DUNGEON' | 'BONUS';
  source?: 'SYSTEM' | 'CALENDAR' | 'TASK';
  externalId?: string;

  // Extended Metadata
  priority: Priority;
  recurrenceConfig?: RecurrenceConfig;
  subtasks: Subtask[];
}

export interface PlayerDetails {
  age: number;
  height: string;
  weight: string;
  occupation: string;
  story: string;
  strength: string;
  weakness: string;
  mainGoal: string;
}

export interface PlayerStats {
  username?: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  gold: number;
  attributes: Record<StatType, number>;
  title: string;
  class: PlayerClass;
  details?: PlayerDetails;
  lastBonusDate?: string;
  badges?: string[];
}

export interface RewardItem {
  id: string;
  name: string;
  cost: number;
  description: string;
  type: 'REAL_WORLD' | 'SYSTEM_BUFF';
}

export interface PurchasedItem {
  id: string;
  item_name: string;
  cost: number;
  purchased_at: string;
  status: 'AVAILABLE' | 'USED';
  used_at?: string;
}

export interface AnalysisResponse {
  rank: Rank;
  statImpact: AttributeBuff[];
  reasoning: string;
}

export interface GoogleEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  htmlLink?: string;
}

export interface EmailIntel {
  id: string;
  subject: string;
  sender: string;
  snippet: string;
  isImportant: boolean;
  summary: string;
  receivedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  color: 'BLUE' | 'RED' | 'YELLOW' | 'GREEN' | 'DEFAULT';
  isPinned: boolean;
  updatedAt: string;
}
