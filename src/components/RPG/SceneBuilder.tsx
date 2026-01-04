import React from 'react';
import { GameState, useGame, Consequence } from './GameProvider';
import { AdvancedChoice, AdvancedChoiceBuilder, ChoiceEngine } from './ChoiceEngine';
import { DialogueSystem } from './DialogueSystem';
import { Card } from '@/components/ui/card';

// Scene Configuration Types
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

export interface ScenePhase {
  id: string;
  speaker: string;
  background?: string;
  text: string | ((state: GameState) => string);
  choices: AdvancedChoice[];
  onEnter?: (state: GameState) => Consequence[];
  onChoice?: (choiceId: string, state: GameState) => {
    consequences: Consequence[];
    nextPhase?: string;
    nextScene?: string;
  };
}

export interface SceneDefinition {
  config: SceneConfig;
  phases: ScenePhase[];
  initialPhase: string;
  onSceneEnter?: (state: GameState) => Consequence[];
  onSceneExit?: (state: GameState) => Consequence[];
}

// Scene Builder Component
interface SceneBuilderProps {
  sceneDefinition: SceneDefinition;
}

export function SceneBuilder({ sceneDefinition }: SceneBuilderProps) {
  const { state, dispatch } = useGame();
  const [currentPhase, setCurrentPhase] = React.useState(
    sceneDefinition.initialPhase
  );

  // Scene enter consequences – run once when the scene mounts
  React.useEffect(() => {
    if (sceneDefinition.onSceneEnter) {
      const consequences = sceneDefinition.onSceneEnter(state);
      if (consequences.length > 0) {
        dispatch({ type: 'APPLY_CONSEQUENCES', consequences });
      }
    }
  }, [sceneDefinition, state, dispatch]);

  // Phase enter consequences – run each time the phase id changes
  React.useEffect(() => {
    const phase = sceneDefinition.phases.find((p) => p.id === currentPhase);
    if (phase?.onEnter) {
      const consequences = phase.onEnter(state);
      if (consequences.length > 0) {
        dispatch({ type: 'APPLY_CONSEQUENCES', consequences });
      }
    }
  }, [currentPhase, sceneDefinition, state, dispatch]);

  const handleChoice = (choiceId: string) => {
    const phase = sceneDefinition.phases.find((p) => p.id === currentPhase);
    if (!phase) {
      console.error('[SceneBuilder] handleChoice missing phase', {
        choiceId,
        currentPhase,
        sceneId: sceneDefinition.config.id,
      });
      return;
    }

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
        dispatch({ type: 'APPLY_CONSEQUENCES', consequences: extraConsequences });
      }
    }

    if (!phase.onChoice) return;

    const result = phase.onChoice(choiceId, state);

    // Apply consequences from the scene definition
    if (result.consequences.length > 0) {
      dispatch({ type: 'APPLY_CONSEQUENCES', consequences: result.consequences });
    }

    // Handle phase transition
    if (result.nextPhase) {
      const exists = sceneDefinition.phases.some((p) => p.id === result.nextPhase);
      if (!exists) {
        console.error('[SceneBuilder] nextPhase is invalid', {
          nextPhase: result.nextPhase,
          sceneId: sceneDefinition.config.id,
        });
      } else {
        setCurrentPhase(result.nextPhase);
      }
    }

    // Handle scene transition
    if (result.nextScene) {
      // Mark current scene as completed
      dispatch({ type: 'COMPLETE_SCENE', scene: sceneDefinition.config.id });
      dispatch({ type: 'SET_SCENE', scene: result.nextScene });
    }
  };

  const currentPhaseData = sceneDefinition.phases.find(
    (p) => p.id === currentPhase
  );
  if (!currentPhaseData) {
    console.error('[SceneBuilder] currentPhaseData missing', {
      currentPhase,
      sceneId: sceneDefinition.config.id,
      phases: sceneDefinition.phases.map((p) => p.id),
    });
    return null;
  }

  // Process text (can be function or string)
  const text =
    typeof currentPhaseData.text === 'function'
      ? currentPhaseData.text(state)
      : currentPhaseData.text;
  
  // Filter and build choices
  const availableChoices = AdvancedChoiceBuilder.filterVisibleChoices(currentPhaseData.choices, state);
  
  // Get atmosphere classes
  const atmosphereClasses = getAtmosphereClasses(sceneDefinition.config.atmosphereType);
  
  return (
    <div className={`min-h-screen ${atmosphereClasses.background} relative overflow-hidden`}>
      
      {/* Dynamic Scene Background */}
      <div className="absolute inset-0">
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
      </div>
      
      {/* Atmospheric Overlays */}
      <div className={`absolute inset-0 ${atmosphereClasses.overlay}`} />
      <div className={atmosphereClasses.effects} />
      
      {/* Scene Description */}
      <div className="relative z-10 pt-24 pb-40 px-4">
        <div className="fantasy-border hover-mystical">
          <Card className="max-w-3xl mx-auto max-h-[calc(100vh-16rem)] overflow-y-auto bg-card/95 backdrop-blur-lg border-2 border-primary/30 shadow-deep mystical-glow">
            <div className="p-8 space-y-6">
              <div className="text-center space-y-4">
                <h1 className="text-4xl font-decorative font-bold cinematic-text animate-mystical-pulse">
                  {sceneDefinition.config.title}
                </h1>
                <div className="w-48 h-1 bg-gradient-mystical mx-auto rounded-full animate-glow-pulse" />
              </div>
              
              <div className="prose prose-invert max-w-none space-y-4">
                <p className="text-muted-foreground leading-relaxed font-prose text-lg">
                  {sceneDefinition.config.description}
                </p>
                <p className="text-accent/80 italic font-prose">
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
    operator
  }),
  
  createConsequence: (type: string, target: string, value: any, operator?: string): Consequence => ({
    type: type as any,
    target,
    value,
    operator: operator as any
  }),
  
  createSkillCheck: (skill: string, difficulty: number, successConsequences: Consequence[], failureConsequences: Consequence[]) => ({
    skill: skill as any,
    difficulty,
    successConsequences,
    failureConsequences
  })
};