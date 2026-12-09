import { describe, expect, it } from 'vitest';
import { ZERO_VECTOR } from '@/lib/geometry';
import { constantRandom } from '@/test/seededRandom';
import { RULES } from '../config';
import { EMAIL_POOL } from '../data/emails';
import { mouthPosition } from '../logic/movement';
import type { Email, FloatingEmail, GameState } from '../types';
import { gameReducer, initialGameState, type GameAction } from './gameReducer';
import { selectBiteTargetId, selectHeldEmail } from './selectors';

const [phishing, otherPhishing] = EMAIL_POOL.filter((email) => email.isPhishing) as [Email, Email];
const legitimate = EMAIL_POOL.find((email) => !email.isPhishing)!;

const run = (state: GameState, ...actions: GameAction[]) => actions.reduce(gameReducer, state);

/** Starts a round with the given emails placed right at the fish's mouth, one at a time. */
function startWith(...emails: Email[]): GameState {
  const mouth = mouthPosition(initialGameState.fish);
  const floating: FloatingEmail[] = emails.map((email) => ({
    email,
    position: mouth,
    velocity: ZERO_VECTOR,
  }));
  return run(initialGameState, { type: 'START', emails: floating });
}

const tick = (dt: number): GameAction => ({
  type: 'TICK',
  dt,
  direction: ZERO_VECTOR,
  random: constantRandom(0.5),
});

