import React from 'react';
import { SceneBuilder } from './SceneBuilder';
import { getEmbervaleSceneDefinition } from '@/engine/narrative/sceneLoader';

interface EmbervaleYamlSceneProps {
  sceneId: string;
}

/**
 * Generic renderer for Embervale scenes defined in YAML. It looks up the
 * SceneDefinition via the narrative engine loader and renders it using the
 * shared SceneBuilder component. If the scene is missing, it renders nothing.
 */
export function EmbervaleYamlScene({ sceneId }: EmbervaleYamlSceneProps) {
  const sceneDefinition = getEmbervaleSceneDefinition(sceneId);

  if (!sceneDefinition) {
    return null;
  }

  return <SceneBuilder sceneDefinition={sceneDefinition} />;
}