import { Rank, PlayerClass, StatType } from './types';

export const RANK_REWARDS: Record<Rank, { xp: number; gold: number }> = {
  'E': { xp: 10, gold: 20 },
  'D': { xp: 20, gold: 50 },
  'C': { xp: 50, gold: 100 },
  'B': { xp: 100, gold: 250 },
  'A': { xp: 250, gold: 500 },
  'S': { xp: 500, gold: 1000 },
};

export const INITIAL_STATS: Record<StatType, number> = {
  Creativity: 10,
  Courage: 10,
  Wealth: 10,
  Connection: 10,
  Health: 10,
  Personality: 10,
  Discipline: 10,
};

export const LEVEL_CALC_CONSTANT = 100;
export const LEVEL_EXPONENT = 1.8;

export const RANK_COLORS: Record<Rank, string> = {
  'E': 'text-gray-400 border-gray-400 shadow-gray-900',
  'D': 'text-green-400 border-green-400 shadow-green-900',
  'C': 'text-blue-400 border-blue-400 shadow-blue-900',
  'B': 'text-purple-400 border-purple-400 shadow-purple-900',
  'A': 'text-orange-400 border-orange-400 shadow-orange-900',
  'S': 'text-red-500 border-red-500 shadow-red-900',
};

interface ClassDef {
  title: string;
  description: string;
  bonus: Partial<Record<StatType, number>>;
  icon: string;
}

export const CLASS_DEFINITIONS: Record<Exclude<PlayerClass, 'NONE'>, ClassDef> = {
  'NECROMANCER': {
    title: 'NECROMANCER',
    description: 'A sovereign of shadows. Focuses on automation and delegation (Connection/Wealth).',
    bonus: { Connection: 5, Wealth: 3, Discipline: 2 },
    icon: '💀'
  },
  'ASSASSIN': {
    title: 'ASSASSIN',
    description: 'High output, efficiency, and relentless execution (Discipline/Courage).',
    bonus: { Discipline: 5, Courage: 3, Health: 2 },
    icon: '🗡️'
  },
  'MAGE': {
    title: 'SPELLCASTER',
    description: 'Intellectual powerhouse mastering complex systems (Creativity/Personality).',
    bonus: { Creativity: 5, Personality: 3, Wealth: 2 },
    icon: '⚡'
  },
  'TANK': {
    title: 'VANGUARD',
    description: 'Front-line warrior focused on physical prowess and endurance (Health/Courage).',
    bonus: { Health: 5, Courage: 3, Discipline: 2 },
    icon: '🛡️'
  },
  'HEALER': {
    title: 'RULER',
    description: 'Leadership and influence. Strong social capabilities (Personality/Connection).',
    bonus: { Personality: 5, Connection: 3, Creativity: 2 },
    icon: '👑'
  }
};

export const BADGE_THRESHOLDS = [
  { level: 2, id: 'badge_1', image: '/solo/1.jpg', title: 'Novice Hunter' },
  { level: 5, id: 'badge_2', id_name: 'iron_will', image: '/solo/2.jpg', title: 'Iron Will' },
  { level: 7, id: 'badge_3', id_name: 'awakened_soul', image: '/solo/3.jpg', title: 'Awakened Soul' },
  { level: 10, id: 'badge_4', id_name: 'elite_commando', image: '/solo/4.jpg', title: 'Elite Commando' },
  { level: 12, id: 'badge_5', id_name: 'shadow_walker', image: '/solo/5.jpg', title: 'Shadow Walker' },
  { level: 15, id: 'badge_6', id_name: 'c_rank_captain', image: '/solo/6.jpg', title: 'C-Rank Captain' },
  { level: 17, id: 'badge_7', id_name: 'national_hero', image: '/solo/7.jpg', title: 'National Hero' },
  { level: 20, id: 'badge_8', id_name: 'monarch_of_shadows', image: '/solo/8.jpg', title: 'Monarch of Shadows' },
];