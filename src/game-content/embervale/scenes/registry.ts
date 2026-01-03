import type React from 'react';
import { sceneIds, type SceneId } from '@/game-content/embervale/ids/sceneIds';
import { EmberforgeRuins } from '@/components/RPG/scenes/EmberforgeRuins';
import { HermitCave } from '@/components/RPG/scenes/HermitCave';

export type EmbervaleSceneComponentMap = Partial<
  Record<SceneId, React.ComponentType>
>;

export const embervaleSceneComponents: EmbervaleSceneComponentMap = {
  [sceneIds.EMBERFORGE_RUINS]: EmberforgeRuins,
  [sceneIds.HERMIT_CAVE]: HermitCave,
};

export function getEmbervaleSceneComponent(
  sceneId: string,
): React.ComponentType | undefined {
  const mapping = embervaleSceneComponents as Record<
    string,
    React.ComponentType | undefined
  >;
  return mapping[sceneId];
}