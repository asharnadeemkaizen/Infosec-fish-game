import { useRef } from 'react';
import { gsap, useGSAP, withMotion } from '@/lib/motion';
import { RULES } from '../../config';
import { isLowOnTime } from '../../logic/scoring';
import styles from './CountdownClock.module.css';

const SIZE = 56;
const STROKE = 6;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A ring that empties as time runs out; turns coral and pulses when time is low. */
export function CountdownClock({ timeLeft }: { timeLeft: number }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const seconds = Math.ceil(timeLeft);
  const low = isLowOnTime(timeLeft);
  const progress = timeLeft / RULES.maxTime;

  useGSAP(
    () => {
      if (!low) return;
      withMotion(() => {
        gsap.to('[data-clock-face]', {
          scale: 1.08,
          duration: 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    },
    { scope: rootRef, dependencies: [low], revertOnUpdate: true },
  );

  return (
    <div
      ref={rootRef}
      className={styles.clock}
      role="timer"
      aria-label={`${seconds} seconds left${low ? ', hurry' : ''}`}
    >
      <div data-clock-face="" className={styles.face}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
          <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} className={styles.track} />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            className={low ? styles.ringLow : styles.ring}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </svg>
        <span className={low ? styles.valueLow : styles.value} aria-hidden="true">
          {seconds}
        </span>
      </div>
    </div>
  );
}
