import { DECK_SIZE, RULES } from '../config';

/** Finn's tutorial messages, revealed one at a time. */
export const TUTORIAL_STEPS: readonly string[] = [
  "Hi, I'm Finn! Phishing emails are floating all around me. Help me find them!",
  'Use the arrow keys (or tap the sea) to swim up to a floating email and press Space to bite it. They keep drifting, so be quick! Then choose “Yes, phishing” or “No, safe”.',
  `Not sure? Tap Inspect to see the real reply-to and link. It costs ${RULES.inspectTimeCost} seconds.`,
  `There are ${DECK_SIZE} emails and one clock that never stops, with +${RULES.correctAnswerTimeBonus}s for each correct answer. I have ${RULES.startingLives} lives. A wrong answer gets me hooked and costs a life. No lives or time left and it’s over!`,
  `Correct answers build a streak: x2, then x${RULES.maxStreakMultiplier} score. When you spot a phish, tag the clues for bonus points.`,
  'That’s everything. Ready to swim?',
];
