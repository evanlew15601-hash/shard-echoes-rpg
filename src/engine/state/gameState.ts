// Core RPG game state types and initial values.
// Extracted from GameProvider so the engine can own the authoritative model.

import { initialWorldState, type WorldState } from '@/engine/world/worldState';
import {
  baseAttributes,
  type Attributes,
  type AttributeId,
} from '@/engine/rules/attributes';
import {
  initialDispositions,
  type Dispositions,
  type DispositionId,
} from '@/engine/rules/dispositions';
export type { WorldState } from '@/engine/world/worldState';
export type { Attributes, AttributeId } from '@/engine/rules/attributes';
export type { Dispositions, DispositionId } from '@/engine/rules/dispositions';

export interface Equipment {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'accessory' | 'tool';
  stats: {
    attack?: number;
    defense?: number;
    charm?: number;
    insight?: number;
    stealth?: number;
  };
  description: string;
}

export interface Skills {
  combat: number; // 0-100
  charm: number; // 0-100
  insight: number; // 0-100
  stealth: number; // 0-100
  arcana: number; // 0-100 (shard powers)
}

export type FactionId = 'emberguard' | 'scaledchoir' | 'voidwalkers';

export function isFactionId(value: string): value is FactionId {
  return value === 'emberguard' || value === 'scaledchoir' || value === 'voidwalkers';
}

export type CompanionId = 'kael' | 'lyra' | 'thorn';

export const MAX_ACTIVE_COMPANIONS = 2;

export function isCompanionId(value: string): value is CompanionId {
  return value === 'kael' || value === 'lyra' || value === 'thorn';
}

/**
 * Map faction ids to their canonical GameState property keys.
 *
 * Note: we cannot use simple capitalization because we have mixed-case keys
 * like `factionScaledChoir`.
 */
export const FACTION_SCORE_KEYS: Record<
  FactionId,
  'factionEmberguard' | 'factionScaledChoir' | 'factionVoidwalkers'
> = {
  emberguard: 'factionEmberguard',
  scaledchoir: 'factionScaledChoir',
  voidwalkers: 'factionVoidwalkers',
};

// Choice Requirement System
export interface ChoiceRequirement {
  type:
    | 'skill'
    | 'attribute'
    | 'disposition'
    | 'faction'
    | 'morality'
    | 'background'
    | 'equipment'
    | 'flag'
    | 'companion'
    | 'approval';
  skill?: keyof Skills;
  attribute?: AttributeId;
  disposition?: DispositionId;
  faction?: FactionId;
  flag?: string;
  companion?: CompanionId;
  value: number | string | boolean;
  operator?: '>=' | '<=' | '==' | '!=' | '>';
}

// Consequence System
export interface Consequence {
  type:
    | 'morality'
    | 'faction'
    | 'skill'
    | 'attribute'
    | 'disposition'
    | 'equipment'
    | 'flag'
    | 'companion'
    | 'approval'
    | 'scene'
    | 'hp'
    | 'quest'
    | 'skillPoints'
    | 'supplies'
    | 'codex';
  target: string;
  value: unknown;
  operator?: '+' | '-' | '=';
}


export type DialogueLogEntry =
  | {
      kind: 'line';
      id: string;
      seq: number;
      sceneId: string;
      speaker: string;
      text: string;
      background?: string;
    }
  | {
      kind: 'choice';
      id: string;
      seq: number;
      sceneId: string;
      choiceId: string;
      text: string;
    }
  | {
      kind: 'system';
      id: string;
      seq: number;
      sceneId: string;
      text: string;
    };

export interface QuestProgress {
  questId: string;
  status: 'inactive' | 'active' | 'completed';
  currentStageId: string | null;
  completedStageIds: string[];
}

export interface QuestState {
  active: QuestProgress[];
  completed: string[];
}

// Game State Types
export interface GameState {
  // Character Data
  background: 'FallenNoble' | 'Outlander' | 'Oracle' | 'Blacksmith' | null;
  characterName: string;
  characterPortrait: number;

  // Core Stats
  hp: number;
  maxHp: number;

  // Attribute System (innate, gates conversation and modulates outcomes)
  attributes: Attributes;

  // Dispositions (how the player tends to act, tracked silently)
  dispositions: Dispositions;

  // Camp supplies (rest to recover endurance and clear afflictions)
  campSupplies: number;
  restCount: number;

  // Skills System
  skills: Skills;
  skillPoints: number;


  // Equipment System
  equipment: {
    weapon: Equipment | null;
    armor: Equipment | null;
    accessory: Equipment | null;
    tool: Equipment | null;
  };
  inventory: Equipment[];

  // Morality & Faction System
  moralityScore: number; // -100 to 100
  factionEmberguard: number; // 0 to 100
  factionScaledChoir: number; // 0 to 100
  factionVoidwalkers: number; // 0 to 100

