import { describe, expect, it } from 'vitest';
import { RULES } from '../config';
import { RED_FLAG_TIPS } from '../data/redFlags';
import type { SessionStats } from '../types';
import { buildPerformanceReport, hasWon } from './report';

const stats = (overrides: Partial<SessionStats> = {}): SessionStats => ({
  spottedFlags: [],
  missedFlags: [],
  falsePositives: 0,
  falseNegatives: 0,
  timeouts: 0,
  bestStreak: 0,
  ...overrides,
});

describe('hasWon', () => {
  it('needs lives left and enough correct answers', () => {
    expect(hasWon(1, RULES.correctAnswersToWin)).toBe(true);
    expect(hasWon(0, RULES.correctAnswersToWin)).toBe(false);
    expect(hasWon(2, RULES.correctAnswersToWin - 1)).toBe(false);
  });
});

describe('buildPerformanceReport', () => {
  it('praises a clean run', () => {
    const { strengths, improvements } = buildPerformanceReport(
      stats({ spottedFlags: ['Urgency', 'Urgency'], bestStreak: 4 }),
    );
    expect(strengths).toEqual([
      'Spotted urgency clues',
      'Caught every phishing email',
      'No false alarms on safe emails',
      'Finished before the clock ran out',
      'Best streak: 4',
    ]);
    expect(improvements).toEqual([]);
  });

  it('turns mistakes into de-duplicated tips', () => {
    const { strengths, improvements } = buildPerformanceReport(
      stats({
        missedFlags: ['Fake domain', 'Fake domain'],
        falsePositives: 1,
        falseNegatives: 1,
        timeouts: 1,
      }),
    );
    expect(strengths).toEqual([]);
    expect(improvements).toEqual([
      RED_FLAG_TIPS['Fake domain'],
      'Safe emails can look urgent: check sender and link before flagging',
      'Watch the clock: use Inspect only when needed',
    ]);
  });
});
