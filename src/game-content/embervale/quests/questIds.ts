export const questIds = {
  VILLAGE_INVESTIGATION: 'village-investigation',
} as const;

export type QuestId = (typeof questIds)[keyof typeof questIds];