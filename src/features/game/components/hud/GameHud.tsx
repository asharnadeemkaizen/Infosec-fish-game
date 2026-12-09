import { useRef } from 'react';
import { FishIcon, FlameIcon } from '@/components/icons';
import { useCountUp } from '@/hooks/useCountUp';
import { classNames } from '@/lib/classNames';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';
import { RULES } from '../../config';
import type { AnswerLogEntry } from '../../types';
import { CountdownClock } from './CountdownClock';
import styles from './GameHud.module.css';

interface GameHudProps {
  total: number;
  answerLog: readonly AnswerLogEntry[];
  score: number;
  /** Multiplier the next correct answer earns; the streak badge shows when it's above x1. */
  multiplier: number;
  lives: number;
  timeLeft: number;
}

/** The in-round heads-up display: progress, score and streak, lives, and the clock. */
export function GameHud({ total, answerLog, score, multiplier, lives, timeLeft }: GameHudProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const deltaRef = useRef<HTMLSpanElement>(null);
  const previous = useRef({ score, lives, answered: answerLog.length, multiplier });

  useCountUp(scoreRef, score, { duration: 0.5 });

  // React to changes since the last render: score pops, lost lives, new progress segments.
  useGSAP(
    () => {
      const before = previous.current;
      previous.current = { score, lives, answered: answerLog.length, multiplier };

      withMotion(() => {
        const gained = score - before.score;
        if (gained > 0 && deltaRef.current) {
          deltaRef.current.textContent = `+${gained}`;
          gsap
            .timeline()
            .fromTo(
              deltaRef.current,
              { y: 6, autoAlpha: 0 },
              { y: -14, autoAlpha: 1, duration: MOTION.base, ease: MOTION.ease.pop },
            )
            .to(deltaRef.current, { y: -22, autoAlpha: 0, duration: MOTION.slow }, '+=0.45');
        }
        if (lives < before.lives) {
          gsap.fromTo(
            `[data-life="${lives}"]`,
            { scale: 1.6, rotation: -25 },
            { scale: 1, rotation: 0, duration: MOTION.slow, ease: MOTION.ease.pop },
          );
          gsap.fromTo(
            '[data-lives]',
            { x: 0 },
            { keyframes: { x: [0, -6, 5, -3, 0] }, duration: 0.35, ease: 'none' },
          );
        }
        if (answerLog.length > before.answered) {
          gsap.fromTo(
            `[data-segment="${answerLog.length - 1}"]`,
            { scaleY: 2.4, autoAlpha: 0.4 },
            { scaleY: 1, autoAlpha: 1, duration: MOTION.slow, ease: MOTION.ease.pop },
          );
        }
        if (multiplier > 1 && multiplier !== before.multiplier) {
          gsap.fromTo(
            '[data-streak]',
            { scale: 0.6, rotation: -8 },
            { scale: 1, rotation: 0, duration: MOTION.slow, ease: MOTION.ease.stamp },
          );
        }
      }, rootRef.current);
    },
    { scope: rootRef, dependencies: [score, lives, answerLog.length, multiplier] },
  );

  const answered = answerLog.length;

  return (
    <header ref={rootRef} className={styles.hud} aria-label="Round status">
      <div className={styles.progress}>
        <span className={styles.label}>
          Email {Math.min(answered + 1, total)} of {total}
        </span>
        <ol className={styles.track} aria-label={`${answered} of ${total} emails answered`}>
          {Array.from({ length: total }, (_, index) => {
            const entry = answerLog[index];
            return (
              <li
                key={index}
                data-segment={index}
                className={classNames(
                  styles.segment,
                  entry && (entry.correct ? styles.segmentRight : styles.segmentWrong),
                  index === answered && styles.segmentCurrent,
                )}
              />
            );
          })}
        </ol>
      </div>

      <div className={styles.stats}>
        <div className={styles.score}>
          <span className={styles.label}>Score</span>
          <span className={styles.scoreValue}>
            <span ref={scoreRef} aria-hidden="true" />
            <span className="sr-only">{score} points</span>
            <span ref={deltaRef} className={styles.delta} aria-hidden="true" />
          </span>
        </div>

        {multiplier > 1 && (
          <span
            data-streak=""
            className={styles.streak}
            aria-label={`Streak bonus times ${multiplier}`}
          >
            <FlameIcon />x{multiplier}
          </span>
        )}

        <div
          className={styles.lives}
          data-lives=""
          role="img"
          aria-label={`${lives} of ${RULES.startingLives} lives left`}
        >
          {Array.from({ length: RULES.startingLives }, (_, index) => (
            <span
              key={index}
              data-life={index}
              className={classNames(styles.life, index >= lives && styles.lifeLost)}
            >
              <FishIcon />
            </span>
          ))}
        </div>

        <CountdownClock timeLeft={timeLeft} />
      </div>
    </header>
  );
}
