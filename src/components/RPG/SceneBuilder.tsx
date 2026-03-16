import React from 'react';
import { useGame } from './GameProvider';
import type { Consequence } from '@/engine/state/gameState';
import type { SceneDefinition } from '@/engine/narrative/scenes';
import {
  createSceneRuntime,
  getPhaseEnterConsequences,
  handleChoice as engineHandleChoice,
} from '@/engine/narrative/sceneEngine';
import { AdvancedChoiceBuilder, ChoiceEngine } from './ChoiceEngine';
import { DialogueSystem } from './DialogueSystem';
import { SceneFrame } from './SceneFrame';
import { formatCheck, rollSkillCheck } from '@/engine/rules/checks';
import { toast } from '@/components/ui/sonner';

// Re-export core scene types for existing imports in scene components.
export type { SceneDefinition } from '@/engine/narrative/scenes';

// Scene Builder Component
interface SceneBuilderProps {
  sceneDefinition: SceneDefinition;
}

export function SceneBuilder({ sceneDefinition }: SceneBuilderProps) {
  const { state, dispatch } = useGame();
  const [currentPhase, setCurrentPhase] = React.useState(
    sceneDefinition.initialPhase,
  );
  const processedPhaseIdsRef = React.useRef<Set<string>>(new Set());
  const loggedPhaseIdsRef = React.useRef<Set<string>>(new Set());

  React.useEffect(() => {
    // Apply scene enter consequences
    if (sceneDefinition.onSceneEnter) {
      const consequences = sceneDefinition.onSceneEnter(state);
      if (consequences.length > 0) {
        dispatch({ type: 'APPLY_CONSEQUENCES', consequences });
      }
    }
  }, []);
  
  const handleChoice = (choiceId: string) => {
    if (choiceId === '__fallback_restart') {
      // Reset local scene phase state so the player isn't trapped in an empty phase.
      setCurrentPhase(sceneDefinition.initialPhase);
      processedPhaseIdsRef.current = new Set();
      loggedPhaseIdsRef.current = new Set();
      return;
    }

    if (choiceId === '__fallback_menu') {
      dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' });
      return;
    }

    if (choiceId === '__fallback_worldmap') {
      dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
      return;
    }

    if (choiceId === '__fallback_thornwall') {
      dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
      return;
    }

    if (choiceId === '__fallback_back') {
      const prevScene = state.sceneHistory.length > 1
        ? state.sceneHistory[state.sceneHistory.length - 2]
        : null;
      if (prevScene && state.unlockedScenes.includes(prevScene)) {
        dispatch({ type: 'SET_SCENE', scene: prevScene });
      }
      return;
    }

    const phase = sceneDefinition.phases.find((p) => p.id === currentPhase);
    if (!phase) return;

    const selectedChoice = AdvancedChoiceBuilder.filterVisibleChoices(
      phase.choices,
      state,
    ).find((choice) => choice.id === choiceId);
    if (selectedChoice?.disabled) return;

    dispatch({
      type: 'APPEND_DIALOGUE_LOG',
      entries: [
        {
          kind: 'choice',
          sceneId: sceneDefinition.config.id,
          choiceId,
          text:
            selectedChoice?.text ??
            (choiceId === '__fallback_menu'
              ? 'Return to the main menu.'
              : choiceId === '__fallback_worldmap'
                ? 'Open the world map.'
                : choiceId === '__fallback_thornwall'
                  ? 'Return to Thornwall Charter Station.'
                  : choiceId === '__fallback_back'
                    ? 'Go back.'
                    : choiceId),
        },
      ],
    });

    // Use a stable, globally-unique key so choices can be tracked across revisits.
    const choiceKey = `${sceneDefinition.config.id}:${currentPhase}:${choiceId}`;
    const hasChosenBefore = state.selectedChoiceIds.includes(choiceKey);

    // Find the underlying AdvancedChoice definition for potential skill checks
    const baseChoice = phase.choices.find((c) => c.id === choiceId);

    // Resolve skill checks and apply one-shot consequences only on the first selection.
    if (!hasChosenBefore && baseChoice?.skillCheck) {
      const { skillCheck } = baseChoice;
      const skillValue = ChoiceEngine.getSkillBonus(skillCheck.skill, state);
      const skillLabel = capitalize(skillCheck.skill);
      const result = rollSkillCheck(skillValue, skillCheck.difficulty);

      const extraConsequences = result.success
        ? (skillCheck.successConsequences as Consequence[])
        : (skillCheck.failureConsequences as Consequence[]);

      toast(result.success ? 'Check succeeded' : 'Check failed', {
        description: formatCheck(result),
      });

      dispatch({
        type: 'APPEND_DIALOGUE_LOG',
        entries: [
          {
            kind: 'system',
            sceneId: sceneDefinition.config.id,
            text: `${skillLabel} check: ${formatCheck(result)} — ${
              result.success ? 'Success' : 'Failure'
            }`,
          },
        ],
      });

      if (extraConsequences.length > 0) {
        dispatch({
          type: 'APPLY_CONSEQUENCES',
          consequences: extraConsequences,
        });
      }
    }

    const runtime = {
      scene: sceneDefinition,
      currentPhaseId: currentPhase,
    };

    const result = engineHandleChoice(runtime, choiceId, state);

    if (!hasChosenBefore && result.consequences.length > 0) {
      dispatch({
        type: 'APPLY_CONSEQUENCES',
        consequences: result.consequences,
      });
    }

    // Record choice after applying any one-shot consequences.
    if (!hasChosenBefore) {
      dispatch({ type: 'RECORD_CHOICE', choiceId: choiceKey });
    }

    if (result.runtime.currentPhaseId !== currentPhase) {
      setCurrentPhase(result.runtime.currentPhaseId);
    }

    if (result.nextScene) {
      // Special handling for the world map, which is a game phase rather than a scene
      if (result.nextScene === 'worldmap') {
        dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' });
        return;
      }

      // For normal scene-to-scene transitions, unlock the target, mark this scene
      // complete, and move the player there.
      dispatch({
        type: 'UNLOCK_SCENE',
        scene: result.nextScene,
      });
      dispatch({
        type: 'COMPLETE_SCENE',
        scene: sceneDefinition.config.id,
      });
      dispatch({ type: 'SET_SCENE', scene: result.nextScene });
    }
  };
  
  const currentPhaseData = sceneDefinition.phases.find(
    (p) => p.id === currentPhase,
  );

  // Apply phase enter consequences via the engine helper, but only once per phase
  React.useEffect(() => {
    if (processedPhaseIdsRef.current.has(currentPhase)) {
      return;
    }
    processedPhaseIdsRef.current.add(currentPhase);

    const runtime = createSceneRuntime(sceneDefinition);
    const { consequences } = getPhaseEnterConsequences(
      { ...runtime, currentPhaseId: currentPhase },
      state,
    );
    if (consequences.length > 0) {
      dispatch({ type: 'APPLY_CONSEQUENCES', consequences });
    }
  }, [currentPhase, dispatch, sceneDefinition, state]);

  // Process text (can be function or string)
  const text =
    !currentPhaseData
      ? ''
      : typeof currentPhaseData.text === 'function'
        ? currentPhaseData.text(state)
        : currentPhaseData.text;

  // Save dialogue lines to the journal (once per scene+phase).
  React.useEffect(() => {
    if (!currentPhaseData) return;

    const key = `${sceneDefinition.config.id}:${currentPhase}`;
    if (loggedPhaseIdsRef.current.has(key)) return;
    loggedPhaseIdsRef.current.add(key);

    const phaseText =
      typeof currentPhaseData.text === 'function'
        ? currentPhaseData.text(state)
        : currentPhaseData.text;

    if (!phaseText) return;

    dispatch({
      type: 'APPEND_DIALOGUE_LOG',
      entries: [
        {
          kind: 'line',
          sceneId: sceneDefinition.config.id,
          speaker: currentPhaseData.speaker,
          text: phaseText,
          background: currentPhaseData.background,
        },
      ],
    });
  }, [currentPhase, currentPhaseData, dispatch, sceneDefinition.config.id, state]);
  
  // Filter and build choices
  const availableChoices = AdvancedChoiceBuilder.filterVisibleChoices(
    currentPhaseData?.choices ?? [],
    state,
  );

  const hasEnabledChoice = availableChoices.some((choice) => !choice.disabled);

  const fallbackChoices = React.useMemo(() => {
    if (availableChoices.length > 0 && hasEnabledChoice) return [];

    const fallback: any[] = [];

    fallback.push({
      id: '__fallback_restart',
      text: 'Restart this scene.',
      type: 'default',
    });

    if (state.storyFlags.worldMapUnlocked === true || state.storyFlags['tutorial-completed'] === true) {
      fallback.push({
        id: '__fallback_worldmap',
        text: 'Open the world map.',
        type: 'default',
      });
    }

    const prevScene = state.sceneHistory.length > 1
      ? state.sceneHistory[state.sceneHistory.length - 2]
      : null;
    if (prevScene && state.unlockedScenes.includes(prevScene) && prevScene !== state.currentScene) {
      fallback.push({
        id: '__fallback_back',
        text: 'Go back.',
        type: 'default',
      });
    }

    if (state.unlockedScenes.includes('thornwall-village') && state.currentScene !== 'thornwall-village') {
      fallback.push({
        id: '__fallback_thornwall',
        text: 'Return to Thornwall Charter Station.',
        type: 'default',
      });
    }

    fallback.push({
      id: '__fallback_menu',
      text: 'Return to the main menu.',
      type: 'default',
    });

    return fallback;
  }, [availableChoices.length, hasEnabledChoice, state.currentScene, state.sceneHistory, state.storyFlags, state.unlockedScenes]);

  const displayChoices =
    availableChoices.length === 0
      ? fallbackChoices
      : hasEnabledChoice
        ? availableChoices
        : [...availableChoices, ...fallbackChoices];

  return (
    <SceneFrame config={sceneDefinition.config}>
      <DialogueSystem
        speaker={currentPhaseData?.speaker ?? 'Narrator'}
        text={text || '...'}
        choices={displayChoices}
        background={currentPhaseData?.background}
        onChoice={handleChoice}
      />
    </SceneFrame>
  );
}

// Scene Definition Builder Utilities
function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const SceneUtils = {
  createChoiceRequirement: (type: string, value: any, operator?: string): any => ({
    type,
    value,
    operator,
  }),

  createConsequence: (
    type: string,
    target: string,
    value: any,
    operator?: string,
  ): Consequence => ({
    type: type as any,
    target,
    value,
    operator: operator as any,
  }),

  createSkillCheck: (
    skill: string,
    difficulty: number,
    successConsequences: Consequence[],
    failureConsequences: Consequence[],
  ) => ({
    skill: skill as any,
    difficulty,
    successConsequences,
    failureConsequences,
  }),
};