  // Companion System
  companionKaelLoyalty: number; // 0 to 100
  companionLyraLoyalty: number; // 0 to 100
  companionThornLoyalty: number; // 0 to 100
  companionKaelApproval: number; // -100 to 100
  companionLyraApproval: number; // -100 to 100
  companionThornApproval: number; // -100 to 100
  activeCompanions: CompanionId[]; // IDs of companions currently with player

  // Journal / Dialogue history (saved)
  dialogueLog: DialogueLogEntry[];
  dialogueLogSeq: number;

  // Story Progress & Branching
  currentScene: string;
  unlockedScenes: string[];
  completedScenes: string[];
  sceneHistory: string[]; // Track player's path through the story
  selectedChoiceIds: string[]; // Track choices selected across revisits
  shardPowerUnlocked: boolean;

  // Dynamic Story Flags (expandable)
  storyFlags: Record<string, boolean | number | string>;

  // Ink story runtime state (serialized per story id)
  inkStoryState: Record<string, string>;

  // Codex / Archives
  unlockedCodexEntryIds: string[];

  // Major Story Branches
  mainQuestPath: 'emberguard' | 'scaledchoir' | 'independent' | 'voidwalker' | null;

  // Quest System (engine-level skeleton)
  quests: QuestState;

  // World ambience (time-of-day, weather, narrative tension)
  worldState: WorldState;

  // Game State
  gameStarted: boolean;
  gamePhase: 'menu' | 'character-creation' | 'gameplay' | 'worldmap' | 'inventory' | 'skills' | 'gameover';
}

export const initialState: GameState = {
  background: null,
  characterName: '',
  characterPortrait: 0,
  hp: 100,
  maxHp: 100,

  // Attributes & dispositions
  attributes: { ...baseAttributes },
  dispositions: { ...initialDispositions },
  campSupplies: 2,
  restCount: 0,



  // Skills System
  skills: {
    combat: 10,
    charm: 10,
    insight: 10,
    stealth: 10,
    arcana: 0,
  },
  skillPoints: 0,

  // Equipment System
  equipment: {
    weapon: null,
    armor: null,
    accessory: null,
    tool: null,
  },
  inventory: [],

  // Faction & Morality
  moralityScore: 0,
  factionEmberguard: 0,
  factionScaledChoir: 0,
  factionVoidwalkers: 0,

  // Companions
  companionKaelLoyalty: 50,
  companionLyraLoyalty: 50,
  companionThornLoyalty: 50,
  companionKaelApproval: 0,
  companionLyraApproval: 0,
  companionThornApproval: 0,
  activeCompanions: [],

  // Journal / Dialogue history
  dialogueLog: [],
  dialogueLogSeq: 0,

  // Story Progress
  currentScene: 'prologue-awakening',
  unlockedScenes: ['prologue-awakening'],
  completedScenes: [],
  sceneHistory: [],
  selectedChoiceIds: [],
  shardPowerUnlocked: false,

  // Dynamic Story Flags
  storyFlags: {
    // Legacy flags for compatibility
    hasAncientKey: false,
    hasShardFragment: false,
    hasEmberBlade: false,
    rescuedVillagers: false,
    alliedWithEmberguard: false,
    discoveredConspiracy: false,
  },

  // Ink story runtime state (serialized per story id)
  inkStoryState: {},

  // Codex / Archives
  unlockedCodexEntryIds: [],

  // Major Story Path
  mainQuestPath: null,

  // Quest System
  quests: {
    active: [],
    completed: [],
  },

  // Game State
  gameStarted: false,
  gamePhase: 'menu',
  worldState: initialWorldState,
};

// Helper functions for common operations
export const GameHelpers = {
  getBackgroundBonus: (background: GameState['background']) => {
    switch (background) {
      case 'FallenNoble':
        return { faction: 'emberguard', bonus: 10 };
      case 'Outlander':
        return { faction: 'voidwalkers', bonus: 10 };
      case 'Oracle':
        return { faction: 'scaledchoir', bonus: 10 };
      case 'Blacksmith':
        return { morality: 5 };
      default:
        return {};
    }
  },

  getBackgroundLabel: (background: GameState['background']) => {
    switch (background) {
      case 'FallenNoble':
        return 'Disgraced Charter Scion';
      case 'Outlander':
        return 'Grey-Road Courier';
      case 'Oracle':
        return 'Oath-Listener';
      case 'Blacksmith':
        return 'Ember-Forge Hand';
      default:
        return 'Unknown';
    }
  },

  getMoralityLabel: (score: number) => {
    if (score > 50) return 'Righteous';
    if (score > 20) return 'Noble';
    if (score > -20) return 'Neutral';
    if (score > -50) return 'Pragmatic';
    return 'Ruthless';
  },

  getFactionStanding: (score: number) => {
    if (score > 80) return 'Champion';
    if (score > 60) return 'Ally';
    if (score > 40) return 'Friend';
    if (score > 20) return 'Neutral';
    return 'Unknown';
  },
};