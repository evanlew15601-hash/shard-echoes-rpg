import React from 'react';
import { SceneBuilder } from './SceneBuilder';
import { InkSceneBuilder } from './InkSceneBuilder';
import { getEmbervaleSceneDefinition } from '@/engine/narrative/sceneLoader';
import { useGame } from './GameProvider';
import { Button } from '@/components/ui/button';

interface EmbervaleYamlSceneProps {
  sceneId: string;
}

/**
 * Generic renderer for Embervale scenes defined in YAML.
 *
 * - YAML-only scenes: rendered with SceneBuilder
 * - Ink-backed scenes: rendered with InkSceneBuilder
 */
export function EmbervaleYamlScene({ sceneId }: EmbervaleYamlSceneProps) {
  const { state, dispatch } = useGame();
  const sceneDefinition = getEmbervaleSceneDefinition(sceneId);

  if (!sceneDefinition) {
    const worldMapUnlocked =
      state.storyFlags.worldMapUnlocked === true ||
      state.storyFlags['tutorial-completed'] === true;

    const prevScene =
      state.sceneHistory.length > 1
        ? state.sceneHistory[state.sceneHistory.length - 2]
        : null;

    return (
      <div className="game-screen atmospheric-background floating-particles flex items-center justify-center">
        <div className="game-content">
          <div className="text-center space-y-4">
            <h2 className="heading-scene text-primary">Scene Not Found</h2>
            <p className="body-dialogue text-muted-foreground">
              The scene "{sceneId}" does not exist in the Embervale YAML registry.
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {worldMapUnlocked && (
                <Button
                  variant="outline"
                  onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'worldmap' })}
                >
                  Open World Map
                </Button>
              )}

              {prevScene && state.unlockedScenes.includes(prevScene) && (
                <Button
                  variant="outline"
                  onClick={() => dispatch({ type: 'SET_SCENE', scene: prevScene })}
                >
                  Go Back
                </Button>
              )}

              {state.unlockedScenes.includes('thornwall-village') && (
                <Button
                  variant="outline"
                  onClick={() => {
                    dispatch({ type: 'UNLOCK_SCENE', scene: 'thornwall-village' });
                    dispatch({ type: 'SET_SCENE', scene: 'thornwall-village' });
                  }}
                >
                  Return to Thornwall
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => dispatch({ type: 'SET_GAME_PHASE', phase: 'menu' })}
              >
                Main Menu
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sceneDefinition.ink) {
    return <InkSceneBuilder sceneDefinition={sceneDefinition} />;
  }

  return <SceneBuilder sceneDefinition={sceneDefinition} />;
}