/**
 * Pillars of Eternity-style attribute layer.
 *
 * Attributes are broad character definitions (3-20, 10 = unremarkable human)
 * that gate conversation options and modulate combat/scripted outcomes.
 * Skills remain the trained, narrow competencies; attributes are innate.
 */

export type AttributeId =
  | 'might'
  | 'constitution'
  | 'dexterity'
  | 'perception'
  | 'intellect'
  | 'resolve';

export interface Attributes {
  might: number;
  constitution: number;
  dexterity: number;
  perception: number;
  intellect: number;
  resolve: number;
}

export const ATTRIBUTE_IDS: AttributeId[] = [
  'might',
  'constitution',
  'dexterity',
  'perception',
  'intellect',
  'resolve',
];

export function isAttributeId(value: string): value is AttributeId {
  return (ATTRIBUTE_IDS as string[]).includes(value);
}

export const ATTRIBUTE_MIN = 3;
export const ATTRIBUTE_MAX = 20;
export const ATTRIBUTE_BASE = 10;

/** Points available to spend during character creation. */
export const ATTRIBUTE_POINT_POOL = 15;

export interface AttributeMeta {
  id: AttributeId;
  label: string;
  short: string;
  blurb: string;
  /** What raising this attribute does mechanically. */
  effect: string;
}

export const ATTRIBUTE_META: Record<AttributeId, AttributeMeta> = {
  might: {
    id: 'might',
    label: 'Might',
    short: 'MIG',
    blurb: 'Physical and spiritual force — the weight behind a blow or a will.',
    effect: '+3% damage and healing done per point above 10.',
  },
  constitution: {
    id: 'constitution',
    label: 'Constitution',
    short: 'CON',
    blurb: 'Sturdiness, vitality, and the stubborn refusal to fall.',
    effect: '+5 maximum endurance per point above 10.',
  },
  dexterity: {
    id: 'dexterity',
    label: 'Dexterity',
    short: 'DEX',
    blurb: 'Speed, balance, and the economy of trained motion.',
    effect: '+3% action speed per point above 10.',
  },
  perception: {
    id: 'perception',
    label: 'Perception',
    short: 'PER',
    blurb: 'Awareness of detail — the tell, the tremor, the seam in a lie.',
    effect: '+1 accuracy and interrupt per point above 10.',
  },
  intellect: {
    id: 'intellect',
    label: 'Intellect',
    short: 'INT',
    blurb: 'Reasoning, memory, and the reach of the soul when it is spent.',
    effect: '+5% ability duration and area per point above 10.',
  },
  resolve: {
    id: 'resolve',
    label: 'Resolve',
    short: 'RES',
    blurb: 'Conviction under pressure; the part of a person that does not bend.',
    effect: '+1 deflection and concentration per point above 10.',
  },
};

export const baseAttributes: Attributes = {
  might: ATTRIBUTE_BASE,
  constitution: ATTRIBUTE_BASE,
  dexterity: ATTRIBUTE_BASE,
  perception: ATTRIBUTE_BASE,
  intellect: ATTRIBUTE_BASE,
  resolve: ATTRIBUTE_BASE,
};

export type BackgroundId =
  | 'FallenNoble'
  | 'Outlander'
  | 'Oracle'
  | 'Blacksmith';

/** Innate attribute spreads granted by a character's origin. */
export const BACKGROUND_ATTRIBUTES: Record<BackgroundId, Attributes> = {
  FallenNoble: {
    might: 9,
    constitution: 9,
    dexterity: 10,
    perception: 11,
    intellect: 12,
    resolve: 13,
  },
  Outlander: {
    might: 11,
    constitution: 12,
    dexterity: 13,
    perception: 12,
    intellect: 9,
    resolve: 9,
  },
  Oracle: {
    might: 8,
    constitution: 9,
    dexterity: 10,
    perception: 13,
    intellect: 14,
    resolve: 11,
  },
  Blacksmith: {
    might: 14,
    constitution: 13,
    dexterity: 10,
    perception: 10,
    intellect: 9,
    resolve: 10,
  },
};

export function getBackgroundAttributes(
  background: BackgroundId | null,
): Attributes {
  if (!background) return { ...baseAttributes };
  return { ...BACKGROUND_ATTRIBUTES[background] };
}

export function clampAttribute(value: number): number {
  return Math.max(ATTRIBUTE_MIN, Math.min(ATTRIBUTE_MAX, Math.round(value)));
}

/** Points spent relative to the innate spread. */
export function attributePointsSpent(
  current: Attributes,
  innate: Attributes,
): number {
  return ATTRIBUTE_IDS.reduce(
    (sum, id) => sum + Math.max(0, current[id] - innate[id]),
    0,
  );
}

/* ------------------------------------------------------------------ */
/* Derived values                                                      */
/* ------------------------------------------------------------------ */

/** Damage / healing multiplier from Might. */
export function mightDamageMultiplier(attributes: Attributes): number {
  return 1 + (attributes.might - ATTRIBUTE_BASE) * 0.03;
}

/** Bonus maximum endurance from Constitution. */
export function constitutionEnduranceBonus(attributes: Attributes): number {
  return (attributes.constitution - ATTRIBUTE_BASE) * 5;
}

/** Accuracy bonus from Perception. */
export function perceptionAccuracyBonus(attributes: Attributes): number {
  return attributes.perception - ATTRIBUTE_BASE;
}

/** Deflection bonus from Resolve. */
export function resolveDeflectionBonus(attributes: Attributes): number {
  return attributes.resolve - ATTRIBUTE_BASE;
}

/** Affliction / ability duration multiplier from Intellect. */
export function intellectDurationMultiplier(attributes: Attributes): number {
  return 1 + (attributes.intellect - ATTRIBUTE_BASE) * 0.05;
}

/** Action-speed multiplier from Dexterity (higher is faster). */
export function dexterityActionSpeed(attributes: Attributes): number {
  return 1 + (attributes.dexterity - ATTRIBUTE_BASE) * 0.03;
}

/** Short PoE-style inline tag, e.g. "Resolve 14". */
export function formatAttributeTag(id: AttributeId, value: number): string {
  return `${ATTRIBUTE_META[id].label} ${value}`;
}
