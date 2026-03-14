export const sceneIds = {
  PROLOGUE_AWAKENING: 'prologue-awakening',
  THE_WOUNDROOT: 'the-woundroot',
  THORNWALL_VILLAGE: 'thornwall-village',
  VILLAGE_QUEST: 'village-quest',
  SKILL_TRAINING: 'skill-training',
  TUTORIAL_ENDING: 'tutorial-ending',
  ACT1_OPENING: 'act1-opening',
  EMBERFORGE_RUINS: 'emberforge-ruins',
  HERMIT_CAVE: 'hermit-cave',
  NORTH_GATE: 'north-gate',
  COMPANION_KAEL: 'companion-kael',
  COMPANION_LYRA: 'companion-lyra',
} as const;

export type SceneId = (typeof sceneIds)[keyof typeof sceneIds];