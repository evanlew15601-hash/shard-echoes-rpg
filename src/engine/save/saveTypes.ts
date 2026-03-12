import type { GameState } from '@/engine/state/gameState';

export type SaveVersion = 1 | 2 | 3 | 4;

export const SAVE_VERSION: SaveVersion = 4;

export type GamePhase = GameState['gamePhase'];

/**
 * Metadata stored alongside a saved game. This is intentionally small and
 * focused on things that are useful for display, analysis, and migration.
 */
export interface SaveMeta {
  version: SaveVersion;
  createdAt: string;
  updatedAt: string;
  playtimeSeconds: number;
  slotId: string;
  label?: string;
  currentScene: string;
  gamePhase: GamePhase;
}

/**
 * A full saved game, including metadata and the entire game state.
 */
export interface SaveGame {
  meta: SaveMeta;
  state: GameState;
}