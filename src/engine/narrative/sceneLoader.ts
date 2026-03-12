import { parse } from 'yaml';
import type { Consequence } from '@/engine/state/gameState';
import type {
  SceneDefinition,
  ScenePhase,
  SceneConfig,
  YamlSceneDefinition,
  YamlScenePhase,
  YamlSceneChoice,
} from './scenes';
import { checkAllRequirements } from './requirements';
import type { SceneChoice } from './choices';
import embervaleScenesYaml from '@/game-content/embervale/scenes/embervale-scenes.yaml?raw';
import { embervaleSceneBackgrounds } from '@/game-content/embervale/scenes/assets';

interface YamlSceneRoot {
  scenes: YamlSceneDefinition[];
}

/**
 * Build a SceneDefinition (with runtime hooks) from a YAML scene definition.
 * This keeps the engine wired to dynamic behavior while letting authors use
 * YAML for content.
 */
export function buildSceneDefinition(
  yamlDef: YamlSceneDefinition,
): SceneDefinition {
  const backgroundKey = yamlDef.config.backgroundImage;
  const resolvedBackground =
    embervaleSceneBackgrounds[backgroundKey] ?? backgroundKey;

  const config: SceneConfig = {
    id: yamlDef.id,
    title: yamlDef.config.title,
    backgroundImage: resolvedBackground,
    atmosphereType: yamlDef.config.atmosphereType,
    description: yamlDef.config.description,
    lore: yamlDef.config.lore,
    statusIndicators: yamlDef.config.statusIndicators,
  };

  // Ink-backed scenes can omit YAML phases and rely purely on Ink for dialogue.
  const yamlPhases = yamlDef.phases ?? [];

  const phases: ScenePhase[] = yamlPhases.map((phase: YamlScenePhase) => {
    const choices: SceneChoice[] = phase.choices.map(
      (choice: YamlSceneChoice): SceneChoice => {
        const requirementsArray =
          (choice.requirements as any[] | undefined) ??
          (choice.requirement ? [choice.requirement] : undefined);

        return {
          id: choice.id,
          text: choice.text,
          type: choice.type,
          description: choice.description,
          requirements: requirementsArray as any,
          skillCheck: choice.skillCheck as any,

          // Requirements should generally *lock* choices (with reasons shown in UI)
          // rather than hiding them entirely. This avoids dead-ends where a phase
          // has no visible options.
          isVisible: () => true,
          isEnabled: (state) =>
            checkAllRequirements(
              requirementsArray as any[] | undefined,
              state,
            ),
        };
      },
    );

    return {
      id: phase.id,
      speaker: phase.speaker,
      background: phase.background,
      text: phase.text,
      choices,
      onEnter: () => [],
      onChoice: (choiceId, _state) => {
        const choice = phase.choices.find((c) => c.id === choiceId);
        if (!choice) {
          return { consequences: [] };
        }

        const consequences: Consequence[] =
          (choice.consequences ?? []) as Consequence[];

        return {
          consequences,
          nextPhase: choice.nextPhase,
          nextScene: choice.nextScene,
        };
      },
    };
  });

  if (!yamlDef.ink && phases.length === 0) {
    throw new Error(
      `Invalid YAML scene "${yamlDef.id}": expected phases unless an ink binding is provided.`,
    );
  }

  return {
    config,
    phases,
    initialPhase:
      yamlDef.initialPhase ?? (phases[0]?.id ? phases[0].id : 'ink'),
    ink: yamlDef.ink,
  };
}

/**
 * Load all scenes defined in the Embervale YAML bundle and expose them by id.
 * This is a first step toward fully data-driven scenes; other regions can
 * follow the same pattern with their own YAML files.
 */
function buildEmbervaleSceneMap(): Record<string, SceneDefinition> {
  const data = parse(embervaleScenesYaml) as Partial<YamlSceneRoot>;

  if (!data || !Array.isArray(data.scenes)) {
    throw new Error(
      'Invalid Embervale scene YAML: expected a "scenes" array at the top level.',
    );
  }

  const map: Record<string, SceneDefinition> = {};

  for (const scene of data.scenes) {
    if (!scene.id) {
      throw new Error('Encountered a scene without an id in Embervale YAML.');
    }

    if (map[scene.id]) {
      throw new Error(`Duplicate scene id in Embervale YAML: "${scene.id}".`);
    }

    map[scene.id] = buildSceneDefinition(scene);
  }

  return map;
}

export const embervaleScenes: Record<string, SceneDefinition> =
  buildEmbervaleSceneMap();

export function getEmbervaleSceneDefinition(
  sceneId: string,
): SceneDefinition | undefined {
  return embervaleScenes[sceneId];
}