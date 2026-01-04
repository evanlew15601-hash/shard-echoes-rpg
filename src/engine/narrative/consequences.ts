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

      case 'scene': {
        const sceneId = consequence.value as string;
        switch (consequence.target) {
          case 'set':
            newState = {
              ...newState,
              currentScene: sceneId,
              sceneHistory: [...newState.sceneHistory, sceneId],
            };
            break;
          case 'unlock':
            if (!newState.unlockedScenes.includes(sceneId)) {
              newState = {
                ...newState,
                unlockedScenes: [...newState.unlockedScenes, sceneId],
              };
            }
            break;
          case 'complete':
            if (!newState.completedScenes.includes(sceneId)) {
              newState = {
                ...newState,
                completedScenes: [...newState.completedScenes, sceneId],
              };
            }
            break;
        }
        break;
      }

      case 'quest': {
        const payload = consequence.value as {
          id?: string;
          stageId?: string;
        };

        switch (consequence.target) {
          case 'start':
            if (payload && typeof payload.id === 'string') {
              newState = startQuest(
                newState,
                payload.id,
                payload.stageId ?? null,
              );
            }
            break;
          case 'advance':
            if (
              payload &&
              typeof payload.id === 'string' &&
              typeof payload.stageId === 'string'
            ) {
              newState = advanceQuestStage(
                newState,
                payload.id,
                payload.stageId,
              );
            }
            break;
          case 'complete':
            if (typeof consequence.value === 'string') {
              newState = completeQuest(
                newState,
                consequence.value as string,
              );
            } else if (payload && typeof payload.id === 'string') {
              newState = completeQuest(newState, payload.id);
            }
            break;
        }
        break;
      }

      case 'gamePhase': {
        if (consequence.target === 'set') {
          newState = {
            ...newState,
            gamePhase: consequence.value as GameState['gamePhase'],
          };
        }
        break;
      }

      case 'skillPoints': {
        if (consequence.target === 'adjust') {
          const delta = Number(consequence.value) || 0;
          newState = {
            ...newState,
            skillPoints: Math.max(0, newState.skillPoints + delta),
          };
        }
        break;
      }

      case 'companion': {
        const value = consequence.value as any;

        if (consequence.target === 'add' && typeof value === 'string') {
          if (!newState.activeCompanions.includes(value)) {
            newState = {
              ...newState,
              activeCompanions: [...newState.activeCompanions, value],
            };
          }
        } else if (
          consequence.target === 'remove' &&
          typeof value === 'string'
        ) {
          newState = {
            ...newState,
            activeCompanions: newState.activeCompanions.filter(
              (companionId) => companionId !== value,
            ),
          };
        } else if (
          consequence.target === 'loyalty' &&
          value &&
          typeof value.id === 'string'
        ) {
          const { id, delta } = value as { id: string; delta: number };
          const companionKey = `companion${
            id.charAt(0).toUpperCase() + id.slice(1)
          }Loyalty` as keyof GameState;

          newState = {
            ...newState,
            [companionKey]: Math.max(
              0,
              Math.min(
                100,
                (newState[companionKey] as number) +
                  (typeof delta === 'number' ? delta : 0),
              ),
            ),
          };
        }
        break;
      }

      case 'mainPath': {
        if (consequence.target === 'set') {
          const value = consequence.value as GameState['mainQuestPath'];
          if (
            value === 'emberguard' ||
            value === 'scaledchoir' ||
            value === 'independent' ||
            value === 'voidwalker' ||
            value === null
          ) {
            newState = {
              ...newState,
              mainQuestPath: value,
            };
          }
        }
        break;
      }
    }
  }

  return newState;
}