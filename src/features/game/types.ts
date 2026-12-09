import type { Vector } from '@/lib/geometry';
import type { RedFlag } from './data/redFlags';

export type { RedFlag };

export type EmailCategory =
  | 'legitimate'
  | 'credential-harvest'
  | 'ceo-fraud'
  | 'it-helpdesk'
  | 'invoice-fraud'
  | 'prize'
  | 'delivery'
  | 'bank'
  | 'malicious-attachment'
  | 'file-share'
  | 'extortion'
  | 'government'
  | 'mfa-code'
  | 'job-offer'
  | 'social-media'
  | 'crypto'
  | 'qr-code';

export interface Email {
  readonly id: string;
  readonly category: EmailCategory;
  readonly isPhishing: boolean;
  readonly from: string;
  readonly subject: string;
  readonly body: string;
  /** Revealed by "Inspect". */
  readonly replyTo: string;
  /** Revealed by "Inspect". */
  readonly linkTarget: string;
  readonly redFlags: readonly RedFlag[];
  /** Why the email is (or is not) phishing, shown after answering. */
  readonly explanation: string;
}

/** An email drifting around the sea. */
export interface FloatingEmail {
  readonly email: Email;
  readonly position: Vector;
  readonly velocity: Vector;
}

/** The fish sprite is drawn facing left; `right` mirrors it. */
export type Facing = 'left' | 'right';

export interface Fish {
  readonly position: Vector;
  readonly facing: Facing;
  /** Set by tapping the sea; the fish swims there unless the player steers manually. */
  readonly target: Vector | null;
}

export type GamePhase = 'splash' | 'tutorial' | 'playing' | 'feedback' | 'results';

export interface AnswerOutcome {
  readonly emailId: string;
  readonly correct: boolean;
  readonly multiplier: number;
}

/** One entry per answered email, in order; drives the HUD progress track. */
export interface AnswerLogEntry {
  readonly emailId: string;
  readonly correct: boolean;
}

export interface ClueRound {
  readonly selected: readonly RedFlag[];
  /** `null` until the player locks in their clues. */
  readonly bonus: number | null;
}

export interface SessionStats {
  readonly spottedFlags: readonly RedFlag[];
  readonly missedFlags: readonly RedFlag[];
  /** Safe emails flagged as phishing. */
  readonly falsePositives: number;
  /** Phishing emails marked as safe. */
  readonly falseNegatives: number;
  readonly timeouts: number;
  readonly bestStreak: number;
}

export interface GameState {
  readonly phase: GamePhase;
  readonly emails: readonly FloatingEmail[];
  readonly answeredIds: readonly string[];
  readonly answerLog: readonly AnswerLogEntry[];
  /** The email currently in the fish's mouth. */
  readonly heldId: string | null;
  readonly fish: Fish;
  readonly timeLeft: number;
  readonly score: number;
  readonly lives: number;
  readonly correctCount: number;
  readonly streak: number;
  readonly inspected: boolean;
  readonly lastAnswer: AnswerOutcome | null;
  readonly clues: ClueRound;
  readonly stats: SessionStats;
}
