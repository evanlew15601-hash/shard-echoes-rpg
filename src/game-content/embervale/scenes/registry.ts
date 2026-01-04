import type React from 'react';
import { sceneIds, type SceneId } from '@/game-content/embervale/ids/sceneIds';
import { PrologueAwakening } from '@/components/RPG/scenes/PrologueAwakening';
import { TheWoundroot } from '@/components/RPG/scenes/TheWoundroot';
import { ThornwallVillage } from '@/components/RPG/scenes/ThornwallVillage';
import { VillageQuest } from '@/components/RPG/scenes/VillageQuest';
import { SkillTraining } from '@/components/RPG/scenes/SkillTraining';
import { TutorialEnding } from '@/components/RPG/scenes/TutorialEnding';
import { EmberforgeRuins } from '@/components/RPG/scenes/EmberforgeRuins';
import { HermitCave } from '@/components/RPG/scenes/HermitCave';
import { NorthGate } from '@/components/RPG/scenes/NorthGate';
import { CompanionKael } from '@/components/RPG/scenes/CompanionKael';
import { CompanionLyra } from '@/components/RPG/scenes/CompanionLyra';

export type EmbervaleSceneComponentMap = Partial<
  Record<SceneId, React.ComponentType>
>;

export const embervaleSceneComponents: EmbervaleSceneComponentMap = {
  [sceneIds.PROLOGUE_AWAKENING]: PrologueAwakening,
  [sceneIds.THE_WOUNDROOT]: TheWoundroot,
  [sceneIds.THORNWALL_VILLAGE]: ThornwallVillage,
  [sceneIds.VILLAGE_QUEST]: VillageQuest,
  [sceneIds.SKILL_TRAINING]: SkillTraining,
  [sceneIds.TUTORIAL_ENDING]: TutorialEnding,
  [sceneIds.EMBERFORGE_RUINS]: EmberforgeRuins,
  [sceneIds.HERMIT_CAVE]: HermitCave,
  [sceneIds.NORTH_GATE]: NorthGate,
  [sceneIds.COMPANION_KAEL]: CompanionKael,
  [sceneIds.COMPANION_LYRA]: CompanionLyra,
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