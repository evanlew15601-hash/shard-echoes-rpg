import type { GameState, Skills, Equipment, Consequence } from '@/engine/state/gameState';
import { startQuest, advanceQuestStage, completeQuest } from '@/engine/narrative/quests';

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

      case 'companion': {
        // Companion consequences allow YAML scenes and engine-driven content
        // to add or remove companions without custom reducer actions.
        const companionId = consequence.target;
        const action = (consequence.value as string) || 'add';

        if (!companionId) {
          break;
        }

        if (action === 'remove') {
          newState = {
            ...newState,
            activeCompanions: newState.activeCompanions.filter(
              (id) => id !== companionId,
            ),
          };
        } else {
          // Default to add-on-anything other than explicit "remove"
          if (!newState.activeCompanions.includes(companionId)) {
            newState = {
              ...newState,
              activeCompanions: [
                ...newState.activeCompanions,
                companionId,
              ],
            };
          }
        }
        break;
      }

      case 'faction': {
        const factionProp = `faction${
          consequence.target.charAt(0).toUpperCase() +
          consequence.target.slice(1)
        }` as keyof GameState;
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
            Math.min(
              100,
              (newState[factionProp] as number) + delta,
            ),
          ),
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
        } else {
          newState.storyFlags = {
            ...newState.storyFlags,
            [consequence.target]: value,
          };
        }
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
    }
  }

  return newState;
}