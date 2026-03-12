import type { GameState, Skills, Equipment, Consequence, CompanionId } from './gameState';
import {
  initialState,
  FACTION_SCORE_KEYS,
  MAX_ACTIVE_COMPANIONS,
  isCompanionId,
} from './gameState';
import { applyConsequences } from '@/engine/narrative/consequences';
import {
  startQuest,
  advanceQuestStage,
  completeQuest,
} from '@/engine/narrative/quests';
import { codexEntryIds } from '@/game-content/embervale/codex/codexIds';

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
  | { type: 'ADD_COMPANION'; companion: CompanionId }
  | { type: 'REMOVE_COMPANION'; companion: CompanionId }
  | { type: 'ADJUST_SKILL_POINTS'; value: number }
  | { type: 'APPLY_CONSEQUENCES'; consequences: Consequence[] }
  | { type: 'RECORD_CHOICE'; choiceId: string }
  | { type: 'SET_INK_STORY_STATE'; storyId: string; stateJson: string }
  | { type: 'UNLOCK_CODEX_ENTRY'; entryId: string }
  | { type: 'UNLOCK_CODEX_ENTRIES'; entryIds: string[] }
  | { type: 'START_QUEST'; questId: string; initialStageId?: string | null }
  | { type: 'ADVANCE_QUEST_STAGE'; questId: string; stageId: string }
  | { type: 'COMPLETE_QUEST'; questId: string };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      // Reset to a fresh game state while entering character creation
      return {
        ...initialState,
        gameStarted: true,
        gamePhase: 'character-creation',
        unlockedCodexEntryIds: [
          codexEntryIds.CONCORD,
          codexEntryIds.WARDS,
          codexEntryIds.THE_TRIAD,
          codexEntryIds.SUNDERING_ECHO,
        ],
      };

    case 'LOAD_GAME': {
      // Replace the entire game state with a previously saved state.
      // Also normalize companion arrays so older/malformed saves can't break the UI.
      const rawCompanions = Array.isArray((action.state as any).activeCompanions)
        ? ((action.state as any).activeCompanions as string[])
        : [];
      const sanitized = rawCompanions.filter(isCompanionId);
      const unique = Array.from(new Set(sanitized));

      return {
        ...action.state,
        activeCompanions: unique.slice(0, MAX_ACTIVE_COMPANIONS),
      };
    }

    case 'SET_CHARACTER_BACKGROUND':
      return { ...state, background: action.background };

    case 'SET_CHARACTER_NAME':
      return { ...state, characterName: action.name };

    case 'SET_CHARACTER_PORTRAIT':
      return { ...state, characterPortrait: action.portrait };

    case 'SET_SCENE':
      // Allow moving to any unlocked scene (completed scenes can be revisited
      // so hub areas like Thornwall don't become dead-ends).
      if (state.unlockedScenes.includes(action.scene)) {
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
      const factionKey = FACTION_SCORE_KEYS[action.faction];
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

    case 'UNLOCK_CODEX_ENTRY':
      if (state.unlockedCodexEntryIds.includes(action.entryId)) {
        return state;
      }
      return {
        ...state,
        unlockedCodexEntryIds: [...state.unlockedCodexEntryIds, action.entryId],
      };

    case 'UNLOCK_CODEX_ENTRIES': {
      if (action.entryIds.length === 0) return state;

      const next = [...state.unlockedCodexEntryIds];
      let changed = false;

      for (const entryId of action.entryIds) {
        if (!next.includes(entryId)) {
          next.push(entryId);
          changed = true;
        }
      }

      if (!changed) return state;
      return {
        ...state,
        unlockedCodexEntryIds: next,
      };
    }

    case 'ADJUST_HP': {
      const nextHp = Math.max(0, Math.min(state.maxHp, state.hp + action.value));
      const died =
        nextHp === 0 &&
        state.hp > 0 &&
        (state.gamePhase === 'gameplay' || state.gamePhase === 'worldmap');

      return {
        ...state,
        hp: nextHp,
        gamePhase: died ? 'gameover' : state.gamePhase,
      };
    }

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

    case 'ADD_COMPANION': {
      if (!isCompanionId(action.companion)) return state;
      if (state.activeCompanions.includes(action.companion)) return state;

      if (state.activeCompanions.length < MAX_ACTIVE_COMPANIONS) {
        return {
          ...state,
          activeCompanions: [...state.activeCompanions, action.companion],
        };
      }

      // If the party is full, drop the oldest companion to make room.
      return {
        ...state,
        activeCompanions: [...state.activeCompanions.slice(1), action.companion],
      };
    }

    case 'REMOVE_COMPANION':
      return {
        ...state,
        activeCompanions: state.activeCompanions.filter(
          (companionId) => companionId !== action.companion,
        ),
      };

    case 'APPLY_CONSEQUENCES':
      return applyConsequences(state, action.consequences);

    case 'RECORD_CHOICE':
      if (state.selectedChoiceIds.includes(action.choiceId)) {
        return state;
      }
      return {
        ...state,
        selectedChoiceIds: [...state.selectedChoiceIds, action.choiceId],
      };

    case 'SET_INK_STORY_STATE': {
      const next = {
        ...(state.inkStoryState ?? {}),
        [action.storyId]: action.stateJson,
      };

      return {
        ...state,
        inkStoryState: next,
      };
    }

    case 'START_QUEST':
      return startQuest(state, action.questId, action.initialStageId ?? null);

    case 'ADVANCE_QUEST_STAGE':
      return advanceQuestStage(state, action.questId, action.stageId);

    case 'COMPLETE_QUEST':
      return completeQuest(state, action.questId);

    default:
      return state;
  }
}