export const sceneIds = {
  PROLOGUE_AWAKENING: 'prologue-awakening',
  CRASH_SITE_RETURN: 'crash-site-return',
  THE_WOUNDROOT: 'the-woundroot',
  THORNWALL_VILLAGE: 'thornwall-village',
  VILLAGE_QUEST: 'village-quest',
  SKILL_TRAINING: 'skill-training',
  TUTORIAL_ENDING: 'tutorial-ending',
  ACT1_OPENING: 'act1-opening',
  ACT1_ROADBLOCK: 'act1-roadblock',
  ACT1_CROSSROADS: 'act1-crossroads',
  EMBERFORGE_RUINS: 'emberforge-ruins',
  HERMIT_CAVE: 'hermit-cave',
  NORTH_GATE: 'north-gate',
  COMPANION_KAEL: 'companion-kael',
  COMPANION_LYRA: 'companion-lyra',
  THORNWALL_INN: 'thornwall-inn',
  THORNWALL_FORGE: 'thornwall-forge',
  THORNWALL_GATEWATCH: 'thornwall-gatewatch',
  THORNWALL_RECKONING: 'thornwall-reckoning',
} as const;

export type SceneId = (typeof sceneIds)[keyof typeof sceneIds];