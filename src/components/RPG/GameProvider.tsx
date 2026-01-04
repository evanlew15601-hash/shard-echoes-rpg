import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Equipment Types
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

// Skill System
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
export interface Consequence {
  type: 'morality' | 'faction' | 'skill' | 'equipment' | 'flag' | 'companion' | 'scene' | 'hp';
  target: string;
  value: any;
  operator?: '+' | '-' | '=';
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
  
  // Game State
  gameStarted: boolean;
  gamePhase: 'menu' | 'character-creation' | 'gameplay' | 'worldmap' | 'inventory' | 'skills';
}

type GameAction =
  | { type: 'START_GAME' }
  | { type: 'LOAD_GAME'; state: GameState }
  | { type: 'SET_CHARACTER_BACKGROUND'; background: GameState['background'] }
  | { type: 'SET_CHARACTER_NAME'; name: string }
  | { type: 'SET_CHARACTER_PORTRAIT'; portrait: number }
  | { type: 'SET_SCENE'; scene: string }
  | { type: 'SET_GAME_PHASE'; phase: GameState['gamePhase'] }
  | { type: 'ADJUST_MORALITY'; value: number }
  | { type: 'ADJUST_FACTION'; faction: 'emberguard' | 'scaledchoir' | 'voidwalkers'; value: number }
  | { type: 'ADJUST_COMPANION_LOYALTY'; companion: 'kael' | 'lyra' | 'thorn'; value: number }
  | { type: 'UNLOCK_SCENE'; scene: string }
  | { type: 'COMPLETE_SCENE'; scene: string }
  | { type: 'SET_STORY_FLAG'; flag: string; value: boolean | number | string }
  | { type: 'ADJUST_HP'; value: number }
  | { type: 'ADJUST_SKILL'; skill: keyof Skills; value: number }
  | { type: 'ADD_EQUIPMENT'; equipment: Equipment }
  | { type: 'EQUIP_ITEM'; item: Equipment }
  | { type: 'SET_MAIN_QUEST_PATH'; path: GameState['mainQuestPath'] }
  | { type: 'ADD_COMPANION'; companion: string }
  | { type: 'REMOVE_COMPANION'; companion: string }
  | { type: 'ADJUST_SKILL_POINTS'; value: number }
  | { type: 'APPLY_CONSEQUENCES'; consequences: Consequence[] };

const initialState: GameState = {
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
    arcana: 0
  },
  skillPoints: 0,
  
  // Equipment System
  equipment: {
    weapon: null,
    armor: null,
    accessory: null,
    tool: null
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
    discoveredConspiracy: false
  },
  
  // Major Story Path
  mainQuestPath: null,
  
  // Game State
  gameStarted: false,
  gamePhase: 'menu'
};

