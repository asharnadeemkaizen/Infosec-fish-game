import { DECK } from '../config';

const STORAGE_KEY = 'phish-or-fish:recent';

/** Ids of emails shown in the last few rounds, newest first. Empty if storage is unavailable. */
export function readRecentEmailIds(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return new Set(
      Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [],
    );
  } catch {
    return new Set();
  }
}

/** Remembers a round's emails so the next rounds prefer ones the player hasn't seen. */
export function rememberEmailIds(ids: readonly string[]): void {
  try {
    const older = [...readRecentEmailIds()].filter((id) => !ids.includes(id));
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...ids, ...older].slice(0, DECK.recentMemory)),
    );
  } catch {
    // Storage blocked (private mode, sandboxed iframe): rounds are still random, just not tracked.
  }
}
