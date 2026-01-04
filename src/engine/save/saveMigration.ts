import type { SaveGame } from './saveTypes';
import { SAVE_VERSION } from './saveTypes';

/**
 * Migrate a saved game to the current SAVE_VERSION.
 *
 * For now we only have version 1, so this is a no-op passthrough. As the
 * engine evolves and SaveGame changes, add versioned migration logic here.
 */
export function migrateSave(save: SaveGame): SaveGame {
  if (!save.meta || typeof save.meta.version !== 'number') {
    // If the save is clearly malformed, throw so callers can handle it.
    throw new Error('Invalid save: missing or malformed metadata');
  }

  if (save.meta.version === SAVE_VERSION) {
    return save;
  }

  // Future: add migration steps like:
  // if (save.meta.version === 1) { /* upgrade to 2 */ }

  // If we reach here, we encountered a save from a newer or unsupported
  // version. For now, fail explicitly rather than silently corrupting state.
  throw new Error(
    `Unsupported save version ${save.meta.version}; expected ${SAVE_VERSION}`,
  );
}