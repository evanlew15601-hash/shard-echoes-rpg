export type Rng = () => number;

export function rollDie(sides: number, rng: Rng = Math.random): number {
  return Math.floor(rng() * sides) + 1;
}

export function rollD20(rng: Rng = Math.random): number {
  return rollDie(20, rng);
}
