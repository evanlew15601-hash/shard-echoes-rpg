import React from 'react';
import { toast } from 'sonner';
import { useGame } from './GameProvider';
import type { GameState } from '@/engine/state/gameState';

/**
 * Watches game state changes and fires toast notifications for
 * meaningful events: quest updates, world map unlock, codex entries,
 * companion changes, and skill point gains.
 *
 * This component renders nothing — it's a pure side-effect listener.
 */
export function GameNotifications() {
  const { state } = useGame();
  const prevRef = React.useRef<GameState | null>(null);

  React.useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = state;

    // Skip the very first render (no previous state to compare)
    if (!prev) return;

    // --- Quest started ---
    const prevActiveIds = new Set(prev.quests.active.map((q) => q.questId));
    for (const quest of state.quests.active) {
      if (!prevActiveIds.has(quest.questId)) {
        const label = questLabel(quest.questId);
        toast('📜 New Quest', {
          description: label,
          duration: 4000,
        });
      }
    }

    // --- Quest completed ---
    const prevCompletedIds = new Set(prev.quests.completed);
    for (const qid of state.quests.completed) {
      if (!prevCompletedIds.has(qid)) {
        toast('✅ Quest Complete', {
          description: questLabel(qid),
          duration: 4000,
        });
      }
    }

    // --- Quest stage advanced ---
    for (const quest of state.quests.active) {
      const prevQuest = prev.quests.active.find((q) => q.questId === quest.questId);
      if (prevQuest && prevQuest.currentStageId !== quest.currentStageId && quest.currentStageId) {
        toast('📋 Quest Updated', {
          description: `${questLabel(quest.questId)} — new objective`,
          duration: 3000,
        });
      }
    }

    // --- World map unlocked ---
    const wasUnlocked =
      prev.storyFlags.worldMapUnlocked === true ||
      prev.storyFlags['tutorial-completed'] === true;
    const isUnlocked =
      state.storyFlags.worldMapUnlocked === true ||
      state.storyFlags['tutorial-completed'] === true;
    if (!wasUnlocked && isUnlocked) {
      toast('🗺️ World Map Unlocked', {
        description: 'You can now travel freely between discovered locations.',
        duration: 5000,
      });
    }

    // --- Codex entries unlocked ---
    if (state.unlockedCodexEntryIds.length > prev.unlockedCodexEntryIds.length) {
      const prevSet = new Set(prev.unlockedCodexEntryIds);
      const newEntries = state.unlockedCodexEntryIds.filter((id) => !prevSet.has(id));
      for (const entryId of newEntries) {
        toast('📖 Codex Entry Unlocked', {
          description: entryId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          duration: 3500,
        });
      }
    }

    // --- Companion joined ---
    const prevCompanions = new Set(prev.activeCompanions);
    for (const cid of state.activeCompanions) {
      if (!prevCompanions.has(cid)) {
        toast('⚔️ Companion Joined', {
          description: `${cid.charAt(0).toUpperCase() + cid.slice(1)} has joined your party.`,
          duration: 4000,
        });
      }
    }

    // --- Companion left ---
    const currCompanions = new Set(state.activeCompanions);
    for (const cid of prev.activeCompanions) {
      if (!currCompanions.has(cid)) {
        toast('👋 Companion Left', {
          description: `${cid.charAt(0).toUpperCase() + cid.slice(1)} has left your party.`,
          duration: 4000,
        });
      }
    }

    // --- Skill points gained ---
    if (state.skillPoints > prev.skillPoints) {
      const gained = state.skillPoints - prev.skillPoints;
      toast('⭐ Skill Points', {
        description: `You gained ${gained} skill point${gained > 1 ? 's' : ''}.`,
        duration: 3000,
      });
    }
  }, [state]);

  return null;
}

/**
 * Try to resolve a human-readable quest name. We do a lazy import to
 * avoid a hard dependency on the content layer from the UI component.
 */
function questLabel(questId: string): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { embervaleQuests } = require('@/game-content/embervale/quests/quests');
    const def = embervaleQuests[questId];
    if (def?.name) return def.name;
  } catch {
    // fallback
  }
  return questId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
