/** A function returning a float in [0, 1), compatible with `Math.random`. Injectable for tests. */
export type RandomSource = () => number;

/** Returns a new array with the items in random order (Fisher–Yates). Never mutates the input. */
export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

/** Returns a float in [min, max). */
export function randomBetween(
  min: number,
  max: number,
  random: RandomSource = Math.random,
): number {
  return min + random() * (max - min);
}
