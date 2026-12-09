import type { ReactNode } from 'react';
import { AlertIcon, ShieldIcon } from '@/components/icons';
import { classNames } from '@/lib/classNames';
import { useKeyPress } from '../../hooks/useKeyPress';
import styles from './AnswerButtons.module.css';

interface AnswerButtonsProps {
  enabled: boolean;
  onAnswer: (isPhishing: boolean) => void;
}

interface VerdictProps {
  tone: 'phish' | 'safe';
  icon: ReactNode;
  label: string;
  hint: string;
  shortcut: string;
  enabled: boolean;
  onClick: () => void;
}

function Verdict({ tone, icon, label, hint, shortcut, enabled, onClick }: VerdictProps) {
  return (
    <button
      type="button"
      className={classNames(styles.verdict, styles[tone])}
      disabled={!enabled}
      aria-keyshortcuts={shortcut}
      onClick={onClick}
    >
      <span className={styles.badge} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.hint}>{hint}</span>
      </span>
      <kbd className={styles.key} aria-hidden="true">
        {shortcut}
      </kbd>
    </button>
  );
}

/** The two verdicts. Also answerable with the Y and N keys while an email is held. */
export function AnswerButtons({ enabled, onAnswer }: AnswerButtonsProps) {
  useKeyPress('y', () => onAnswer(true), enabled);
  useKeyPress('n', () => onAnswer(false), enabled);

  return (
    <div className={styles.panel}>
      <p className={styles.prompt} id="verdict-prompt">
        {enabled ? 'Your call: is it phishing?' : 'Bite an email to make your call'}
      </p>
      <div className={styles.row} role="group" aria-labelledby="verdict-prompt">
        <Verdict
          tone="phish"
          icon={<AlertIcon />}
          label="Phishing"
          hint="Report it"
          shortcut="Y"
          enabled={enabled}
          onClick={() => onAnswer(true)}
        />
        <Verdict
          tone="safe"
          icon={<ShieldIcon />}
          label="Safe"
          hint="Trust it"
          shortcut="N"
          enabled={enabled}
          onClick={() => onAnswer(false)}
        />
      </div>
    </div>
  );
}
