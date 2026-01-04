import type { GameState, Skills, Equipment, Consequence } from '@/engine/state/gameState';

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

      case 'flag':
        newState.storyFlags = {
          ...newState.storyFlags,
          [consequence.target]: consequence.value,
        };
        break;
    }
  }

  return newState;
}