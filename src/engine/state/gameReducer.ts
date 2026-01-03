import type { GameState, Skills, Equipment, Consequence } from './gameState';
import { initialState } from './gameState';

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'LOAD_GAME'; state: GameState }
  | { type: 'SET_CHARACTER_BACKGROUND'; background: GameState['background'] }
  | { type: 'SET_CHARACTER_NAME'; name: string }
  | { type: 'SET_CHARACTER_PORTRAIT'; portrait: number }
  | { type: 'SET_SCENE'; scene: string }
  | { type: 'SET_GAME_PHASE'; phase: GameState['gamePhase'] }
  | { type: 'ADJUST_MORALITY'; value: number }
  | { type: 'ADJUST_FACTION'; faction: 'emberguard' | 'scaledchoir' | 'voidwalkers'; value: number }
  | { type: 'ADJUST_COMPANION_LOYALTY'; companion: 'kael' | 'lyra' | 'thorn'; value: number }
  | { type: 'UNLOCK_SCENE'; scene: string }
  | { type: 'COMPLETE_SCENE'; scene: string }
  | { type: 'SET_STORY_FLAG'; flag: string; value: boolean | number | string }
  | { type: 'ADJUST_HP'; value: number }
  | { type: 'ADJUST_SKILL'; skill: keyof Skills; value: number }
  | { type: 'ADD_EQUIPMENT'; equipment: Equipment }
  | { type: 'EQUIP_ITEM'; item: Equipment }
  | { type: 'SET_MAIN_QUEST_PATH'; path: GameState['mainQuestPath'] }
  | { type: 'ADD_COMPANION'; companion: string }
  | { type: 'REMOVE_COMPANION'; companion: string }
  | { type: 'ADJUST_SKILL_POINTS'; value: number }
  | { type: 'APPLY_CONSEQUENCES'; consequences: Consequence[] };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      // Reset to a fresh game state while entering character creation
      return {
        ...initialState,
        gameStarted: true,
        gamePhase: 'character-creation',
      };

    case 'LOAD_GAME':
      // Replace the entire game state with a previously saved state
      return action.state;

    case 'SET_CHARACTER_BACKGROUND':
      return { ...state, background: action.background };

    case 'SET_CHARACTER_NAME':
      return { ...state, characterName: action.name };

    case 'SET_CHARACTER_PORTRAIT':
      return { ...state, characterPortrait: action.portrait };

    case 'SET_SCENE':
      // Only allow moving to a scene if it's unlocked and not already completed
      if (
        state.unlockedScenes.includes(action.scene) &&
        !state.completedScenes.includes(action.scene)
      ) {
        return {
          ...state,
          currentScene: action.scene,
          sceneHistory: [...state.sceneHistory, action.scene],
        };
      }
      return state;

    case 'SET_GAME_PHASE':
      return { ...state, gamePhase: action.phase };

    case 'ADJUST_MORALITY':
      return {
        ...state,
        moralityScore: Math.max(
          -100,
          Math.min(100, state.moralityScore + action.value),
        ),
      };

    case 'ADJUST_FACTION': {
      const factionKey = `faction${
        action.faction.charAt(0).toUpperCase() + action.faction.slice(1)
      }` as keyof GameState;
      return {
        ...state,
        [factionKey]: Math.max(
          0,
          Math.min(100, (state[factionKey] as number) + action.value),
        ),
      };
    }

    case 'ADJUST_COMPANION_LOYALTY': {
      const companionKey = `companion${
        action.companion.charAt(0).toUpperCase() + action.companion.slice(1)
      }Loyalty` as keyof GameState;
      return {
        ...state,
        [companionKey]: Math.max(
          0,
          Math.min(100, (state[companionKey] as number) + action.value),
        ),
      };
    }

    case 'UNLOCK_SCENE':
      if (!state.unlockedScenes.includes(action.scene)) {
        return {
          ...state,
          unlockedScenes: [...state.unlockedScenes, action.scene],
        };
      }
      return state;

    case 'COMPLETE_SCENE':
      if (!state.completedScenes.includes(action.scene)) {
        return {
          ...state,
          completedScenes: [...state.completedScenes, action.scene],
        };
      }
      return state;

    case 'SET_STORY_FLAG':
      return {
        ...state,
        storyFlags: { ...state.storyFlags, [action.flag]: action.value },
      };

    case 'ADJUST_HP':
      return {
        ...state,
        hp: Math.max(0, Math.min(state.maxHp, state.hp + action.value)),
      };

    case 'ADJUST_SKILL':
      return {
        ...state,
        skills: {
          ...state.skills,
          [action.skill]: Math.max(
            0,
            Math.min(100, state.skills[action.skill] + action.value),
          ),
        },
      };

    case 'ADJUST_SKILL_POINTS':
      return {
        ...state,
        skillPoints: Math.max(0, state.skillPoints + action.value),
      };

    case 'ADD_EQUIPMENT':
      return {
        ...state,
        inventory: [...state.inventory, action.equipment],
      };

    case 'EQUIP_ITEM': {
      const newEquipment = {
        ...state.equipment,
        [action.item.type]: action.item,
      };
      return {
        ...state,
        equipment: newEquipment,
        inventory: state.inventory.filter((item) => item.id !== action.item.id),
      };
    }

    case 'SET_MAIN_QUEST_PATH':
      return { ...state, mainQuestPath: action.path };

    case 'ADD_COMPANION':
      if (!state.activeCompanions.includes(action.companion)) {
        return {
          ...state,
          activeCompanions: [...state.activeCompanions, action.companion],
        };
      }
      return state;

    case 'REMOVE_COMPANION':
      return {
        ...state,
        activeCompanions: state.activeCompanions.filter(
          (companionId) => companionId !== action.companion,
        ),
      };

    case 'APPLY_CONSEQUENCES': {
      let newState: GameState = { ...state };

      for (const consequence of action.consequences) {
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

    default:
      return state;
  }
}