import type { Vector } from '@/lib/geometry';
import type { RandomSource } from '@/lib/random';
import { FISH_START, MOVEMENT, RULES } from '../config';
import { driftEmail, faceTowards, mouthPosition, setSwimTarget, stepFish } from '../logic/movement';
import { pointsForCorrectAnswer, scoreClues, streakMultiplier } from '../logic/scoring';
import type { FloatingEmail, GameState, RedFlag, SessionStats } from '../types';
import {
  selectAnsweredEmail,
  selectBiteTargetId,
  selectHeldEmail,
  selectIsDeckFinished,
  selectNeedsClueTagging,
} from './selectors';

export type GameAction =
  | { type: 'OPEN_TUTORIAL' }
  | { type: 'GO_HOME' }
  | { type: 'START'; emails: readonly FloatingEmail[] }
  | { type: 'TICK'; dt: number; direction: Vector; random: RandomSource }
  | { type: 'SWIM_TO'; target: Vector }
  | { type: 'BITE' }
  | { type: 'INSPECT' }
  | { type: 'ANSWER'; isPhishing: boolean }
  | { type: 'TOGGLE_CLUE'; flag: RedFlag }
  | { type: 'LOCK_CLUES' }
  | { type: 'CONTINUE' };

const EMPTY_STATS: SessionStats = {
  spottedFlags: [],
  missedFlags: [],
  falsePositives: 0,
  falseNegatives: 0,
  timeouts: 0,
  bestStreak: 0,
};

export const initialGameState: GameState = {
  phase: 'splash',
  emails: [],
  answeredIds: [],
  answerLog: [],
  heldId: null,
  fish: { position: FISH_START, facing: 'left', target: null },
  timeLeft: RULES.startingTime,
  score: 0,
  lives: RULES.startingLives,
  correctCount: 0,
  streak: 0,
  inspected: false,
  lastAnswer: null,
  clues: { selected: [], bonus: null },
  stats: EMPTY_STATS,
};

function tick(state: GameState, dt: number, direction: Vector, random: RandomSource): GameState {
  const timeLeft = Math.max(0, state.timeLeft - dt);
  if (timeLeft === 0) {
    return {
      ...state,
      timeLeft,
      heldId: null,
      phase: 'results',
      stats: { ...state.stats, timeouts: state.stats.timeouts + 1 },
    };
  }

  const frozen = new Set([...state.answeredIds, ...(state.heldId ? [state.heldId] : [])]);
  return {
    ...state,
    timeLeft,
    fish: stepFish(state.fish, direction, dt),
    emails: state.emails.map((floating) =>
      frozen.has(floating.email.id) ? floating : driftEmail(floating, dt, random),
    ),
  };
}

function bite(state: GameState): GameState {
  // Spit the held email back out in front of the fish.
  if (state.heldId) {
    const heldId = state.heldId;
    const mouth = mouthPosition(state.fish);
    return {
      ...state,
      heldId: null,
      inspected: false,
      emails: state.emails.map((floating) =>
        floating.email.id === heldId ? { ...floating, position: mouth } : floating,
      ),
    };
  }

  const targetId = selectBiteTargetId(state);
  const target = state.emails.find((floating) => floating.email.id === targetId);
  if (!target) return state;

  return {
    ...state,
    heldId: target.email.id,
    inspected: false,
    fish: faceTowards(state.fish, target.position),
  };
}

function answer(state: GameState, isPhishing: boolean): GameState {
  const email = selectHeldEmail(state);
  if (!email) return state;

  const correct = isPhishing === email.isPhishing;
  const base: GameState = {
    ...state,
    phase: 'feedback',
    heldId: null,
    answeredIds: [...state.answeredIds, email.id],
    answerLog: [...state.answerLog, { emailId: email.id, correct }],
    lastAnswer: { emailId: email.id, correct, multiplier: streakMultiplier(state.streak) },
    clues: { selected: [], bonus: null },
  };

  if (correct) {
    const streak = state.streak + 1;
    return {
      ...base,
      score: state.score + pointsForCorrectAnswer(state.streak),
      timeLeft: Math.min(RULES.maxTime, state.timeLeft + RULES.correctAnswerTimeBonus),
      correctCount: state.correctCount + 1,
      streak,
      stats: { ...state.stats, bestStreak: Math.max(state.stats.bestStreak, streak) },
    };
  }

  return {
    ...base,
    lives: state.lives - 1,
    streak: 0,
    stats: {
      ...state.stats,
      falseNegatives: state.stats.falseNegatives + (email.isPhishing ? 1 : 0),
      falsePositives: state.stats.falsePositives + (email.isPhishing ? 0 : 1),
      missedFlags: email.isPhishing
        ? [...state.stats.missedFlags, ...email.redFlags]
        : state.stats.missedFlags,
    },
  };
}

function lockClues(state: GameState): GameState {
  const email = selectAnsweredEmail(state);
  if (!email || state.clues.bonus !== null) return state;

  const { selected } = state.clues;
  const bonus = scoreClues(selected, email.redFlags);
  return {
    ...state,
    score: state.score + bonus,
    clues: { selected, bonus },
    stats: {
      ...state.stats,
      spottedFlags: [
        ...state.stats.spottedFlags,
        ...selected.filter((flag) => email.redFlags.includes(flag)),
      ],
      missedFlags: [
        ...state.stats.missedFlags,
        ...email.redFlags.filter((flag) => !selected.includes(flag)),
      ],
    },
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'OPEN_TUTORIAL':
      return state.phase === 'splash' ? { ...state, phase: 'tutorial' } : state;

    case 'GO_HOME':
      return initialGameState;

    case 'START':
      return { ...initialGameState, phase: 'playing', emails: action.emails };

    case 'TICK':
      if (state.phase !== 'playing') return state;
      return tick(
        state,
        Math.min(action.dt, MOVEMENT.maxFrameDelta),
        action.direction,
        action.random,
      );

    case 'SWIM_TO':
      if (state.phase !== 'playing') return state;
      return { ...state, fish: setSwimTarget(state.fish, action.target) };

    case 'BITE':
      return state.phase === 'playing' ? bite(state) : state;

    case 'INSPECT':
      if (state.phase !== 'playing' || !state.heldId || state.inspected) return state;
      return {
        ...state,
        inspected: true,
        timeLeft: Math.max(RULES.inspectMinimumTime, state.timeLeft - RULES.inspectTimeCost),
      };

    case 'ANSWER':
      return state.phase === 'playing' ? answer(state, action.isPhishing) : state;

    case 'TOGGLE_CLUE': {
      if (state.phase !== 'feedback' || state.clues.bonus !== null) return state;
      const { selected } = state.clues;
      return {
        ...state,
        clues: {
          ...state.clues,
          selected: selected.includes(action.flag)
            ? selected.filter((flag) => flag !== action.flag)
            : [...selected, action.flag],
        },
      };
    }

    case 'LOCK_CLUES':
      return state.phase === 'feedback' ? lockClues(state) : state;

    case 'CONTINUE':
      if (state.phase !== 'feedback') return state;
      if (selectNeedsClueTagging(state) && state.clues.bonus === null) return state;
      if (state.lives <= 0 || selectIsDeckFinished(state)) return { ...state, phase: 'results' };
      return {
        ...state,
        phase: 'playing',
        inspected: false,
        lastAnswer: null,
        clues: { selected: [], bonus: null },
      };

    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}
