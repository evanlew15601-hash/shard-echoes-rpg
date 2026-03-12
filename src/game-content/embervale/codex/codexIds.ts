export const codexEntryIds = {
  CONCORD: 'concord',
  CONCORD_HALL: 'concord-hall',

  WARDS: 'wards',
  WARD_SHARDS: 'ward-shards',

  THE_TRIAD: 'the-triad',
  IRON_PACT: 'iron-pact',
  VERDANT_COURT: 'verdant-court',
  EMBER_THRONE: 'ember-throne',

  SUNDERING_ECHO: 'sundering-echo',

  EMBERGUARD: 'emberguard',
  SCALED_CHOIR: 'scaled-choir',
  VOIDWALKERS: 'voidwalkers',
} as const;

export type CodexEntryId = (typeof codexEntryIds)[keyof typeof codexEntryIds];
