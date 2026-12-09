import type { Bounds, Vector } from '@/lib/geometry';
import type { EmailCategory } from './types';

/** SVG coordinate space of the sea scene. */
export const SCENE = { width: 400, height: 260 } as const;

export const FISH_BOUNDS: Bounds = { minX: 25, maxX: 375, minY: 30, maxY: 215 };
export const EMAIL_BOUNDS: Bounds = { minX: 25, maxX: 375, minY: 30, maxY: 200 };
export const FISH_START: Vector = { x: 200, y: 210 };

export const RULES = {
  startingTime: 60,
  maxTime: 90,
  correctAnswerTimeBonus: 10,
  inspectTimeCost: 4,
  /** Inspecting never drops the clock below this. */
  inspectMinimumTime: 1,
  startingLives: 2,
  correctAnswersToWin: 7,
  pointsPerCorrectAnswer: 20,
  maxStreakMultiplier: 3,
  clueHitPoints: 5,
  clueMissPenalty: 3,
  /** The clock turns red at or below this fraction of `maxTime`. */
  lowTimeRatio: 1 / 3,
} as const;

export const MOVEMENT = {
  /** Arrow-key swim speed in scene units per second. */
  fishSpeed: 120,
  /** Tap-to-swim speed in scene units per second. */
  fishSeekSpeed: 260,
  /** How far in front of the fish's centre the mouth is. */
  mouthOffset: 20,
  /** An email centre within this distance of the mouth can be bitten. */
  mouthReach: 40,
  /**
   * An email centre within this distance of the fish's centre can be bitten too, so an
   * envelope visibly touching the body (or behind the head) always counts.
   */
  bodyReach: 46,
  emailMaxSpeed: 22,
  /** Random velocity change applied per `jitterInterval`. */
  emailJitter: 8,
  jitterInterval: 0.15,
  /** Frame deltas are capped so a backgrounded tab doesn't teleport everything. */
  maxFrameDelta: 0.1,
} as const;

export const DECK = {
  /** Emails per round. */
  size: 10,
  /** One of each of these phishing types is always in the deck. */
  requiredPhishing: [
    'credential-harvest',
    'ceo-fraud',
    'invoice-fraud',
    'malicious-attachment',
  ] satisfies EmailCategory[],
  /** Safe emails per round, picked at random in this range; the rest are phishing. */
  legitimate: { min: 3, max: 5 },
  /** Emails remembered from recent rounds and avoided when building the next deck. */
  recentMemory: 20,
  columns: 5,
} as const;

export const DECK_SIZE = DECK.size;
