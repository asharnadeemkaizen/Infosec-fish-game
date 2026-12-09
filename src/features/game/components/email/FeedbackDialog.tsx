import { CheckIcon, CrossIcon, FlameIcon, PlayIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { RULES } from '../../config';
import { pointsForCorrectAnswer } from '../../logic/scoring';
import type { AnswerOutcome, ClueRound, Email, RedFlag } from '../../types';
import { ClueTagPicker } from './ClueTagPicker';
import styles from './FeedbackDialog.module.css';

interface FeedbackDialogProps {
  email: Email;
  outcome: AnswerOutcome;
  clues: ClueRound;
  needsClueTagging: boolean;
  isLastRound: boolean;
  onToggleClue: (flag: RedFlag) => void;
  onLockClues: () => void;
  onContinue: () => void;
}

/** Explains the answer, collects clue tags for caught phish, then returns to the sea. */
export function FeedbackDialog({
  email,
  outcome,
  clues,
  needsClueTagging,
  isLastRound,
  onToggleClue,
  onLockClues,
  onContinue,
}: FeedbackDialogProps) {
  const awaitingClues = needsClueTagging && clues.bonus === null;
  const showTells = email.isPhishing && (!outcome.correct || clues.bonus !== null);

  return (
    <Dialog
      tone={outcome.correct ? 'success' : 'danger'}
      icon={outcome.correct ? <CheckIcon /> : <CrossIcon />}
      title={outcome.correct ? 'Correct!' : 'Hooked! That was the wrong call'}
    >
      {outcome.correct ? (
        <ul className={styles.rewards} aria-label="Rewards">
          <li className={styles.reward}>
            +{pointsForCorrectAnswer(outcome.multiplier - 1)} points
          </li>
          <li className={styles.reward}>+{RULES.correctAnswerTimeBonus} seconds</li>
          {outcome.multiplier > 1 && (
            <li className={`${styles.reward} ${styles.streak}`}>
              <FlameIcon aria-hidden="true" /> x{outcome.multiplier} streak
            </li>
          )}
          {clues.bonus !== null && <li className={styles.reward}>+{clues.bonus} clue bonus</li>}
        </ul>
      ) : (
        <p className={styles.penalty}>You lost a life.</p>
      )}

      <p className={styles.verdict}>
        <strong>{email.isPhishing ? 'This was phishing.' : 'This was safe.'}</strong>{' '}
        {email.explanation}
      </p>

      {showTells && (
        <div className={styles.tells}>
          <span className={styles.tellsLabel}>The giveaways</span>
          <ul className={styles.tellList}>
            {email.redFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      {awaitingClues && (
        <ClueTagPicker selected={clues.selected} onToggle={onToggleClue} onLock={onLockClues} />
      )}

      <Button
        size="lg"
        grow
        icon={<PlayIcon />}
        className={styles.continue}
        disabled={awaitingClues}
        onClick={onContinue}
      >
        {isLastRound ? 'See results' : 'Back to the sea'}
      </Button>
    </Dialog>
  );
}
