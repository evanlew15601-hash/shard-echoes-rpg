import React from 'react';
import { SceneBuilder } from './SceneBuilder';
import { getEmbervaleSceneDefinition } from '@/engine/narrative/sceneLoader';

/**
 * Generic renderer for Embervale scenes defined in YAML. It looks up the
 * SceneDefinition via the narrative engine loader and renders it using the
 * shared SceneBuilder component.
 *
 * If the scene is missing for some reason, we render a clear fallback UI
 * instead of returning null, so the player never sees a blank/black screen.
 */
interface EmbervaleYamlSceneProps {
  sceneId: string;
}

export function EmbervaleYamlScene({ sceneId }: EmbervaleYamlSceneProps) {
  const sceneDefinition = getEmbervaleSceneDefinition(sceneId);

  if (!sceneDefinition) {
    return (
      <div className="game-screen atmospheric-background floating-particles flex items-center justify-center">
        <div className="game-content">
          <div className="text-center space-y-4">
            <h2 className="heading-scene text-primary">Scene Missing</h2>
            <p className="body-dialogue text-muted-foreground">
              The scene "{sceneId}" could not be loaded from the Embervale YAML content.
            </p>
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                className="px-4 py-2 rounded-md border border-border/60 bg-card/80 text-sm font-fantasy hover:border-primary/60"
                onClick={() => {
                  window.location.reload();
                }}
              >
                Return to Main Menu
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <SceneBuilder sceneDefinition={sceneDefinition} />;
}