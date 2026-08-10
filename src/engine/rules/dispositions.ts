/**
 * Pillars of Eternity-style dispositions.
 *
 * Dispositions are not morality. They are a record of *how* the player tends
 * to act, accumulated silently through conversation. NPCs and factions react
 * to ranks, and some conversation options open only to a strong disposition.
 */

export type DispositionId =
  | 'benevolent'
  | 'cruel'
  | 'clever'
  | 'honest'
  | 'deceptive'
  | 'stoic'
  | 'passionate'
  | 'rational'
  | 'aggressive'
  | 'diplomatic';

export type Dispositions = Record<DispositionId, number>;

export const DISPOSITION_IDS: DispositionId[] = [
  'benevolent',
  'cruel',
  'clever',
  'honest',
  'deceptive',
  'stoic',
  'passionate',
  'rational',
  'aggressive',
  'diplomatic',
];

export const DISPOSITION_META: Record<
  DispositionId,
  { label: string; blurb: string; opposite?: DispositionId }
> = {
  benevolent: {
    label: 'Benevolent',
    blurb: 'You spend yourself on people who cannot repay you.',
    opposite: 'cruel',
  },
  cruel: {
    label: 'Cruel',
    blurb: 'You take pleasure, or at least utility, in another\u2019s suffering.',
    opposite: 'benevolent',
  },
  clever: {
    label: 'Clever',
    blurb: 'You prefer the answer nobody else thought to look for.',
  },
  honest: {
    label: 'Honest',
    blurb: 'You say the true thing, even when it costs you.',
    opposite: 'deceptive',
  },
  deceptive: {
    label: 'Deceptive',
    blurb: 'Truth is a tool, and you keep it in the bag with the others.',
    opposite: 'honest',
  },
  stoic: {
    label: 'Stoic',
    blurb: 'You do not flinch, and you do not explain.',
    opposite: 'passionate',
  },
  passionate: {
    label: 'Passionate',
    blurb: 'You feel loudly, and let others feel it with you.',
    opposite: 'stoic',
  },
  rational: {
    label: 'Rational',
    blurb: 'You weigh consequence before sentiment.',
  },
  aggressive: {
    label: 'Aggressive',
    blurb: 'You lead with the threat and see who blinks.',
    opposite: 'diplomatic',
  },
  diplomatic: {
    label: 'Diplomatic',
    blurb: 'You look for the seam where both sides can stand.',
    opposite: 'aggressive',
  },
};

export const initialDispositions: Dispositions = DISPOSITION_IDS.reduce(
  (acc, id) => {
    acc[id] = 0;
    return acc;
  },
  {} as Dispositions,
);

export const DISPOSITION_RANK_THRESHOLDS = [2, 5, 9, 14];
export const DISPOSITION_RANK_LABELS = [
  'None',
  'Minor',
  'Notable',
  'Considerable',
  'Great',
];

export function dispositionRank(value: number): number {
  let rank = 0;
  for (const threshold of DISPOSITION_RANK_THRESHOLDS) {
    if (value >= threshold) rank += 1;
  }
  return rank;
}

export function dispositionRankLabel(value: number): string {
  return DISPOSITION_RANK_LABELS[dispositionRank(value)];
}

export function isDispositionId(value: string): value is DispositionId {
  return (DISPOSITION_IDS as string[]).includes(value);
}

/**
 * Raising a disposition erodes its opposite, so a character cannot be equally
 * honest and deceptive.
 */
export function adjustDisposition(
  dispositions: Dispositions,
  id: DispositionId,
  delta: number,
): Dispositions {
  const next: Dispositions = { ...dispositions };
  next[id] = Math.max(0, Math.min(20, (next[id] ?? 0) + delta));

  const opposite = DISPOSITION_META[id].opposite;
  if (opposite && delta > 0) {
    next[opposite] = Math.max(0, (next[opposite] ?? 0) - Math.ceil(delta / 2));
  }

  return next;
}
