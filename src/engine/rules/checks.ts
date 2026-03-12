import { rollD20, type Rng } from './dice';

export type SkillCheckResult = {
  roll: number;
  modifier: number;
  total: number;
  dc: number;
  success: boolean;
  nat20: boolean;
  nat1: boolean;
};

/**
 * Convert a 0-100 skill score into a CRPG-like d20 modifier.
 *
 * 10 => +0, 20 => +1, 30 => +2, ...
 */
export function skillScoreToModifier(score: number): number {
  return Math.floor((score - 10) / 10);
}

/**
 * Back-compat bridge: existing content uses 0-100 "difficulty" values.
 * Treat values > 30 as legacy percentile-style difficulties and map them to
 * a d20 DC range.
 */
export function normalizeDc(dcOrLegacyDifficulty: number): number {
  if (dcOrLegacyDifficulty <= 0) return 5;
  if (dcOrLegacyDifficulty <= 30) return Math.round(dcOrLegacyDifficulty);

  // 50 -> 15, 70 -> 19, 90 -> 23
  return Math.max(5, Math.min(25, Math.round(5 + dcOrLegacyDifficulty / 5)));
}

export function rollSkillCheck(
  skillScore: number,
  dcOrLegacyDifficulty: number,
  rng: Rng = Math.random,
): SkillCheckResult {
  const roll = rollD20(rng);
  const modifier = skillScoreToModifier(skillScore);
  const dc = normalizeDc(dcOrLegacyDifficulty);

  const total = roll + modifier;
  const nat20 = roll === 20;
  const nat1 = roll === 1;
  const success = nat20 ? true : nat1 ? false : total >= dc;

  return {
    roll,
    modifier,
    total,
    dc,
    success,
    nat20,
    nat1,
  };
}

export function formatCheck(result: SkillCheckResult): string {
  const modLabel = result.modifier >= 0 ? `+${result.modifier}` : `${result.modifier}`;
  return `d20 ${result.roll} ${modLabel} = ${result.total} vs DC ${result.dc}`;
}

export function estimateSuccessChance(modifier: number, dc: number): number {
  // Success on d20: roll + mod >= dc => roll >= dc - mod
  const needed = dc - modifier;
  if (needed <= 1) return 0.95;
  if (needed > 20) return 0.05;

  // Nat 1 always fails, nat 20 always succeeds
  const successes = 21 - needed;
  const raw = successes / 20;
  return Math.max(0.05, Math.min(0.95, raw));
}
