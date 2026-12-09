import { RULES } from '../config';
import { RED_FLAG_TIPS } from '../data/redFlags';
import type { SessionStats } from '../types';

export interface PerformanceReport {
  readonly strengths: string[];
  readonly improvements: string[];
}

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];

export function hasWon(lives: number, correctCount: number): boolean {
  return lives > 0 && correctCount >= RULES.correctAnswersToWin;
}

/** Turns a session's stats into the strengths and tips shown on the results screen. */
export function buildPerformanceReport(stats: SessionStats): PerformanceReport {
  const strengths = unique(stats.spottedFlags).map((flag) => `Spotted ${flag.toLowerCase()} clues`);
  if (stats.falseNegatives === 0) strengths.push('Caught every phishing email');
  if (stats.falsePositives === 0) strengths.push('No false alarms on safe emails');
  if (stats.timeouts === 0) strengths.push('Finished before the clock ran out');
  if (stats.bestStreak >= 2) strengths.push(`Best streak: ${stats.bestStreak}`);

  const improvements = unique(stats.missedFlags).map((flag) => RED_FLAG_TIPS[flag]);
  if (stats.falsePositives > 0) {
    improvements.push('Safe emails can look urgent: check sender and link before flagging');
  }
  if (stats.timeouts > 0) {
    improvements.push('Watch the clock: use Inspect only when needed');
  }

  return { strengths, improvements };
}
