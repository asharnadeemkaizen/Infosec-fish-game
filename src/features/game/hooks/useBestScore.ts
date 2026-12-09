import { useSyncExternalStore } from 'react';
import type { RankGrade } from '../logic/rank';

export interface BestScore {
  readonly score: number;
  readonly grade: RankGrade;
}

const STORAGE_KEY = 'phish-or-fish:best';
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: BestScore | null } = { raw: null, value: null };

export function readBestScore(): BestScore | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage blocked (private mode, sandboxed iframe)
  }
  if (raw === cached.raw) return cached.value;
  let value: BestScore | null = null;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'score' in parsed &&
      'grade' in parsed &&
      typeof parsed.score === 'number' &&
      typeof parsed.grade === 'string'
    ) {
      value = { score: parsed.score, grade: parsed.grade as RankGrade };
    }
  } catch {
    value = null;
  }
  cached = { raw, value };
  return value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Saves a finished round if it beats the stored best. Returns true for a new record. */
export function recordBestScore(next: BestScore): boolean {
  const best = readBestScore();
  if (best && best.score >= next.score) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

/** The player's best round on this device, or null (always null during server rendering). */
export function useBestScore(): BestScore | null {
  return useSyncExternalStore(subscribe, readBestScore, () => null);
}
