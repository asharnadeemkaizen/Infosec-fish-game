import { RULES } from '../config';
import type { RedFlag } from '../types';

/** x1 with no streak, rising by one per consecutive correct answer up to the cap. */
export function streakMultiplier(streak: number): number {
  return Math.min(1 + streak, RULES.maxStreakMultiplier);
}

export function pointsForCorrectAnswer(streak: number): number {
  return RULES.pointsPerCorrectAnswer * streakMultiplier(streak);
}

/** Points for tagging clues: reward each real red flag, penalise each wrong guess, never negative. */
export function scoreClues(selected: readonly RedFlag[], actual: readonly RedFlag[]): number {
  const total = selected.reduce(
    (sum, flag) => sum + (actual.includes(flag) ? RULES.clueHitPoints : -RULES.clueMissPenalty),
    0,
  );
  return Math.max(total, 0);
}

export function isLowOnTime(timeLeft: number): boolean {
  return timeLeft <= RULES.maxTime * RULES.lowTimeRatio;
}
