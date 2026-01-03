import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  GameState,
  initialState,
  GameHelpers as EngineGameHelpers,
} from '@/engine/state/gameState';
import {
  gameReducer,
  type GameAction,
} from '@/engine/state/gameReducer';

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

// Re-export helpers so existing imports from GameProvider keep working
export const GameHelpers = EngineGameHelpers;