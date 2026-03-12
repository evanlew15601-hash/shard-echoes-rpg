import type { SaveGame } from './saveTypes';
import { SAVE_VERSION } from './saveTypes';

/**
 * Migrate a saved game to the current SAVE_VERSION.
 */
export function migrateSave(save: SaveGame): SaveGame {
  if (!save.meta || typeof save.meta.version !== 'number') {
    // If the save is clearly malformed, throw so callers can handle it.
    throw new Error('Invalid save: missing or malformed metadata');
  }

  if (save.meta.version === SAVE_VERSION) {
    return save;
  }

  const stateAny = save.state as any;

  // v1 -> v2: track one-shot choices across revisits.
  if (save.meta.version === 1) {
    const migratedV2: SaveGame = {
      meta: {
        ...save.meta,
        version: 2,
      },
      state: {
        ...save.state,
        selectedChoiceIds: Array.isArray(stateAny.selectedChoiceIds)
          ? stateAny.selectedChoiceIds
          : [],
      },
    };

    return migrateSave(migratedV2);
  }

  // v2 -> v3: codex / archives unlock tracking (+ default Ink runtime bucket).
  if (save.meta.version === 2) {
    const migratedState = {
      ...save.state,
      unlockedCodexEntryIds: Array.isArray(stateAny.unlockedCodexEntryIds)
        ? stateAny.unlockedCodexEntryIds
        : [],
      inkStoryState:
        stateAny.inkStoryState && typeof stateAny.inkStoryState === 'object'
          ? stateAny.inkStoryState
          : {},
    };

    return migrateSave({
      meta: {
        ...save.meta,
        version: 3,
      },
      state: migratedState,
    });
  }

  // v3 -> v4: companion approval + saved journal (dialogue log)
  if (save.meta.version === 3) {
    const migratedState = {
      ...save.state,
      companionKaelApproval: typeof stateAny.companionKaelApproval === 'number' ? stateAny.companionKaelApproval : 0,
      companionLyraApproval: typeof stateAny.companionLyraApproval === 'number' ? stateAny.companionLyraApproval : 0,
      companionThornApproval: typeof stateAny.companionThornApproval === 'number' ? stateAny.companionThornApproval : 0,
      dialogueLog: Array.isArray(stateAny.dialogueLog) ? stateAny.dialogueLog : [],
      dialogueLogSeq: typeof stateAny.dialogueLogSeq === 'number' ? stateAny.dialogueLogSeq : 0,
    };

    return {
      meta: {
        ...save.meta,
        version: 4,
      },
      state: migratedState,
    };
  }

  // If we reach here, we encountered a save from a newer or unsupported
  // version. For now, fail explicitly rather than silently corrupting state.
  throw new Error(
    `Unsupported save version ${save.meta.version}; expected ${SAVE_VERSION}`,
  );
}