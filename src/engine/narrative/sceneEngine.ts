import type { GameState, Consequence } from '@/engine/state/gameState';
import type { SceneDefinition, ScenePhase } from '@/engine/narrative/scenes';

export interface SceneRuntime {
  scene: SceneDefinition;
  currentPhaseId: string;
}

/**
 * Create an initial SceneRuntime from a SceneDefinition.
 */
export function createSceneRuntime(scene: SceneDefinition): SceneRuntime {
  return {
    scene,
    currentPhaseId: scene.initialPhase,
  };
}

/**
 * Look up the current phase for a given runtime.
 */
export function getCurrentPhase(runtime: SceneRuntime): ScenePhase | undefined {
  return runtime.scene.phases.find(
    (phase) => phase.id === runtime.currentPhaseId,
  );
}

/**
 * Apply any onEnter hook for the current phase and return its consequences.
 * This does not modify state; it just returns the consequences to be applied
 * by the caller (typically via the reducer).
 */
export function getPhaseEnterConsequences(
  runtime: SceneRuntime,
  state: GameState,
): { consequences: Consequence[] } {
  const phase = getCurrentPhase(runtime);
  if (!phase || !phase.onEnter) {
    return { consequences: [] };
  }

  const consequences = phase.onEnter(state) || [];
  return { consequences };
}

/**
 * Handle a choice within the current phase. This evaluates the phase's
 * onChoice handler (if present) and computes the next runtime and any
 * consequences and nextScene value it returns.
 *
 * Note: skill checks are handled at a higher level (e.g. in the UI via
 * ChoiceEngine) and their consequences should be applied separately.
 */
export function handleChoice(
  runtime: SceneRuntime,
  choiceId: string,
  state: GameState,
): {
  runtime: SceneRuntime;
  consequences: Consequence[];
  nextScene?: string;
} {
  const phase = getCurrentPhase(runtime);
  if (!phase || !phase.onChoice) {
    return { runtime, consequences: [] };
  }

  const result = phase.onChoice(choiceId, state);
  const consequences = result.consequences || [];

  const nextPhaseId = result.nextPhase ?? runtime.currentPhaseId;
  const nextRuntime: SceneRuntime = {
    scene: runtime.scene,
    currentPhaseId: nextPhaseId,
  };

  return {
    runtime: nextRuntime,
    consequences,
    nextScene: result.nextScene,
  };
}