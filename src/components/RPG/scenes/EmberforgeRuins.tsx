import React from 'react';
import { useGame } from '../GameProvider';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';
import { questIds } from '@/game-content/embervale/quests/questIds';

export function EmberforgeRuins() {
  const { state, dispatch } = useGame();

  // Start Emberforge Ruins quest when the quest is marked as started
  React.useEffect(() => {
    if (
      state.storyFlags.emberforgeQuestStarted === true &&
      !state.quests.active.some((q) => q.questId === questIds.EMBERFORGE_RUINS) &&
      !state.quests.completed.includes(questIds.EMBERFORGE_RUINS)
    ) {
      dispatch({
        type: 'START_QUEST',
        questId: questIds.EMBERFORGE_RUINS,
        initialStageId: 'investigation',
      });
    }
  }, [
    state.storyFlags.emberforgeQuestStarted,
    state.quests.active,
    state.quests.completed,
    dispatch,
  ]);

  // Complete Emberforge Ruins quest when the completion flag is set
  React.useEffect(() => {
    if (
      state.storyFlags.emberforgeQuestComplete === true &&
      !state.quests.completed.includes(questIds.EMBERFORGE_RUINS)
    ) {
      dispatch({
        type: 'ADVANCE_QUEST_STAGE',
        questId: questIds.EMBERFORGE_RUINS,
        stageId: 'resolution',
      });
      dispatch({
        type: 'COMPLETE_QUEST',
        questId: questIds.EMBERFORGE_RUINS,
      });
    }
  }, [state.storyFlags.emberforgeQuestComplete, state.quests.completed, dispatch]);

  return <EmbervaleYamlScene sceneId="emberforge-ruins" />;
}