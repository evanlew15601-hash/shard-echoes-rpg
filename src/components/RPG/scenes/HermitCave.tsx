import React from 'react';
import { questIds } from '@/game-content/embervale/quests/questIds';
import { useGame } from '../GameProvider';
import { EmbervaleYamlScene } from '../EmbervaleYamlScene';

export function HermitCave() {
  const { state, dispatch } = useGame();

  // Start the Hermit's Wisdom quest when the hermit quest is marked as started
  React.useEffect(() => {
    if (
      state.storyFlags.hermitQuestStarted === true &&
      !state.quests.active.some((q) => q.questId === questIds.HERMIT_WISDOM) &&
      !state.quests.completed.includes(questIds.HERMIT_WISDOM)
    ) {
      dispatch({
        type: 'START_QUEST',
        questId: questIds.HERMIT_WISDOM,
        initialStageId: 'briefing',
      });
    }
  }, [
    state.storyFlags.hermitQuestStarted,
    state.quests.active,
    state.quests.completed,
    dispatch,
  ]);

  // Mark the Hermit's Wisdom quest as completed when the flag is set
  React.useEffect(() => {
    if (
      state.storyFlags.hermitQuestComplete === true &&
      !state.quests.completed.includes(questIds.HERMIT_WISDOM)
    ) {
      dispatch({
        type: 'ADVANCE_QUEST_STAGE',
        questId: questIds.HERMIT_WISDOM,
        stageId: 'resolution',
      });
      dispatch({
        type: 'COMPLETE_QUEST',
        questId: questIds.HERMIT_WISDOM,
      });
    }
  }, [state.storyFlags.hermitQuestComplete, state.quests.completed, dispatch]);

  return <EmbervaleYamlScene sceneId="hermit-cave" />;
}