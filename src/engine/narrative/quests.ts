import type { GameState, QuestState, QuestProgress } from '@/engine/state/gameState';

export type QuestStatus = 'inactive' | 'active' | 'completed';

/**
 * Get quest progress for a specific quest ID, if it exists in the state.
 */
export function getQuestProgress(
  state: GameState,
  questId: string,
): QuestProgress | undefined {
  return (
    state.quests.active.find((q) => q.questId === questId) ||
    undefined
  );
}

/**
 * Start a quest if it is not already active or completed. Returns a new
 * GameState with the quest added to the active list.
 */
export function startQuest(
  state: GameState,
  questId: string,
  initialStageId: string | null = null,
): GameState {
  const alreadyActive = state.quests.active.some(
    (q) => q.questId === questId,
  );
  const alreadyCompleted = state.quests.completed.includes(questId);

  if (alreadyActive || alreadyCompleted) {
    return state;
  }

  const progress: QuestProgress = {
    questId,
    status: 'active',
    currentStageId: initialStageId,
    completedStageIds: [],
  };

  const quests: QuestState = {
    active: [...state.quests.active, progress],
    completed: state.quests.completed.slice(),
  };

  return {
    ...state,
    quests,
  };
}

/**
 * Mark a quest as completed. This moves it from the active list to the
 * completed list if present.
 */
export function completeQuest(state: GameState, questId: string): GameState {
  const activeWithout = state.quests.active.filter(
    (q) => q.questId !== questId,
  );

  const completed = state.quests.completed.includes(questId)
    ? state.quests.completed.slice()
    : [...state.quests.completed, questId];

  const quests: QuestState = {
    active: activeWithout,
    completed,
  };

  return {
    ...state,
    quests,
  };
}

/**
 * Advance a quest to a specific stage. If the quest is not active yet, it
 * will be started with this stage. The stage is added to completedStageIds
 * if it wasn't already there.
 */
export function advanceQuestStage(
  state: GameState,
  questId: string,
  nextStageId: string,
): GameState {
  const existing = state.quests.active.find((q) => q.questId === questId);

  if (!existing) {
    return startQuest(state, questId, nextStageId);
  }

  const completedStageIds = existing.completedStageIds.includes(nextStageId)
    ? existing.completedStageIds
    : [...existing.completedStageIds, nextStageId];

  const updated: QuestProgress = {
    ...existing,
    currentStageId: nextStageId,
    completedStageIds,
  };

  const active = state.quests.active.map((q) =>
    q.questId === questId ? updated : q,
  );

  const quests: QuestState = {
    active,
    completed: state.quests.completed.slice(),
  };

  return {
    ...state,
    quests,
  };
}