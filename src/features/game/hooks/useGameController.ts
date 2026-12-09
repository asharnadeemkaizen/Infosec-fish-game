import { useEffect, useMemo, useReducer, useRef } from 'react';
import type { Vector } from '@/lib/geometry';
import { EMAIL_POOL } from '../data/emails';
import { buildDeck, scatterEmails } from '../logic/deck';
import { readRecentEmailIds, rememberEmailIds } from './recentEmails';
import { gameReducer, initialGameState, type GameAction } from '../state/gameReducer';
import { screenForPhase } from '../state/selectors';
import type { GameState, RedFlag } from '../types';

export interface GameActions {
  openTutorial: () => void;
  start: () => void;
  goHome: () => void;
  tick: (dt: number, direction: Vector) => void;
  swimTo: (target: Vector) => void;
  bite: () => void;
  inspect: () => void;
  answer: (isPhishing: boolean) => void;
  toggleClue: (flag: RedFlag) => void;
  lockClues: () => void;
  continueGame: () => void;
}

/** Plays the current screen's exit animation, then calls `done`. */
export type ScreenExit = (done: () => void) => void;

/**
 * Owns the game state and exposes intent-named actions so components never build raw actions.
 * When a player action would change screens, `exitScreen` gets to animate the old screen
 * out before the state changes. Actions arriving mid-exit are ignored (no double starts).
 */
export function useGameController(exitScreen?: ScreenExit): {
  state: GameState;
  actions: GameActions;
} {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const stateRef = useRef(state);
  const exitRef = useRef(exitScreen);
  const leavingRef = useRef(false);

  useEffect(() => {
    stateRef.current = state;
    exitRef.current = exitScreen;
  });

  const actions = useMemo<GameActions>(() => {
    const send = (action: GameAction) => {
      if (leavingRef.current) return;
      const current = stateRef.current;
      const next = gameReducer(current, action);
      const exit = exitRef.current;
      if (!exit || screenForPhase(next.phase) === screenForPhase(current.phase)) {
        dispatch(action);
        return;
      }
      leavingRef.current = true;
      exit(() => {
        leavingRef.current = false;
        dispatch(action);
      });
    };

    return {
      openTutorial: () => send({ type: 'OPEN_TUTORIAL' }),
      start: () => {
        // Prefer emails the player hasn't seen in the last couple of rounds.
        const deck = buildDeck(EMAIL_POOL, Math.random, readRecentEmailIds());
        rememberEmailIds(deck.map((email) => email.id));
        send({ type: 'START', emails: scatterEmails(deck) });
      },
      goHome: () => send({ type: 'GO_HOME' }),
      // Ticks never animate an exit: a timeout jumps straight to the results reveal.
      tick: (dt, direction) => dispatch({ type: 'TICK', dt, direction, random: Math.random }),
      swimTo: (target) => dispatch({ type: 'SWIM_TO', target }),
      bite: () => dispatch({ type: 'BITE' }),
      inspect: () => dispatch({ type: 'INSPECT' }),
      answer: (isPhishing) => dispatch({ type: 'ANSWER', isPhishing }),
      toggleClue: (flag) => dispatch({ type: 'TOGGLE_CLUE', flag }),
      lockClues: () => dispatch({ type: 'LOCK_CLUES' }),
      continueGame: () => send({ type: 'CONTINUE' }),
    };
  }, []);

  return { state, actions };
}
