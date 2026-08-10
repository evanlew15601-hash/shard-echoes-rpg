import type { GameState, Skills, Equipment, Consequence, CompanionId, DialogueLogEntry } from './gameState';
import {
  adjustDisposition,
  type DispositionId,
} from '@/engine/rules/dispositions';
import {
  constitutionEnduranceBonus,
  getBackgroundAttributes,
} from '@/engine/rules/attributes';

import {
  initialState,
  FACTION_SCORE_KEYS,
  MAX_ACTIVE_COMPANIONS,
  isCompanionId,
} from './gameState';
import {
  advanceTime,
  clamp as clampWorld,
  initialWorldState,
  type Weather,
  type WorldState,
} from '@/engine/world/worldState';
import { applyConsequences } from '@/engine/narrative/consequences';
import {
  startQuest,
  advanceQuestStage,
  completeQuest,
} from '@/engine/narrative/quests';
import { codexEntryIds } from '@/game-content/embervale/codex/codexIds';

type DialogueLogEntryInput =
  | {
      kind: 'line';
      sceneId: string;
      speaker: string;
      text: string;
      background?: string;
    }
  | {
      kind: 'choice';
      sceneId: string;
      choiceId: string;
      text: string;
    }
  | {
      kind: 'system';
      sceneId: string;
      text: string;
    };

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
  | { type: 'ADJUST_COMPANION_APPROVAL'; companion: 'kael' | 'lyra' | 'thorn'; value: number }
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
  | { type: 'SET_ATTRIBUTES'; attributes: GameState['attributes'] }
  | { type: 'ADJUST_DISPOSITION'; disposition: DispositionId; value: number }
  | { type: 'ADJUST_SUPPLIES'; value: number }
  | { type: 'REST_AT_CAMP' }

  | { type: 'APPLY_CONSEQUENCES'; consequences: Consequence[] }
  | { type: 'RECORD_CHOICE'; choiceId: string }
  | { type: 'SET_INK_STORY_STATE'; storyId: string; stateJson: string }
  | { type: 'UNLOCK_CODEX_ENTRY'; entryId: string }
  | { type: 'UNLOCK_CODEX_ENTRIES'; entryIds: string[] }
  | { type: 'APPEND_DIALOGUE_LOG'; entries: DialogueLogEntryInput[] }
  | { type: 'CLEAR_DIALOGUE_LOG' }
  | { type: 'START_QUEST'; questId: string; initialStageId?: string | null }
  | { type: 'ADVANCE_QUEST_STAGE'; questId: string; stageId: string }
  | { type: 'COMPLETE_QUEST'; questId: string }
  | {
      type: 'APPLY_TRAVEL';
      travelMinutes: number;
      fatigue: number;
      weather: Weather;
      tensionDelta: number;
    }
  | { type: 'SET_WEATHER'; weather: Weather }
  | { type: 'ADJUST_TENSION'; value: number };

function appendDialogueLog(state: GameState, entries: DialogueLogEntryInput[]): GameState {
  if (entries.length === 0) return state;

  let nextSeq = state.dialogueLogSeq ?? 0;
  const appended: DialogueLogEntry[] = entries.map((entry) => {
    nextSeq += 1;
    return {
      ...(entry as any),
      id: `dlg_${nextSeq}`,
      seq: nextSeq,
    } as DialogueLogEntry;
  });

  const maxEntries = 600;
  const nextLog = [...(state.dialogueLog ?? []), ...appended];
  const trimmed = nextLog.length > maxEntries ? nextLog.slice(nextLog.length - maxEntries) : nextLog;

  return {
    ...state,
    dialogueLog: trimmed,
    dialogueLogSeq: nextSeq,
  };
}

