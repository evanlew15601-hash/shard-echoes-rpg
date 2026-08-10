/**
 * Pillars of Eternity-style afflictions.
 *
 * Afflictions are named, timed status effects that suppress specific
 * defences or actions instead of just shaving numbers. Each has an
 * inspiration-style counterpart used by the party's own abilities.
 */

export type AfflictionId =
  | 'staggered'
  | 'dazed'
  | 'sickened'
  | 'weakened'
  | 'hobbled'
  | 'frightened'
  | 'blinded';

export type InspirationId = 'steadfast' | 'strong' | 'quick' | 'acute';

export interface AfflictionMeta {
  id: AfflictionId;
  label: string;
  description: string;
  /** Flat penalty to the victim's defence value. */
  deflectionPenalty: number;
  /** Flat penalty to the victim's accuracy. */
  accuracyPenalty: number;
  /** Fractional damage penalty applied to the victim's attacks. */
  damagePenalty: number;
  /** Attribute that resists this affliction. */
  resistedBy: 'might' | 'constitution' | 'dexterity' | 'perception' | 'intellect' | 'resolve';
  tone: 'physical' | 'mental' | 'arcane';
}

export const AFFLICTIONS: Record<AfflictionId, AfflictionMeta> = {
  staggered: {
    id: 'staggered',
    label: 'Staggered',
    description: 'Footing broken. Defence falters until they recover stance.',
    deflectionPenalty: 2,
    accuracyPenalty: 0,
    damagePenalty: 0,
    resistedBy: 'might',
    tone: 'physical',
  },
  dazed: {
    id: 'dazed',
    label: 'Dazed',
    description: 'Thoughts smear. Reactions arrive a beat too late.',
    deflectionPenalty: 1,
    accuracyPenalty: 3,
    damagePenalty: 0,
    resistedBy: 'resolve',
    tone: 'mental',
  },
  sickened: {
    id: 'sickened',
    label: 'Sickened',
    description: 'A sour churn in the gut robs strikes of their weight.',
    deflectionPenalty: 1,
    accuracyPenalty: 2,
    damagePenalty: 0.15,
    resistedBy: 'constitution',
    tone: 'physical',
  },
  weakened: {
    id: 'weakened',
    label: 'Weakened',
    description: 'Muscle answers slowly; every blow lands soft.',
    deflectionPenalty: 0,
    accuracyPenalty: 2,
    damagePenalty: 0.3,
    resistedBy: 'might',
    tone: 'physical',
  },
  hobbled: {
    id: 'hobbled',
    label: 'Hobbled',
    description: 'Movement is short and graceless. Easy to pin.',
    deflectionPenalty: 3,
    accuracyPenalty: 0,
    damagePenalty: 0,
    resistedBy: 'dexterity',
    tone: 'physical',
  },
  frightened: {
    id: 'frightened',
    label: 'Frightened',
    description: 'Fear crowds the mind and shortens the arm.',
    deflectionPenalty: 1,
    accuracyPenalty: 4,
    damagePenalty: 0.1,
    resistedBy: 'resolve',
    tone: 'mental',
  },
  blinded: {
    id: 'blinded',
    label: 'Blinded',
    description: 'The world goes to smoke and guesswork.',
    deflectionPenalty: 4,
    accuracyPenalty: 5,
    damagePenalty: 0,
    resistedBy: 'perception',
    tone: 'arcane',
  },
};

export const INSPIRATIONS: Record<
  InspirationId,
  { id: InspirationId; label: string; description: string; counters: AfflictionId }
> = {
  steadfast: {
    id: 'steadfast',
    label: 'Steadfast',
    description: 'Unshakeable. Fear and confusion find no purchase.',
    counters: 'frightened',
  },
  strong: {
    id: 'strong',
    label: 'Strong',
    description: 'Blows land with full force again.',
    counters: 'weakened',
  },
  quick: {
    id: 'quick',
    label: 'Quick',
    description: 'Footwork sharpens; strikes come faster.',
    counters: 'hobbled',
  },
  acute: {
    id: 'acute',
    label: 'Acute',
    description: 'The senses cut clean through the noise.',
    counters: 'blinded',
  },
};

export interface ActiveAffliction {
  id: AfflictionId;
  rounds: number;
}

export function addAffliction(
  list: ActiveAffliction[],
  id: AfflictionId,
  rounds: number,
): ActiveAffliction[] {
  const existing = list.find((a) => a.id === id);
  if (existing) {
    return list.map((a) =>
      a.id === id ? { ...a, rounds: Math.max(a.rounds, rounds) } : a,
    );
  }
  return [...list, { id, rounds }];
}

export function tickAfflictions(list: ActiveAffliction[]): ActiveAffliction[] {
  return list
    .map((a) => ({ ...a, rounds: a.rounds - 1 }))
    .filter((a) => a.rounds > 0);
}

export function afflictionDeflectionPenalty(list: ActiveAffliction[]): number {
  return list.reduce((sum, a) => sum + AFFLICTIONS[a.id].deflectionPenalty, 0);
}

export function afflictionAccuracyPenalty(list: ActiveAffliction[]): number {
  return list.reduce((sum, a) => sum + AFFLICTIONS[a.id].accuracyPenalty, 0);
}

export function afflictionDamageMultiplier(list: ActiveAffliction[]): number {
  const penalty = list.reduce(
    (sum, a) => sum + AFFLICTIONS[a.id].damagePenalty,
    0,
  );
  return Math.max(0.35, 1 - penalty);
}
