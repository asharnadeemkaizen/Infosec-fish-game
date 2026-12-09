import { findBiteTarget } from '../logic/movement';
import { rankFor, type Rank } from '../logic/rank';
import { hasWon } from '../logic/report';
import { streakMultiplier } from '../logic/scoring';
import type { Email, FloatingEmail, GameState } from '../types';

const findEmail = (state: GameState, id: string | null | undefined): Email | null =>
  (id && state.emails.find((floating) => floating.email.id === id)?.email) || null;

export const selectHeldEmail = (state: GameState): Email | null => findEmail(state, state.heldId);

/** The email that was just answered, shown in the feedback dialog. */
export const selectAnsweredEmail = (state: GameState): Email | null =>
  findEmail(state, state.lastAnswer?.emailId);

/** Emails still swimming free (not answered, not in the fish's mouth). */
export const selectFreeEmails = (state: GameState): FloatingEmail[] =>
  state.emails.filter(
    (floating) =>
      floating.email.id !== state.heldId && !state.answeredIds.includes(floating.email.id),
  );

/**
 * The email a bite would catch right now, or `null` (also `null` while already holding one).
 * Drives both the BITE action and the in-range highlight, so what you see is what you get.
 */
export const selectBiteTargetId = (state: GameState): string | null =>
  state.phase === 'playing' && state.heldId === null
    ? findBiteTarget(state.emails, state.fish, new Set(state.answeredIds))
    : null;

export const selectEmailsLeft = (state: GameState): number =>
  state.emails.length - state.answeredIds.length;

export const selectIsDeckFinished = (state: GameState): boolean =>
  state.emails.length > 0 && state.answeredIds.length >= state.emails.length;

export const selectCanAnswer = (state: GameState): boolean =>
  state.phase === 'playing' && state.heldId !== null;

/** The streak multiplier the next correct answer will earn. */
export const selectNextMultiplier = (state: GameState): number => streakMultiplier(state.streak);

/** Correctly caught phishing emails ask the player to tag the red flags. */
export const selectNeedsClueTagging = (state: GameState): boolean =>
  state.phase === 'feedback' &&
  state.lastAnswer?.correct === true &&
  selectAnsweredEmail(state)?.isPhishing === true;

export const selectIsWin = (state: GameState): boolean => hasWon(state.lives, state.correctCount);

export const selectRank = (state: GameState): Rank =>
  rankFor(state.correctCount, state.emails.length, state.lives);

/** Which screen a phase belongs to; a change means a full screen transition. */
export type ScreenId = 'home' | 'tutorial' | 'play' | 'results';

export const screenForPhase = (phase: GameState['phase']): ScreenId => {
  switch (phase) {
    case 'splash':
      return 'home';
    case 'tutorial':
      return 'tutorial';
    case 'playing':
    case 'feedback':
      return 'play';
    case 'results':
      return 'results';
  }
};

export const selectIsHooked = (state: GameState): boolean =>
  state.phase === 'feedback' && state.lastAnswer?.correct === false;
