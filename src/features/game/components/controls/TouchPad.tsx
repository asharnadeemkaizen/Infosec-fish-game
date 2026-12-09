import type { ReactNode } from 'react';
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import type { Direction } from '../../hooks/useDirectionalInput';
import styles from './TouchPad.module.css';

interface TouchPadProps {
  onPress: (direction: Direction) => void;
  onRelease: (direction: Direction) => void;
  onBite: () => void;
}

const PAD: ReadonlyArray<{ direction: Direction; icon: ReactNode; label: string }> = [
  { direction: 'left', icon: <ArrowLeftIcon />, label: 'Swim left' },
  { direction: 'up', icon: <ArrowUpIcon />, label: 'Swim up' },
  { direction: 'down', icon: <ArrowDownIcon />, label: 'Swim down' },
  { direction: 'right', icon: <ArrowRightIcon />, label: 'Swim right' },
];

/** On-screen d-pad and bite button, shown only on touch devices. */
export function TouchPad({ onPress, onRelease, onBite }: TouchPadProps) {
  return (
    <div className={styles.pad}>
      {PAD.map(({ direction, icon, label }) => (
        <Button
          key={direction}
          variant="chip"
          grow
          aria-label={label}
          className={styles.arrow}
          onPointerDown={() => onPress(direction)}
          onPointerUp={() => onRelease(direction)}
          onPointerLeave={() => onRelease(direction)}
          onPointerCancel={() => onRelease(direction)}
          onContextMenu={(event) => event.preventDefault()}
        >
          {icon}
        </Button>
      ))}
      <Button variant="primary" grow className={styles.bite} onClick={onBite}>
        Bite
      </Button>
    </div>
  );
}