// Safely merge a previously saved state with the current initialState shape.
// This prevents older saves (with missing fields) from crashing newer UIs.
function hydrateLoadedState(rawState: GameState): GameState {
  const loaded: Partial<GameState> = rawState ?? {};

  const safeNumber = (value: any, fallback: number): number =>
    typeof value === 'number' && !Number.isNaN(value) ? value : fallback;

  const skills: Skills = {
    ...initialState.skills,
    ...(loaded.skills ?? {})
  };

  const equipment = {
    weapon: loaded.equipment?.weapon ?? initialState.equipment.weapon,
    armor: loaded.equipment?.armor ?? initialState.equipment.armor,
    accessory: loaded.equipment?.accessory ?? initialState.equipment.accessory,
    tool: loaded.equipment?.tool ?? initialState.equipment.tool
  };

  const storyFlags: Record<string, boolean | number | string> = {
    ...initialState.storyFlags,
    ...(loaded.storyFlags ?? {})
  };

  const unlockedScenes = Array.isArray(loaded.unlockedScenes) && loaded.unlockedScenes.length > 0
    ? Array.from(new Set([...initialState.unlockedScenes, ...loaded.unlockedScenes]))
    : initialState.unlockedScenes;

  const completedScenes = Array.isArray(loaded.completedScenes)
    ? loaded.completedScenes
    : initialState.completedScenes;

  const sceneHistory = Array.isArray(loaded.sceneHistory)
    ? loaded.sceneHistory
    : initialState.sceneHistory;

  const inventory = Array.isArray(loaded.inventory)
    ? loaded.inventory
    : initialState.inventory;

  const currentScene =
    typeof loaded.currentScene === 'string' && loaded.currentScene.length > 0
      ? loaded.currentScene
      : initialState.currentScene;

  const gamePhase =
    loaded.gamePhase ?? initialState.gamePhase;

  const mainQuestPath =
    typeof loaded.mainQuestPath !== 'undefined'
      ? loaded.mainQuestPath
      : initialState.mainQuestPath;

  return {
    ...initialState,
    ...loaded,
    hp: safeNumber(loaded.hp, initialState.hp),
    maxHp: safeNumber(loaded.maxHp, initialState.maxHp),
    moralityScore: safeNumber(loaded.moralityScore, initialState.moralityScore),
    factionEmberguard: safeNumber(loaded.factionEmberguard, initialState.factionEmberguard),
    factionScaledChoir: safeNumber(loaded.factionScaledChoir, initialState.factionScaledChoir),
    factionVoidwalkers: safeNumber(loaded.factionVoidwalkers, initialState.factionVoidwalkers),
    companionKaelLoyalty: safeNumber(loaded.companionKaelLoyalty, initialState.companionKaelLoyalty),
    companionLyraLoyalty: safeNumber(loaded.companionLyraLoyalty, initialState.companionLyraLoyalty),
    companionThornLoyalty: safeNumber(loaded.companionThornLoyalty, initialState.companionThornLoyalty),
    skills,
    equipment,
    inventory,
    storyFlags,
    unlockedScenes,
    completedScenes,
    sceneHistory,
    currentScene,
    gamePhase,
    mainQuestPath
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      // Reset to a fresh game state while entering character creation
      return { 
        ...initialState, 
        gameStarted: true, 
        gamePhase: 'character-creation' 
      };

    case 'LOAD_GAME':
      // Merge a previously saved state with the current initialState shape
      return hydrateLoadedState(action.state);
    
    case 'SET_CHARACTER_BACKGROUND':
      return { ...state, background: action.background };
    
    case 'SET_CHARACTER_NAME':
      return { ...state, characterName: action.name };
    
    case 'SET_CHARACTER_PORTRAIT':
      return { ...state, characterPortrait: action.portrait };
    
    case 'SET_SCENE': {
      // Always move to the requested scene, and auto-unlock it if necessary.
      const nextScene = action.scene;
      const unlockedScenes = state.unlockedScenes.includes(nextScene)
        ? state.unlockedScenes
        : [...state.unlockedScenes, nextScene];

      return {
        ...state,
        currentScene: nextScene,
        unlockedScenes,
        sceneHistory: [...state.sceneHistory, nextScene]
      };
    }
    
    case 'SET_GAME_PHASE':
      return { ...state, gamePhase: action.phase };
    
    case 'ADJUST_MORALITY':
      return { 
        ...state, 
        moralityScore: Math.max(-100, Math.min(100, state.moralityScore + action.value))
      };
    
    case 'ADJUST_FACTION':
      const factionKey = `faction${action.faction.charAt(0).toUpperCase() + action.faction.slice(1)}` as keyof GameState;
      return {
        ...state,
        [factionKey]: Math.max(0, Math.min(100, (state[factionKey] as number) + action.value))
      };
    
    case 'ADJUST_COMPANION_LOYALTY':
      const companionKey = `companion${action.companion.charAt(0).toUpperCase() + action.companion.slice(1)}Loyalty` as keyof GameState;
      return {
        ...state,
        [companionKey]: Math.max(0, Math.min(100, (state[companionKey] as number) + action.value))
      };
    
    case 'UNLOCK_SCENE':
      if (!state.unlockedScenes.includes(action.scene)) {
        return {
          ...state,
          unlockedScenes: [...state.unlockedScenes, action.scene]
        };
      }
      return state;

    case 'COMPLETE_SCENE':
      if (!state.completedScenes.includes(action.scene)) {
        return {
          ...state,
          completedScenes: [...state.completedScenes, action.scene]
        };
      }
      return state;
    
    case 'SET_STORY_FLAG':
      return { 
        ...state, 
        storyFlags: { ...state.storyFlags, [action.flag]: action.value }
      };
    
    case 'ADJUST_HP':
      return {
        ...state,
        hp: Math.max(0, Math.min(state.maxHp, state.hp + action.value))
      };

    case 'ADJUST_SKILL':
      return {
        ...state,
        skills: {
          ...state.skills,
          [action.skill]: Math.max(0, Math.min(100, state.skills[action.skill] + action.value))
        }
      };

    case 'ADJUST_SKILL_POINTS':
      return {
        ...state,
        skillPoints: Math.max(0, state.skillPoints + action.value)
      };

    case 'ADD_EQUIPMENT':
      return {
        ...state,
        inventory: [...state.inventory, action.equipment]
      };

    case 'EQUIP_ITEM':
      const newEquipment = { ...state.equipment, [action.item.type]: action.item };
      return {
        ...state,
        equipment: newEquipment,
        inventory: state.inventory.filter(item => item.id !== action.item.id)
      };

    case 'SET_MAIN_QUEST_PATH':
      return { ...state, mainQuestPath: action.path };

    case 'ADD_COMPANION':
      if (!state.activeCompanions.includes(action.companion)) {
        return {
          ...state,
          activeCompanions: [...state.activeCompanions, action.companion]
        };
      }
      return state;

    case 'REMOVE_COMPANION':
      return {
        ...state,
        activeCompanions: state.activeCompanions.filter(
          companionId => companionId !== action.companion
        )
      };

    case 'APPLY_CONSEQUENCES':
      let newState = { ...state };
      
      for (const consequence of action.consequences) {
        switch (consequence.type) {
          case 'morality': {
            const delta =
              consequence.operator === '+'
                ? (consequence.value as number)
                : consequence.operator === '-'
                ? -(consequence.value as number)
                : (consequence.value as number);
            newState.moralityScore = Math.max(
              -100,
              Math.min(100, newState.moralityScore + delta)
            );
            break;
          }

          case 'faction': {
            const factionProp = `faction${consequence.target.charAt(0).toUpperCase() + consequence.target.slice(1)}` as keyof GameState;
            const delta =
              consequence.operator === '+'
                ? (consequence.value as number)
                : consequence.operator === '-'
                ? -(consequence.value as number)
                : (consequence.value as number);
            newState = {
              ...newState,
              [factionProp]: Math.max(
                0,
                Math.min(100, (newState[factionProp] as number) + delta)
              )
            };
            break;
          }

          case 'skill': {
            const delta =
              consequence.operator === '+'
                ? (consequence.value as number)
                : consequence.operator === '-'
                ? -(consequence.value as number)
                : (consequence.value as number);
            newState.skills = {
              ...newState.skills,
              [consequence.target]: Math.max(
                0,
                Math.min(
                  100,
                  newState.skills[consequence.target as keyof Skills] + delta
                )
              )
            };
            break;
          }

          case 'hp': {
            const delta =
              consequence.operator === '+'
                ? (consequence.value as number)
                : consequence.operator === '-'
                ? -(consequence.value as number)
                : (consequence.value as number);
            newState.hp = Math.max(
              0,
              Math.min(newState.maxHp, newState.hp + delta)
            );
            break;
          }

          case 'equipment': {
            newState = {
              ...newState,
              inventory: [...newState.inventory, consequence.value as Equipment]
            };
            break;
          }
          
          case 'flag':
            newState.storyFlags = {
              ...newState.storyFlags,
              [consequence.target]: consequence.value
            };
            break;
        }
      }
      
      return newState;
    
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
} | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

// Helper functions for common operations
export const GameHelpers = {
  getBackgroundBonus: (background: GameState['background']) => {
    switch (background) {
      case 'FallenNoble': return { faction: 'emberguard', bonus: 10 };
      case 'Outlander': return { faction: 'voidwalkers', bonus: 10 };
      case 'Oracle': return { faction: 'scaledchoir', bonus: 10 };
      case 'Blacksmith': return { morality: 5 };
      default: return {};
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
  }
};