describe('gameReducer', () => {
  it('moves from splash to tutorial to playing', () => {
    const tutorial = run(initialGameState, { type: 'OPEN_TUTORIAL' });
    expect(tutorial.phase).toBe('tutorial');
    expect(startWith(phishing).phase).toBe('playing');
  });

  it('bites the nearest email and spits it back out', () => {
    const bitten = run(startWith(phishing), { type: 'BITE' });
    expect(selectHeldEmail(bitten)?.id).toBe(phishing.id);

    const spat = run(bitten, { type: 'BITE' });
    expect(spat.heldId).toBeNull();
  });

  it('bites an email behind the fish and turns to face it', () => {
    const { fish } = initialGameState; // faces left
    const behind: FloatingEmail = {
      email: phishing,
      position: { x: fish.position.x + 30, y: fish.position.y },
      velocity: ZERO_VECTOR,
    };
    const state = run(initialGameState, { type: 'START', emails: [behind] }, { type: 'BITE' });
    expect(state.heldId).toBe(phishing.id);
    expect(state.fish.facing).toBe('right');
  });

  it('reports the same bite target it would catch', () => {
    const state = startWith(phishing);
    expect(selectBiteTargetId(state)).toBe(phishing.id);
    expect(selectBiteTargetId(run(state, { type: 'BITE' }))).toBeNull();
  });

  it('ignores answers when nothing is held', () => {
    const state = startWith(phishing);
    expect(run(state, { type: 'ANSWER', isPhishing: true })).toBe(state);
  });

  it('rewards a correct answer with points, time and a streak', () => {
    const state = run(
      startWith(phishing, legitimate),
      { type: 'BITE' },
      {
        type: 'ANSWER',
        isPhishing: true,
      },
    );

    expect(state.phase).toBe('feedback');
    expect(state.score).toBe(RULES.pointsPerCorrectAnswer);
    expect(state.timeLeft).toBe(RULES.startingTime + RULES.correctAnswerTimeBonus);
    expect(state.streak).toBe(1);
    expect(state.correctCount).toBe(1);
    expect(state.answeredIds).toEqual([phishing.id]);
  });

  it('costs a life and records the miss on a wrong answer', () => {
    const state = run(startWith(phishing), { type: 'BITE' }, { type: 'ANSWER', isPhishing: false });

    expect(state.lives).toBe(RULES.startingLives - 1);
    expect(state.streak).toBe(0);
    expect(state.stats.falseNegatives).toBe(1);
    expect(state.stats.missedFlags).toEqual(phishing.redFlags);
  });

  it('counts a false alarm on a safe email', () => {
    const state = run(
      startWith(legitimate),
      { type: 'BITE' },
      { type: 'ANSWER', isPhishing: true },
    );
    expect(state.stats.falsePositives).toBe(1);
  });

  it('requires clue tagging after catching a phish before continuing', () => {
    const caught = run(
      startWith(phishing, legitimate),
      { type: 'BITE' },
      {
        type: 'ANSWER',
        isPhishing: true,
      },
    );
    expect(run(caught, { type: 'CONTINUE' }).phase).toBe('feedback');

    const [firstFlag] = phishing.redFlags;
    const tagged = run(
      caught,
      { type: 'TOGGLE_CLUE', flag: firstFlag! },
      { type: 'TOGGLE_CLUE', flag: 'Too good to be true' },
      { type: 'TOGGLE_CLUE', flag: 'Too good to be true' },
      { type: 'LOCK_CLUES' },
    );
    expect(tagged.clues.bonus).toBe(RULES.clueHitPoints);
    expect(tagged.score).toBe(RULES.pointsPerCorrectAnswer + RULES.clueHitPoints);
    expect(tagged.stats.spottedFlags).toEqual([firstFlag]);

    expect(run(tagged, { type: 'CONTINUE' }).phase).toBe('playing');
  });

  it('ends the round when the deck is finished', () => {
    const state = run(
      startWith(legitimate),
      { type: 'BITE' },
      { type: 'ANSWER', isPhishing: false },
      { type: 'CONTINUE' },
    );
    expect(state.phase).toBe('results');
  });

  it('ends the round when lives run out', () => {
    const state = run(
      startWith(phishing, otherPhishing, legitimate),
      ...Array.from({ length: RULES.startingLives }, (): GameAction[] => [
        { type: 'BITE' },
        { type: 'ANSWER', isPhishing: false },
        { type: 'CONTINUE' },
      ]).flat(),
    );
    expect(state.lives).toBe(0);
    expect(state.phase).toBe('results');
  });

  it('inspecting costs time once and never empties the clock', () => {
    const held = run(startWith(phishing), { type: 'BITE' });
    const inspected = run(held, { type: 'INSPECT' }, { type: 'INSPECT' });
    expect(inspected.inspected).toBe(true);
    expect(inspected.timeLeft).toBe(RULES.startingTime - RULES.inspectTimeCost);

    const almostOut = run({ ...held, timeLeft: 2 }, { type: 'INSPECT' });
    expect(almostOut.timeLeft).toBe(RULES.inspectMinimumTime);
  });

  it('counts down only while playing and times out at zero', () => {
    const state = startWith(phishing);
    expect(run(state, tick(0.05)).timeLeft).toBeCloseTo(RULES.startingTime - 0.05);

    const out = run({ ...state, timeLeft: 0.05 }, tick(0.1));
    expect(out.phase).toBe('results');
    expect(out.stats.timeouts).toBe(1);

    const paused = { ...state, phase: 'feedback' as const };
    expect(run(paused, tick(1))).toBe(paused);
  });

  it('caps huge frame deltas', () => {
    const state = run(startWith(phishing), tick(5));
    expect(state.timeLeft).toBeCloseTo(RULES.startingTime - 0.1);
  });

  it('logs each answer in order for the progress track', () => {
    const state = run(
      startWith(phishing, legitimate),
      { type: 'BITE' },
      { type: 'ANSWER', isPhishing: false },
    );
    expect(state.answerLog).toEqual([{ emailId: phishing.id, correct: false }]);
  });

  it('goes home from any phase and resets the round', () => {
    const played = run(startWith(phishing), { type: 'BITE' }, { type: 'ANSWER', isPhishing: true });
    expect(run(played, { type: 'GO_HOME' })).toEqual(initialGameState);
  });

  it('restarts cleanly', () => {
    const played = run(
      startWith(phishing),
      { type: 'BITE' },
      { type: 'ANSWER', isPhishing: false },
    );
    const restarted = run(played, { type: 'START', emails: [] });
    expect(restarted.lives).toBe(RULES.startingLives);
    expect(restarted.score).toBe(0);
    expect(restarted.stats.falseNegatives).toBe(0);
    expect(restarted.answerLog).toEqual([]);
  });
});
