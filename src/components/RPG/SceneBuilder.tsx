import React from 'react';
import { useGame } from './GameProvider';
import type { GameState, Consequence } from '@/engine/state/gameState';
import type { SceneDefinition, SceneConfig } from '@/engine/narrative/scenes';
import {
  createSceneRuntime,
  getPhaseEnterConsequences,
  handleChoice as engineHandleChoice,
} from '@/engine/narrative/sceneEngine';
import { AdvancedChoiceBuilder, ChoiceEngine } from './ChoiceEngine';
import { DialogueSystem } from './DialogueSystem';
import { Card } from '@/components/ui/card';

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
    // Engine-level safety net: if we ever present a synthetic fallback choice,
    // handle it here so the player can always recover from a bad scene state.
    if (choiceId === '__fallback-return-village') {
      dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
      return;
    }

    const phase = sceneDefinition.phases.find((p) => p.id === currentPhase);
    if (!phase) return;

    // Find the underlying AdvancedChoice definition for potential skill checks
    const baseChoice = phase.choices.find((c) => c.id === choiceId);

    // Resolve skill checks, if any
    if (baseChoice?.skillCheck) {
      const { skillCheck } = baseChoice;
      const skillValue = ChoiceEngine.getSkillBonus(skillCheck.skill, state);
      const roll = Math.random() * 100;
      const success = roll + skillValue >= skillCheck.difficulty;
      const extraConsequences = success
        ? (skillCheck.successConsequences as Consequence[])
        : (skillCheck.failureConsequences as Consequence[]);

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

    if (result.consequences.length > 0) {
      dispatch({
        type: 'APPLY_CONSEQUENCES',
        consequences: result.consequences,
      });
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

  // If a phase id is missing or misconfigured, fail gracefully instead of
  // showing a blank screen. This gives the player a way to recover.
  if (!currentPhaseData) {
    return (
      <div className="game-screen atmospheric-background floating-particles">
        <div className="game-background">
          <div className="absolute inset-0 bg-gradient-to-b from-destructive/10 via-background/30 to-background/95" />
        </div>
        <div className="game-vignette" />
        <div className="game-letterbox" />

        <div className="game-content pt-24 pb-32">
          <div className="fantasy-border hover-mystical">
            <Card className="card-scene max-w-3xl mx-auto border-destructive/40">
              <div className="p-6 space-y-4 text-center">
                <h2 className="heading-scene text-destructive">
                  Scene Error
                </h2>
                <p className="body-ui text-muted-foreground">
                  Something went wrong while loading this scene. You can safely
                  return to Thornwall Village and continue playing.
                </p>
                <div className="flex justify-center gap-4 pt-4">
                  <button
                    type="button"
                    className="px-4 py-2 rounded-md border border-border/60 bg-card/80 text-sm font-fantasy hover:border-primary/60"
                    onClick={() => {
                      dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
                      dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
                    }}
                  >
                    Return to Thornwall Village
                  </button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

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
  const text = typeof currentPhaseData.text === 'function' 
    ? currentPhaseData.text(state)
    : currentPhaseData.text;
  
  // Filter and build choices
  const availableChoices = AdvancedChoiceBuilder.filterVisibleChoices(
    currentPhaseData.choices,
    state,
  );

  // If, for any reason, all narrative choices are filtered out (e.g. due to
  // misconfigured requirements or flags), provide a safe fallback so the
  // player is never left on an empty/black screen with no options.
  const hasRealChoices = availableChoices.length > 0;
  const safeChoices = hasRealChoices
    ? availableChoices
    : [
        {
          id: '__fallback-return-village',
          text: 'Return to Thornwall Village',
          type: 'default' as const,
          disabled: false,
          description:
            'Continue your journey from Thornwall Village. This option appears because this scene currently has no available choices.',
        },
      ];

  // Get atmosphere classes
  const atmosphereClasses = getAtmosphereClasses(
    sceneDefinition.config.atmosphereType,
  );

  return (
    <div className={`game-screen ${atmosphereClasses.background}`}>
      {/* Dynamic Scene Background */}
      <div className="game-background">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 parallax-layer-1 pixel-perfect"
          style={{ backgroundImage: `url(${sceneDefinition.config.backgroundImage})` }}
        />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 parallax-layer-2"
          style={{
            backgroundImage: `url(${sceneDefinition.config.backgroundImage})`,
            filter: 'blur(2px) contrast(1.3) saturate(1.2)',
          }}
        />
        {/* Atmospheric Overlays */}
        <div className={`absolute inset-0 ${atmosphereClasses.overlay}`} />
        {atmosphereClasses.effects && (
          <div className={atmosphereClasses.effects} />
        )}
      </div>

      {/* Cinematic framing */}
      <div className="game-vignette" />
      <div className="game-letterbox" />

      {/* Compact scene header (small overlay instead of a full middle card) */}
      <div className="game-content pt-20 pb-28">
        <div className="max-w-4xl mx-auto flex flex-col gap-2 text-center pointer-events-none">
          <h1 className="heading-scene cinematic-text">
            {sceneDefinition.config.title}
          </h1>
          {sceneDefinition.config.statusIndicators?.length ? (
            <div className="flex flex-wrap justify-center gap-3 text-xs font-fantasy mt-1">
              {sceneDefinition.config.statusIndicators.map((indicator, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-background/70 border border-border/50"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${indicator.color} ${indicator.animation}`}
                  />
                  <span
                    className={`${indicator.color.replace('bg-', 'text-')}/80`}
                  >
                    {indicator.label}
                  </span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Dialogue System – primary place where narrative text and options live */}
      <DialogueSystem
        speaker={currentPhaseData.speaker}
        text={text}
        choices={safeChoices}
        background={currentPhaseData.background}
        onChoice={handleChoice}
      />
    </div>
  );
}

// Atmosphere Configuration
function getAtmosphereClasses(type: SceneConfig['atmosphereType']) {
  switch (type) {
    case 'mystical':
      return {
        background: 'atmospheric-background floating-particles mystical-orbs',
        overlay: 'bg-gradient-to-b from-primary/15 via-background/20 to-background/90',
        effects: 'mystical-mist'
      };
    case 'dark':
      return {
        background: 'atmospheric-background floating-particles',
        overlay: 'bg-gradient-to-b from-destructive/20 via-background/30 to-background/90',
        effects: 'ember-sparks'
      };
    case 'ancient':
      return {
        background: 'atmospheric-background floating-particles mystical-orbs',
        overlay: 'bg-gradient-to-b from-accent/15 via-background/25 to-background/90',
        effects: 'mystical-mist'
      };
    case 'corrupted':
      return {
        background: 'atmospheric-background floating-particles',
        overlay: 'bg-gradient-to-b from-destructive/25 via-muted/20 to-background/85',
        effects: 'ember-sparks'
      };
    case 'peaceful':
      return {
        background: 'atmospheric-background floating-particles mystical-orbs',
        overlay: 'bg-gradient-to-b from-primary/10 via-background/15 to-background/85',
        effects: 'mystical-mist'
      };
    default:
      return {
        background: 'atmospheric-background floating-particles',
        overlay: 'bg-gradient-to-b from-background/20 via-background/40 to-background/90',
        effects: ''
      };
  }
}

// Scene Definition Builder Utilities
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