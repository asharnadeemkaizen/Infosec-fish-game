import { describe, expect, it } from 'vitest';
import { RULES } from '../config';
import { isLowOnTime, pointsForCorrectAnswer, scoreClues, streakMultiplier } from './scoring';

describe('streakMultiplier', () => {
  it('starts at x1 and caps at the max multiplier', () => {
    expect([0, 1, 2, 3, 10].map(streakMultiplier)).toEqual([1, 2, 3, 3, 3]);
  });

  it('scales the points for a correct answer', () => {
    expect(pointsForCorrectAnswer(0)).toBe(RULES.pointsPerCorrectAnswer);
    expect(pointsForCorrectAnswer(5)).toBe(
      RULES.pointsPerCorrectAnswer * RULES.maxStreakMultiplier,
    );
  });
});

describe('scoreClues', () => {
  it('rewards correct clues and penalises wrong ones', () => {
    expect(scoreClues(['Urgency', 'Fake domain'], ['Urgency', 'Fake domain'])).toBe(10);
    expect(scoreClues(['Urgency', 'Impersonation'], ['Urgency'])).toBe(2);
  });

  it('never goes negative', () => {
    expect(scoreClues(['Impersonation', 'Money request'], ['Urgency'])).toBe(0);
    expect(scoreClues([], ['Urgency'])).toBe(0);
  });
});

describe('isLowOnTime', () => {
  it('flags the last third of the max time', () => {
    expect(isLowOnTime(RULES.maxTime / 3)).toBe(true);
    expect(isLowOnTime(RULES.maxTime / 3 + 1)).toBe(false);
  });
});
