import type { GameState } from '@/engine/state/gameState';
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
): { consequences: any[] } {
  const phase = getCurrentPhase(runtime);
  if (!phase || !phase.onEnter) {
    return { consequences: [] };
  }

  const consequences = phase.onEnter(state) || [];
  return { consequences };
}