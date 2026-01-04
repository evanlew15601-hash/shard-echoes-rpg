import type {
  GameState,
  Skills,
  ChoiceRequirement,
  Consequence,
} from '@/engine/state/gameState';

/**
 * Skill check definition for scene choices. Central engine representation
 * shared between scenes and the choice system.
 */
export interface SceneSkillCheck {
  skill: keyof Skills;
  difficulty: number;
  successConsequences: Consequence[];
  failureConsequences: Consequence[];
}

/**
 * Core scene choice model used by the narrative engine. The UI builds on top
 * of this for presentation, and higher-level helpers (like AdvancedChoiceBuilder)
 * can consume it directly.
 */
export interface SceneChoice {
  id: string;
  text: string;
  type: 'combat' | 'charm' | 'insight' | 'stealth' | 'shard' | 'default';
  requirements?: ChoiceRequirement[];
  skillCheck?: SceneSkillCheck;
  description?: string;
  isVisible?: (state: GameState) => boolean;
  isEnabled?: (state: GameState) => boolean;
}