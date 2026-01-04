export const questIds = {
  VILLAGE_INVESTIGATION: 'village-investigation',
  WOUNDROOT_FORTRESS: 'woundroot-quest',
  HERMIT_WISDOM: 'hermit-quest',
  EMBERFORGE_RUINS: 'emberforge-quest',
  TRAINING_GROUNDS: 'training-quest',
} as const;

export type QuestId = (typeof questIds)[keyof typeof questIds];