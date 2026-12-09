import { DECK_SIZE, RULES } from '../config';

export type TutorialTopic = 'meet' | 'play' | 'inspect' | 'rules' | 'streak' | 'ready';

export interface TutorialStep {
  readonly topic: TutorialTopic;
  readonly title: string;
  readonly text: string;
  /** Optional controls to show as key caps, e.g. { keys: ['Space'], label: 'to bite' }. */
  readonly keys?: ReadonlyArray<{ readonly keys: readonly string[]; readonly label: string }>;
  /** Optional headline numbers for the step. */
  readonly stats?: ReadonlyArray<{ readonly value: string; readonly label: string }>;
}

/** Finn's briefing, shown one card at a time. */
export const TUTORIAL_STEPS: readonly TutorialStep[] = [
  {
    topic: 'meet',
    title: 'Meet Finn',
    text: 'Hi, I’m Finn! Phishing emails are floating all around me. Help me spot the bait before it hooks me.',
  },
  {
    topic: 'play',
    title: 'Swim, bite, decide',
    text: 'Swim up to a floating email and bite it to read it, then make the call: phishing or safe. Emails keep drifting, so be quick!',
    keys: [
      { keys: ['←', '↑', '↓', '→'], label: 'or tap the sea to swim' },
      { keys: ['Space'], label: 'to bite' },
      { keys: ['Y', 'N'], label: 'phishing or safe' },
    ],
  },
  {
    topic: 'inspect',
    title: 'Not sure? Inspect',
    text: `Inspect reveals the real reply-to address and where the link really goes. It costs ${RULES.inspectTimeCost} seconds, so use it wisely.`,
  },
  {
    topic: 'rules',
    title: 'Lives and the clock',
    text: `One clock that never stops, and every right call adds ${RULES.correctAnswerTimeBonus} seconds. A wrong call gets me hooked and costs a life. No lives or time left and the round is over.`,
    stats: [
      { value: String(DECK_SIZE), label: 'emails' },
      { value: `${RULES.startingTime}s`, label: 'on the clock' },
      { value: String(RULES.startingLives), label: 'lives' },
    ],
  },
  {
    topic: 'streak',
    title: 'Streaks and clues',
    text: `Right answers in a row build a streak: x2, then x${RULES.maxStreakMultiplier} points. When you catch a phish, tag the clues that gave it away for bonus points.`,
  },
  {
    topic: 'ready',
    title: 'Ready to dive?',
    text: 'That’s everything. Let’s keep me off the hook!',
  },
];
