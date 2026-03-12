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
    const phase = sceneDefinition.phases.find((p) => p.id === currentPhase);
    if (!phase) return;

    // Use a stable, globally-unique key so choices can be tracked across revisits.
    const choiceKey = `${sceneDefinition.config.id}:${currentPhase}:${choiceId}`;
    const hasChosenBefore = state.selectedChoiceIds.includes(choiceKey);

    // Find the underlying AdvancedChoice definition for potential skill checks
    const baseChoice = phase.choices.find((c) => c.id === choiceId);

    // Resolve skill checks and apply one-shot consequences only on the first selection.
    if (!hasChosenBefore && baseChoice?.skillCheck) {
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
  if (!currentPhaseData) return null;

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

  // Get atmosphere classes
  const atmosphereClasses = getAtmosphereClasses(sceneDefinition.config.atmosphereType);
  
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
            filter: 'blur(2px) contrast(1.3) saturate(1.2)'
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
      
      {/* Scene Description */}
      <div className="game-content pt-24 pb-32">
        <div className="fantasy-border hover-mystical">
          <Card className="card-scene max-w-3xl mx-auto">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="heading-scene cinematic-text">
                  {sceneDefinition.config.title}
                </h1>
                <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full" />
              </div>
              
              <div className="prose prose-invert max-w-none space-y-4">
                <p className="body-dialogue text-muted-foreground">
                  {sceneDefinition.config.description}
                </p>
                <p className="body-dialogue text-accent/80 italic">
                  {sceneDefinition.config.lore}
                </p>
              </div>
              
              {/* Dynamic Status Indicators */}
              <div className="flex justify-center space-x-8 pt-4 border-t border-border/30">
                {sceneDefinition.config.statusIndicators.map((indicator, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm font-fantasy">
                    <div className={`w-3 h-3 rounded-full ${indicator.color} ${indicator.animation}`} />
                    <span className={`${indicator.color.replace('bg-', 'text-')}/80`}>{indicator.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Dialogue System */}
      {availableChoices.length > 0 && (
        <DialogueSystem
          speaker={currentPhaseData.speaker}
          text={text}
          choices={availableChoices}
          background={currentPhaseData.background}
          onChoice={handleChoice}
        />
      )}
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