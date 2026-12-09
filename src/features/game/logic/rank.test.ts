import { describe, expect, it } from 'vitest';
import { rankFor } from './rank';

describe('rankFor', () => {
  it.each([
    [10, 10, 2, 'S'],
    [9, 10, 1, 'A'],
    [7, 10, 1, 'B'],
    [8, 10, 0, 'C'],
    [5, 10, 0, 'C'],
    [2, 10, 0, 'D'],
  ] as const)('%i/%i correct with %i lives is %s', (correct, total, lives, grade) => {
    expect(rankFor(correct, total, lives).grade).toBe(grade);
  });

  it('never awards S for an empty round', () => {
    expect(rankFor(0, 0, 2).grade).toBe('D');
  });
});
