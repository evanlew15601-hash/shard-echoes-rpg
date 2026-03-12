import React from 'react';
import { SceneBuilder } from './SceneBuilder';
import { InkSceneBuilder } from './InkSceneBuilder';
import { getEmbervaleSceneDefinition } from '@/engine/narrative/sceneLoader';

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
  const sceneDefinition = getEmbervaleSceneDefinition(sceneId);

  if (!sceneDefinition) {
    return null;
  }

  if (sceneDefinition.ink) {
    return <InkSceneBuilder sceneDefinition={sceneDefinition} />;
  }

  return <SceneBuilder sceneDefinition={sceneDefinition} />;
}