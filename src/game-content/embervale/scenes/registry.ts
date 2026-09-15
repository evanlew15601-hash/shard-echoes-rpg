import React from 'react';
import { sceneIds, type SceneId } from '@/game-content/embervale/ids/sceneIds';
import { TheWoundroot } from '@/components/RPG/scenes/TheWoundroot';
import { SkillTraining } from '@/components/RPG/scenes/SkillTraining';
import { EmberforgeRuins } from '@/components/RPG/scenes/EmberforgeRuins';
import { HermitCave } from '@/components/RPG/scenes/HermitCave';
import { EmbervaleYamlScene } from '@/components/RPG/EmbervaleYamlScene';

export type EmbervaleSceneComponentMap = Partial<
  Record<SceneId, React.ComponentType>
>;

// Lightweight wrapper components that render YAML-driven scenes via the
// generic EmbervaleYamlScene + SceneBuilder pipeline.
const PrologueAwakeningYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.PROLOGUE_AWAKENING,
  });

const CrashSiteReturnYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.CRASH_SITE_RETURN,
  });

const ThornwallVillageYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.THORNWALL_VILLAGE,
  });

const VillageQuestYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.VILLAGE_QUEST,
  });

const NorthGateYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.NORTH_GATE,
  });

const TutorialEndingYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.TUTORIAL_ENDING,
  });

const Act1OpeningYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.ACT1_OPENING,
  });

const Act1RoadblockYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.ACT1_ROADBLOCK,
  });

const Act1CrossroadsYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.ACT1_CROSSROADS,
  });

const CompanionKaelYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.COMPANION_KAEL,
  });

const CompanionLyraYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.COMPANION_LYRA,
  });

const ThornwallInnYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.THORNWALL_INN,
  });

const ThornwallForgeYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.THORNWALL_FORGE,
  });

const ThornwallGatewatchYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.THORNWALL_GATEWATCH,
  });

const ThornwallReckoningYaml: React.ComponentType = () =>
  React.createElement(EmbervaleYamlScene, {
    sceneId: sceneIds.THORNWALL_RECKONING,
  });

export const embervaleSceneComponents: EmbervaleSceneComponentMap = {
  // YAML-driven scenes
  [sceneIds.PROLOGUE_AWAKENING]: PrologueAwakeningYaml,
  [sceneIds.CRASH_SITE_RETURN]: CrashSiteReturnYaml,
  [sceneIds.THORNWALL_VILLAGE]: ThornwallVillageYaml,
  [sceneIds.VILLAGE_QUEST]: VillageQuestYaml,
  [sceneIds.NORTH_GATE]: NorthGateYaml,
  [sceneIds.TUTORIAL_ENDING]: TutorialEndingYaml,
  [sceneIds.ACT1_OPENING]: Act1OpeningYaml,
  [sceneIds.ACT1_ROADBLOCK]: Act1RoadblockYaml,
  [sceneIds.ACT1_CROSSROADS]: Act1CrossroadsYaml,
  [sceneIds.COMPANION_KAEL]: CompanionKaelYaml,
  [sceneIds.COMPANION_LYRA]: CompanionLyraYaml,
  [sceneIds.THORNWALL_INN]: ThornwallInnYaml,
  [sceneIds.THORNWALL_FORGE]: ThornwallForgeYaml,
  [sceneIds.THORNWALL_GATEWATCH]: ThornwallGatewatchYaml,
  [sceneIds.THORNWALL_RECKONING]: ThornwallReckoningYaml,

  // Existing TSX scenes that are not yet migrated to YAML
  [sceneIds.THE_WOUNDROOT]: TheWoundroot,
  [sceneIds.SKILL_TRAINING]: SkillTraining,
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