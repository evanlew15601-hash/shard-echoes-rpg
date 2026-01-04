import type { SaveGame } from '@/engine/save/saveTypes';
import type { SaveManagerAdapter } from '@/engine/save/saveManager';
import { decodeSave, encodeSave } from '@/engine/save/saveManager';

const STORAGE_KEY_PREFIX = 'embervale_save_slot_';
const SLOTS_INDEX_KEY = 'embervale_save_slots_index';

interface SaveSlotIndexEntry {
  slotId: string;
  label?: string;
  updatedAt: string;
  currentScene: string;
  gamePhase: string;
}

/**
 * Small helper to safely access localStorage in a browser-only way.
 */
function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getSlotKey(slotId: string): string {
  return `${STORAGE_KEY_PREFIX}${slotId}`;
}

function readIndex(): SaveSlotIndexEntry[] {
  const storage = getStorage();
  if (!storage) return [];

  const raw = storage.getItem(SLOTS_INDEX_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as SaveSlotIndexEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function writeIndex(entries: SaveSlotIndexEntry[]): void {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(SLOTS_INDEX_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

/**
 * A SaveManagerAdapter implementation backed by browser localStorage.
 */
export class LocalStorageSaveManager implements SaveManagerAdapter {
  async loadSlot(slotId: string): Promise<SaveGame | null> {
    const storage = getStorage();
    if (!storage) return null;

    const raw = storage.getItem(getSlotKey(slotId));
    if (!raw) return null;

    try {
      return decodeSave(raw);
    } catch {
      // If decoding fails, treat the slot as empty
      return null;
    }
  }

  async saveSlot(slotId: string, save: SaveGame): Promise<void> {
    const storage = getStorage();
    if (!storage) return;

    const key = getSlotKey(slotId);
    const payload = encodeSave(save);

    try {
      storage.setItem(key, payload);
    } catch {
      // Ignore storage errors
      return;
    }

    // Update index so we can list slots quickly
    const index = readIndex();
    const entry: SaveSlotIndexEntry = {
      slotId,
      label: save.meta.label,
      updatedAt: save.meta.updatedAt,
      currentScene: save.meta.currentScene,
      gamePhase: save.meta.gamePhase,
    };

    const existingIndex = index.findIndex((e) => e.slotId === slotId);
    if (existingIndex === -1) {
      index.push(entry);
    } else {
      index[existingIndex] = entry;
    }

    writeIndex(index);
  }

  async listSlots(): Promise<SaveGame[]> {
    const storage = getStorage();
    if (!storage) return [];

    const index = readIndex();
    const results: SaveGame[] = [];

    for (const entry of index) {
      const raw = storage.getItem(getSlotKey(entry.slotId));
      if (!raw) continue;

      try {
        const save = decodeSave(raw);
        results.push(save);
      } catch {
        // Skip malformed saves
        continue;
      }
    }

    // Sort by updatedAt descending so the newest save is first
    results.sort((a, b) => {
      if (a.meta.updatedAt < b.meta.updatedAt) return 1;
      if (a.meta.updatedAt > b.meta.updatedAt) return -1;
      return 0;
    });

    return results;
  }

  async deleteSlot(slotId: string): Promise<void> {
    const storage = getStorage();
    if (!storage) return;

    storage.removeItem(getSlotKey(slotId));

    const index = readIndex().filter((entry) => entry.slotId !== slotId);
    writeIndex(index);
  }
}