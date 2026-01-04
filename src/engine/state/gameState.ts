// Core RPG game state types and initial values.
// Extracted from GameProvider so the engine can own the authoritative model.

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
  charm: number;  // 0-100
  insight: number; // 0-100
  stealth: number; // 0-100
  arcana: number;  // 0-100 (shard powers)
}

// Choice Requirement System
export interface ChoiceRequirement {
  type: 'skill' | 'faction' | 'morality' | 'background' | 'equipment' | 'flag' | 'companion';
  skill?: keyof Skills;
  faction?: 'emberguard' | 'scaledchoir' | 'voidwalkers';
  flag?: string;
  companion?: 'kael' | 'lyra' | 'thorn';
  value: number | string | boolean;
  operator?: '>=' | '<=' | '==' | '!=' | '>';
}

// Consequence System
/**
 * Consequence is a generic narrative-side effect that can be applied to the game
 * state. Shapes by type:
 * - 'scene':
 *   - target: 'set' | 'unlock' | 'complete'
 *   - value: string (scene id)
 * - 'quest':
 *   - target: 'start'   value: { id: string; stageId?: string }
 *   - target: 'advance' value: { id: string; stageId: string }
 *   - target: 'complete' value: string | { id: string }
 * - 'gamePhase':
 *   - target: 'set'     value: GameState['gamePhase']
 * - 'skillPoints':
 *   - target: 'adjust'  value: number
 * - 'companion':
 *   - target: 'add' | 'remove'   value: string (companion id)
 *   - target: 'loyalty'          value: { id: string; delta: number }
 */
export interface Consequence {
  type:
    | 'morality'
    | 'faction'
    | 'skill'
    | 'equipment'
    | 'flag'
    | 'hp'
    | 'companion'
    | 'scene'
    | 'quest'
    | 'gamePhase'
    | 'skillPoints'
    | 'mainPath';
  target: string;
  value: any;
  operator?: '+' | '-' | '=';
}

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
  activeCompanions: string[]; // IDs of companions currently with player

  // Story Progress & Branching
  currentScene: string;
  unlockedScenes: string[];
  completedScenes: string[];
  sceneHistory: string[]; // Track player's path through the story
  shardPowerUnlocked: boolean;

  // Dynamic Story Flags (expandable)
  storyFlags: Record<string, boolean | number | string>;

  // Major Story Branches
  mainQuestPath: 'emberguard' | 'scaledchoir' | 'independent' | 'voidwalker' | null;

  // Quest System (engine-level skeleton)
  quests: QuestState;

  // Game State
  gameStarted: boolean;
  gamePhase: 'menu' | 'character-creation' | 'gameplay' | 'worldmap' | 'inventory' | 'skills';
}

export const initialState: GameState = {
  background: null,
  characterName: '',
  characterPortrait: 0,
  hp: 100,
  maxHp: 100,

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
  activeCompanions: [],

  // Story Progress
  currentScene: 'prologue-awakening',
  unlockedScenes: ['prologue-awakening'],
  completedScenes: [],
  sceneHistory: [],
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