function getCompanionName(companion: string): string {
  switch (companion) {
    case 'kael':
      return 'Kael';
    case 'lyra':
      return 'Lyra';
    case 'thorn':
      return 'Thorn';
    default:
      return companion;
  }
}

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
      // Also normalize companion arrays and derived numeric fields so older/malformed saves can't break the UI.
      const rawCompanions = Array.isArray((action.state as any).activeCompanions)
        ? ((action.state as any).activeCompanions as string[])
        : [];
      const sanitized = rawCompanions.filter(isCompanionId);
      const unique = Array.from(new Set(sanitized));

      const clamp = (value: unknown, min: number, max: number, fallback: number) => {
        if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
        return Math.max(min, Math.min(max, value));
      };

      const stateAny = action.state as any;

      const incomingWorld = stateAny.worldState as Partial<WorldState> | undefined;
      const normalizedWorld: WorldState = incomingWorld
        ? {
            day: clamp(incomingWorld.day, 1, Number.MAX_SAFE_INTEGER, initialWorldState.day),
            clockMinutes: clamp(incomingWorld.clockMinutes, 0, 1439, initialWorldState.clockMinutes),
            weather: (incomingWorld.weather ?? initialWorldState.weather) as Weather,
            tension: clamp(incomingWorld.tension, 0, 100, initialWorldState.tension),
          }
        : initialWorldState;

      const incomingAttributes = stateAny.attributes as
        | Partial<GameState['attributes']>
        | undefined;
      const normalizedAttributes = {
        ...getBackgroundAttributes(stateAny.background ?? null),
        ...(incomingAttributes ?? {}),
      } as GameState['attributes'];

      const normalizedDispositions = {
        ...initialState.dispositions,
        ...((stateAny.dispositions as GameState['dispositions']) ?? {}),
      };

      return {
        ...action.state,
        attributes: normalizedAttributes,
        dispositions: normalizedDispositions,
        campSupplies: clamp(stateAny.campSupplies, 0, 6, initialState.campSupplies),
        restCount: clamp(stateAny.restCount, 0, Number.MAX_SAFE_INTEGER, 0),
        activeCompanions: unique.slice(0, MAX_ACTIVE_COMPANIONS),
        companionKaelApproval: clamp(stateAny.companionKaelApproval, -100, 100, 0),
        companionLyraApproval: clamp(stateAny.companionLyraApproval, -100, 100, 0),
        companionThornApproval: clamp(stateAny.companionThornApproval, -100, 100, 0),
        dialogueLog: Array.isArray(stateAny.dialogueLog) ? stateAny.dialogueLog : [],
        dialogueLogSeq: clamp(stateAny.dialogueLogSeq, 0, Number.MAX_SAFE_INTEGER, 0),
        worldState: normalizedWorld,
      };

    }

    case 'SET_CHARACTER_BACKGROUND': {
      const attributes = getBackgroundAttributes(action.background);
      const maxHp = 100 + constitutionEnduranceBonus(attributes);
      return {
        ...state,
        background: action.background,
        attributes,
        maxHp,
        hp: maxHp,
      };
    }

    case 'SET_ATTRIBUTES': {
      const maxHp = 100 + constitutionEnduranceBonus(action.attributes);
      return {
        ...state,
        attributes: action.attributes,
        maxHp,
        hp: Math.min(state.hp === state.maxHp ? maxHp : state.hp, maxHp),
      };
    }

    case 'ADJUST_DISPOSITION':
      return {
        ...state,
        dispositions: adjustDisposition(
          state.dispositions,
          action.disposition,
          action.value,
        ),
      };

    case 'ADJUST_SUPPLIES':
      return {
        ...state,
        campSupplies: Math.max(0, Math.min(6, state.campSupplies + action.value)),
      };

    case 'REST_AT_CAMP': {
      if (state.campSupplies <= 0) return state;
      const world = state.worldState ?? initialWorldState;
      const { day, clockMinutes } = advanceTime(world, 8 * 60);
      return {
        ...state,
        campSupplies: state.campSupplies - 1,
        restCount: (state.restCount ?? 0) + 1,
        hp: state.maxHp,
        worldState: {
          ...world,
          day,
          clockMinutes,
          tension: clampWorld(world.tension - 8, 0, 100),
        },
      };
    }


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

    case 'ADJUST_COMPANION_APPROVAL': {
      const companionKey = `companion${
        action.companion.charAt(0).toUpperCase() + action.companion.slice(1)
      }Approval` as keyof GameState;

      const next = Math.max(
        -100,
        Math.min(100, (state[companionKey] as number) + action.value),
      );

      return appendDialogueLog(
        {
          ...state,
          [companionKey]: next,
        } as GameState,
        [
          {
            kind: 'system',
            sceneId: state.currentScene,
            text:
              action.value >= 0
                ? `${getCompanionName(action.companion)} approves (+${action.value})`
                : `${getCompanionName(action.companion)} disapproves (${action.value})`,
          },
        ],
      );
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

    case 'APPLY_CONSEQUENCES': {
      const nextState = applyConsequences(state, action.consequences);

      const approvalEntries: DialogueLogEntryInput[] = [];

      for (const consequence of action.consequences) {
        if (consequence.type !== 'approval') continue;
        if (!isCompanionId(consequence.target)) continue;

        const delta =
          consequence.operator === '+'
            ? (consequence.value as number)
            : consequence.operator === '-'
              ? -(consequence.value as number)
              : null;

        if (typeof delta === 'number' && delta !== 0) {
          approvalEntries.push({
            kind: 'system',
            sceneId: state.currentScene,
            text:
              delta > 0
                ? `${getCompanionName(consequence.target)} approves (+${delta})`
                : `${getCompanionName(consequence.target)} disapproves (${delta})`,
          });
        } else if (typeof consequence.value === 'number') {
          approvalEntries.push({
            kind: 'system',
            sceneId: state.currentScene,
            text: `${getCompanionName(consequence.target)} approval set to ${consequence.value}`,
          });
        }
      }

      return appendDialogueLog(nextState, approvalEntries);
    }

    case 'APPEND_DIALOGUE_LOG':
      return appendDialogueLog(state, action.entries);

    case 'CLEAR_DIALOGUE_LOG':
      return {
        ...state,
        dialogueLog: [],
        dialogueLogSeq: 0,
      };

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

    case 'APPLY_TRAVEL': {
      const world = state.worldState ?? initialWorldState;
      const { day, clockMinutes } = advanceTime(world, action.travelMinutes);
      const nextHp = Math.max(0, Math.min(state.maxHp, state.hp - Math.max(0, action.fatigue)));
      const died =
        nextHp === 0 &&
        state.hp > 0 &&
        (state.gamePhase === 'gameplay' || state.gamePhase === 'worldmap');
      return {
        ...state,
        hp: nextHp,
        gamePhase: died ? 'gameover' : state.gamePhase,
        worldState: {
          day,
          clockMinutes,
          weather: action.weather,
          tension: clampWorld(world.tension + action.tensionDelta, 0, 100),
        },
      };
    }

    case 'SET_WEATHER':
      return {
        ...state,
        worldState: { ...(state.worldState ?? initialWorldState), weather: action.weather },
      };

    case 'ADJUST_TENSION': {
      const world = state.worldState ?? initialWorldState;
      return {
        ...state,
        worldState: { ...world, tension: clampWorld(world.tension + action.value, 0, 100) },
      };
    }

    default:
      return state;
  }
}