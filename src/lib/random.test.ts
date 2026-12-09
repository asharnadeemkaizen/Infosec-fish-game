import { describe, expect, it } from 'vitest';
import { seededRandom } from '@/test/seededRandom';
import { randomBetween, shuffle } from './random';

describe('shuffle', () => {
  it('returns a permutation without mutating the input', () => {
    const input = [1, 2, 3, 4, 5, 6] as const;
    const result = shuffle(input, seededRandom(1));

    expect(result).toHaveLength(input.length);
    expect([...result].sort()).toEqual([...input]);
    expect(input).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('is deterministic for a given random source', () => {
    expect(shuffle([1, 2, 3, 4, 5], seededRandom(7))).toEqual(
      shuffle([1, 2, 3, 4, 5], seededRandom(7)),
    );
  });
});

describe('randomBetween', () => {
  it('maps the random source onto the range', () => {
    expect(randomBetween(10, 20, () => 0)).toBe(10);
    expect(randomBetween(10, 20, () => 0.5)).toBe(15);
  });
});
