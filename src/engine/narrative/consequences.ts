import type { GameState, Skills, Equipment, Consequence } from '@/engine/state/gameState';
import {
  FACTION_SCORE_KEYS,
  isFactionId,
  isCompanionId,
  MAX_ACTIVE_COMPANIONS,
} from '@/engine/state/gameState';
import { startQuest, advanceQuestStage, completeQuest } from '@/engine/narrative/quests';
import {
  ATTRIBUTE_IDS,
  clampAttribute,
  type AttributeId,
} from '@/engine/rules/attributes';
import {
  adjustDisposition,
  isDispositionId,
} from '@/engine/rules/dispositions';


function isStoryFlagValue(value: unknown): value is string | number | boolean {
  return (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  );
}

/**
 * Apply a list of narrative consequences to the given GameState, returning
 * a new, updated state. This centralises the logic that was previously
 * embedded in the reducer.
 */
export function applyConsequences(
  state: GameState,
  consequences: Consequence[],
): GameState {
  let newState: GameState = { ...state };

  for (const consequence of consequences) {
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
          Math.min(100, newState.moralityScore + delta),
        );
        break;
      }

      case 'faction': {
        if (!isFactionId(consequence.target)) {
          // Ignore unknown faction ids so data errors don't corrupt state.
          break;
        }

        const factionProp = FACTION_SCORE_KEYS[consequence.target];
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
            Math.min(100, (newState[factionProp] as number) + delta),
          ),
        };
        break;
      }

      case 'attribute': {
        const id = consequence.target as AttributeId;
        if (!ATTRIBUTE_IDS.includes(id)) break;
        const raw = consequence.value as number;
        const delta =
          consequence.operator === '-' ? -raw : raw;
        const next =
          consequence.operator === '='
            ? raw
            : (newState.attributes?.[id] ?? 10) + delta;
        newState = {
          ...newState,
          attributes: {
            ...newState.attributes,
            [id]: clampAttribute(next),
          },
        };
        break;
      }

      case 'disposition': {
        const id = consequence.target;
        if (!isDispositionId(id)) break;
        const raw = consequence.value as number;
        const delta = consequence.operator === '-' ? -raw : raw;
        newState = {
          ...newState,
          dispositions: adjustDisposition(newState.dispositions, id, delta),
        };
        break;
      }

      case 'supplies': {
        const raw = consequence.value as number;
        const delta = consequence.operator === '-' ? -raw : raw;
        const next =
          consequence.operator === '=' ? raw : (newState.campSupplies ?? 0) + delta;
        newState = {
          ...newState,
          campSupplies: Math.max(0, Math.min(6, next)),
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
              newState.skills[consequence.target as keyof Skills] + delta,
            ),
          ),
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
          Math.min(newState.maxHp, newState.hp + delta),
        );
        break;
      }

      case 'equipment': {
        newState = {
          ...newState,
          inventory: [
            ...newState.inventory,
            consequence.value as Equipment,
          ],
        };
        break;
      }

      case 'flag': {
        const { operator, value } = consequence;
        const currentValue = newState.storyFlags[consequence.target];

        if (typeof value === 'number' && (operator === '+' || operator === '-')) {
          const currentNumeric =
            typeof currentValue === 'number' ? currentValue : 0;
          const delta = operator === '+' ? value : -value;
          newState.storyFlags = {
            ...newState.storyFlags,
            [consequence.target]: currentNumeric + delta,
          };
        } else if (isStoryFlagValue(value)) {
          newState.storyFlags = {
            ...newState.storyFlags,
            [consequence.target]: value,
          };
        }
        break;
      }

      case 'scene': {
        // Scene consequences unlock the target scene so the player can
        // navigate to it. The actual SET_SCENE dispatch is handled by the
        // caller (SceneBuilder) via the nextScene return value.
        if (!newState.unlockedScenes.includes(consequence.target)) {
          newState = {
            ...newState,
            unlockedScenes: [...newState.unlockedScenes, consequence.target],
          };
        }
        break;
      }

      case 'companion': {
        const companionId = consequence.target;
        const action = consequence.value;

        if (!isCompanionId(companionId)) break;

        if (action === 'add' || action === 'join' || action === 1) {
          // Add companion to active party
          if (newState.activeCompanions.includes(companionId)) break;

          if (newState.activeCompanions.length < MAX_ACTIVE_COMPANIONS) {
            newState = {
              ...newState,
              activeCompanions: [...newState.activeCompanions, companionId],
            };
            break;
          }

          // If the party is full, drop the oldest companion to make room.
          newState = {
            ...newState,
            activeCompanions: [...newState.activeCompanions.slice(1), companionId],
          };
        } else if (action === 'remove' || action === 'leave' || action === 0) {
          // Remove companion from active party
          newState = {
            ...newState,
            activeCompanions: newState.activeCompanions.filter(
              (c) => c !== companionId,
            ),
          };
        } else if (typeof action === 'number') {
          // Adjust companion loyalty
          const loyaltyKey = `companion${
            companionId.charAt(0).toUpperCase() + companionId.slice(1)
          }Loyalty` as keyof GameState;
          const delta = consequence.operator === '-' ? -action : action;

          newState = {
            ...newState,
            [loyaltyKey]: Math.max(
              0,
              Math.min(100, (newState[loyaltyKey] as number) + delta),
            ),
          };
        }
        break;
      }

      case 'approval': {
        const companionId = consequence.target;
        if (!isCompanionId(companionId)) break;

        const approvalKey = `companion${
          companionId.charAt(0).toUpperCase() + companionId.slice(1)
        }Approval` as keyof GameState;

        const current = (newState[approvalKey] as number) ?? 0;

        if (consequence.operator === '+' || consequence.operator === '-') {
          const rawDelta = (consequence.value as number) ?? 0;
          const delta = consequence.operator === '-' ? -rawDelta : rawDelta;
          newState = {
            ...newState,
            [approvalKey]: Math.max(-100, Math.min(100, current + delta)),
          };
          break;
        }

        const nextValue = (consequence.value as number) ?? 0;
        newState = {
          ...newState,
          [approvalKey]: Math.max(-100, Math.min(100, nextValue)),
        };
        break;
      }

      case 'quest': {
        const payload = consequence.value as
          | {
              action: 'start' | 'advance' | 'complete';
              stage?: string | null;
            }
          | null
          | undefined;
        const action = payload?.action;
        const stage = payload?.stage ?? null;

        switch (action) {
          case 'start':
            newState = startQuest(newState, consequence.target, stage);
            break;
          case 'advance':
            if (stage) {
              newState = advanceQuestStage(
                newState,
                consequence.target,
                stage,
              );
            }
            break;
          case 'complete':
            newState = completeQuest(newState, consequence.target);
            break;
        }
        break;
      }

      case 'skillPoints': {
        const value = (consequence.value as number) ?? 0;
        const op = consequence.operator || '+';
        let next = newState.skillPoints;

        if (op === '+') {
          next += value;
        } else if (op === '-') {
          next -= value;
        } else {
          next = value;
        }

        newState.skillPoints = Math.max(0, next);
        break;
      }

      case 'codex': {
        const entryId = consequence.target;
        const shouldUnlock =
          consequence.value === undefined ? true : Boolean(consequence.value);

        if (!shouldUnlock) break;

        if (!newState.unlockedCodexEntryIds.includes(entryId)) {
          newState = {
            ...newState,
            unlockedCodexEntryIds: [...newState.unlockedCodexEntryIds, entryId],
          };
        }
        break;
      }
    }
  }

  return newState;
}
