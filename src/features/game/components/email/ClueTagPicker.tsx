import { CheckIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { RULES } from '../../config';
import { RED_FLAGS } from '../../data/redFlags';
import type { RedFlag } from '../../types';
import styles from './ClueTagPicker.module.css';

interface ClueTagPickerProps {
  selected: readonly RedFlag[];
  onToggle: (flag: RedFlag) => void;
  onLock: () => void;
}

/** Toggle chips for tagging the red flags of a caught phishing email. */
export function ClueTagPicker({ selected, onToggle, onLock }: ClueTagPickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>
        Bonus round: which clues gave it away?
        <span className={styles.rules}>
          +{RULES.clueHitPoints} for each right clue, −{RULES.clueMissPenalty} for each wrong one
        </span>
      </legend>
      <div className={styles.chips}>
        {RED_FLAGS.map((flag) => {
          const pressed = selected.includes(flag);
          return (
            <Button
              key={flag}
              variant="chip"
              aria-pressed={pressed}
              icon={pressed ? <CheckIcon /> : undefined}
              onClick={() => onToggle(flag)}
            >
              {flag}
            </Button>
          );
        })}
      </div>
      <Button variant="secondary" onClick={onLock} disabled={selected.length === 0}>
        Lock in{' '}
        {selected.length > 0
          ? `${selected.length} clue${selected.length === 1 ? '' : 's'}`
          : 'clues'}
      </Button>
    </fieldset>
  );
}
