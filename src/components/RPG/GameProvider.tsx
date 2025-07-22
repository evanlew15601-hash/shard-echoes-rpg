import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// Game State Types
interface GameState {
  // Character Data
  background: 'FallenNoble' | 'Outlander' | 'Oracle' | 'Blacksmith' | null;
  characterName: string;
  
  // Core Stats
  hp: number;
  maxHp: number;
  
  // Morality & Faction System
  moralityScore: number; // -100 to 100
  factionEmberguard: number; // 0 to 100
  factionScaledChoir: number; // 0 to 100
  factionVoidwalkers: number; // 0 to 100
  
  // Companion System
  companionKaelLoyalty: number; // 0 to 100
  companionLyraLoyalty: number; // 0 to 100
  companionThornLoyalty: number; // 0 to 100
  
  // Story Progress
  currentScene: string;
  unlockedScenes: string[];
  shardPowerUnlocked: boolean;
  
  // Inventory & Skills (simplified as flags)
  hasAncientKey: boolean;
  hasShardFragment: boolean;
  hasEmberBlade: boolean;
  
  // Story Flags
  rescuedVillagers: boolean;
  alliedWithEmberguard: boolean;
  discoveredConspiracy: boolean;
  
  // Game State
  gameStarted: boolean;
  gamePhase: 'menu' | 'character-creation' | 'gameplay' | 'worldmap';
}

type GameAction =
  | { type: 'START_GAME' }
  | { type: 'SET_CHARACTER_BACKGROUND'; background: GameState['background'] }
  | { type: 'SET_CHARACTER_NAME'; name: string }
  | { type: 'SET_SCENE'; scene: string }
  | { type: 'SET_GAME_PHASE'; phase: GameState['gamePhase'] }
  | { type: 'ADJUST_MORALITY'; value: number }
  | { type: 'ADJUST_FACTION'; faction: 'emberguard' | 'scaledchoir' | 'voidwalkers'; value: number }
  | { type: 'ADJUST_COMPANION_LOYALTY'; companion: 'kael' | 'lyra' | 'thorn'; value: number }
  | { type: 'UNLOCK_SCENE'; scene: string }
  | { type: 'SET_FLAG'; flag: string; value: boolean }
  | { type: 'ADJUST_HP'; value: number };

const initialState: GameState = {
  background: null,
  characterName: '',
  hp: 100,
  maxHp: 100,
  moralityScore: 0,
  factionEmberguard: 0,
  factionScaledChoir: 0,
  factionVoidwalkers: 0,
  companionKaelLoyalty: 50,
  companionLyraLoyalty: 50,
  companionThornLoyalty: 50,
  currentScene: 'intro',
  unlockedScenes: ['intro'],
  shardPowerUnlocked: false,
  hasAncientKey: false,
  hasShardFragment: false,
  hasEmberBlade: false,
  rescuedVillagers: false,
  alliedWithEmberguard: false,
  discoveredConspiracy: false,
  gameStarted: false,
  gamePhase: 'menu'
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return { ...state, gameStarted: true, gamePhase: 'character-creation' };
    
    case 'SET_CHARACTER_BACKGROUND':
      return { ...state, background: action.background };
    
    case 'SET_CHARACTER_NAME':
      return { ...state, characterName: action.name };
    
    case 'SET_SCENE':
      return { ...state, currentScene: action.scene };
    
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
    
    case 'SET_FLAG':
      return { ...state, [action.flag]: action.value };
    
    case 'ADJUST_HP':
      return {
        ...state,
        hp: Math.max(0, Math.min(state.maxHp, state.hp + action.value))
      };
    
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