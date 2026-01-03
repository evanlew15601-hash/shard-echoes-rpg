import type { GameState } from '@/components/RPG/GameProvider';
import type { SaveGame, SaveMeta } from './saveTypes';
import { SAVE_VERSION } from './saveTypes';
import { migrateSave } from './saveMigration';

export interface SaveManagerAdapter {
  loadSlot(slotId: string): Promise<SaveGame | null>;
  saveSlot(slotId: string, save: SaveGame): Promise<void>;
  listSlots(): Promise<SaveGame[]>;
  deleteSlot(slotId: string): Promise<void>;
}

/**
 * Create a SaveGame object from the current GameState and optional previous
 * metadata. This encapsulates how we populate SaveMeta.
 */
export function createSaveGame(
  state: GameState,
  prevMeta?: Partial<SaveMeta>,
): SaveGame {
  const now = new Date().toISOString();
  const meta: SaveMeta = {
    version: SAVE_VERSION,
    createdAt: prevMeta?.createdAt ?? now,
    updatedAt: now,
    playtimeSeconds: prevMeta?.playtimeSeconds ?? 0,
    slotId: prevMeta?.slotId ?? 'auto',
    label: prevMeta?.label,
    currentScene: state.currentScene,
    gamePhase: state.gamePhase,
  };

  return {
    meta,
    state,
  };
}

/**
 * Encode a SaveGame into a JSON string. This is kept small and predictable so
 * we can easily inspect and migrate saves.
 */
export function encodeSave(save: SaveGame): string {
  return JSON.stringify(save);
}

/**
 * Decode a SaveGame from a JSON string. This performs basic shape checks and
 * invokes the migration pipeline if the version is older than the current
 * SAVE_VERSION.
 */
export function decodeSave(raw: string): SaveGame {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Invalid save data: not valid JSON');
  }

  const candidate = parsed as SaveGame;

  if (!candidate || typeof candidate !== 'object') {
    throw new Error('Invalid save data: malformed object');
  }

  if (!candidate.meta || typeof candidate.meta !== 'object') {
    throw new Error('Invalid save data: missing metadata');
  }

  // Delegate version handling to migrateSave, which will either return an
  // upgraded SaveGame or throw if unsupported.
  return migrateSave(candidate);
}