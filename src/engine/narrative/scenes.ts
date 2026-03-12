import type { GameState, Consequence } from '@/engine/state/gameState';
import type { SceneChoice } from './choices';

/**
 * High-level configuration for a scene: title, background art, atmospheric
 * styling and flavor text. Pure data, UI-agnostic.
 */
export interface SceneConfig {
  id: string;
  title: string;
  backgroundImage: string;
  atmosphereType: 'mystical' | 'dark' | 'ancient' | 'corrupted' | 'peaceful';
  description: string;
  lore: string;
  statusIndicators: Array<{
    label: string;
    color: string;
    animation: string;
  }>;
}

/**
 * One phase within a scene – essentially a "page" of dialogue with its own
 * choices and optional enter/choice hooks.
 */
export interface ScenePhase {
  id: string;
  speaker: string;
  background?: string;
  text: string | ((state: GameState) => string);
  choices: SceneChoice[];
  onEnter?: (state: GameState) => Consequence[];
  onChoice?: (
    choiceId: string,
    state: GameState,
  ) => {
    consequences: Consequence[];
    nextPhase?: string;
    nextScene?: string;
  };
}

/**
 * Optional binding information for Ink-backed scenes.
 */
export interface InkSceneBinding {
  storyId: string;
  start?: string;
}

/**
 * Complete scene definition: config + phases + enter/exit behavior.
 */
export interface SceneDefinition {
  config: SceneConfig;
  phases: ScenePhase[];
  initialPhase: string;
  ink?: InkSceneBinding;
  onSceneEnter?: (state: GameState) => Consequence[];
  onSceneExit?: (state: GameState) => Consequence[];
}

/**
 * Generic, data-only scene model as loaded from YAML. This intentionally omits
 * any dynamic text or callbacks so that content can be authored declaratively.
 */
export interface YamlSceneChoice {
  id: string;
  text: string;
  type: SceneChoice['type'];
  description?: string;
  requirement?: unknown;
  requirements?: unknown[];
  skillCheck?: unknown;
  consequences?: Consequence[];
  nextPhase?: string;
  nextScene?: string;
}

export interface YamlScenePhase {
  id: string;
  speaker: string;
  background?: string;
  text: string;
  choices: YamlSceneChoice[];
}

export interface YamlSceneConfig {
  title: string;
  backgroundImage: string;
  atmosphereType: SceneConfig['atmosphereType'];
  description: string;
  lore: string;
  statusIndicators: SceneConfig['statusIndicators'];
}

export interface YamlSceneDefinition {
  id: string;
  config: YamlSceneConfig;
  ink?: InkSceneBinding;
  initialPhase?: string;
  phases?: YamlScenePhase[];
}