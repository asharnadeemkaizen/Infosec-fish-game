import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react';
import {
  CheckIcon,
  FlameIcon,
  HeartIcon,
  HomeIcon,
  ReplayIcon,
  ShieldIcon,
  SkipIcon,
  SparkleIcon,
  TargetIcon,
} from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { gsap, MOTION, prefersReducedMotion, useGSAP, withMotion } from '@/lib/motion';
import type { Rank } from '../../logic/rank';
import type { PerformanceReport } from '../../logic/report';
import type { SessionStats } from '../../types';
import { FinnMascot, RANK_COLORS, RankBadge } from '../art';
import { buildCelebration, Celebration } from './Celebration';
import styles from './ResultsScreen.module.css';

interface ResultsScreenProps {
  won: boolean;
  score: number;
  correctCount: number;
  total: number;
  lives: number;
  rank: Rank;
  stats: SessionStats;
  report: PerformanceReport;
  isNewBest: boolean;
  onPlayAgain: () => void;
  onHome: () => void;
}

const SKIP_KEYS = new Set(['Enter', ' ', 'Escape']);

/** Each list shows its top items only, so the results fit on one screen. */
const MAX_PANEL_ITEMS = 3;

function headline(won: boolean, timedOut: boolean) {
  if (won) return 'Finn is safe!';
  return timedOut ? 'Out of time!' : 'Finn got hooked!';
}

/**
 * End-of-round reveal: title, score count-up, rank stamp with a celebration, stats, tips,
 * then the actions. Skippable with the button, any click, or Enter/Space/Escape.
 */
export function ResultsScreen({
  won,
  score,
  correctCount,
  total,
  lives,
  rank,
  stats,
  report,
  isNewBest,
  onPlayAgain,
  onHome,
}: ResultsScreenProps) {
  const rootRef = useRef<HTMLElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const playAgainRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [revealed, setRevealed] = useState(prefersReducedMotion);

  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  useGSAP(
    () => {
      const scoreEl = scoreRef.current;
      if (scoreEl) scoreEl.textContent = score.toLocaleString();

      withMotion(() => {
        const counter = { value: 0 };
        const tl = gsap.timeline({
          defaults: { ease: MOTION.ease.out, duration: MOTION.slow },
          onComplete: () => {
            setRevealed(true);
            playAgainRef.current?.focus({ preventScroll: true });
          },
        });
        timelineRef.current = tl;

        tl.addLabel('title')
          .from('[data-r="finn"]', { y: -40, autoAlpha: 0, ease: MOTION.ease.pop })
          .from(
            '[data-r="title"]',
            { y: 24, scale: 0.9, autoAlpha: 0, ease: MOTION.ease.pop },
            '<0.1',
          )
          .addLabel('score', '+=0.15')
          .from('[data-r="score"]', { autoAlpha: 0, y: 12, duration: MOTION.base }, 'score')
          .to(
            counter,
            {
              value: score,
              duration: Math.min(1.4, 0.4 + score / 200),
              ease: 'power2.out',
              onUpdate: () => {
                if (scoreEl) scoreEl.textContent = Math.round(counter.value).toLocaleString();
              },
            },
            'score',
          )
          // A small pop when the count lands, so the final number registers.
          .to('[data-r="score-value"]', {
            scale: 1.12,
            duration: 0.12,
            yoyo: true,
            repeat: 1,
            ease: 'power2.out',
          })
          .addLabel('rank', '+=0.05')
          .from(
            '[data-r="badge"]',
            { scale: 2.6, rotation: -20, autoAlpha: 0, duration: 0.45, ease: MOTION.ease.stamp },
            'rank',
          )
          .from(
            '[data-r="rank-text"]',
            { y: 10, autoAlpha: 0, duration: MOTION.base },
            'rank+=0.3',
          );

        // The celebration fires as the badge lands; it is nested so Skip jumps past it too.
        tl.add(buildCelebration(won), 'rank+=0.2');

        if (isNewBest) {
          tl.from(
            '[data-r="best"]',
            { scale: 0, rotation: 8, autoAlpha: 0, ease: MOTION.ease.stamp },
            'rank+=0.5',
          );
        }

        tl.addLabel('details', 'rank+=0.6')
          .from('[data-r="stats"]', { y: 16, autoAlpha: 0 }, 'details')
          .from('[data-r="panel"]', { y: 20, autoAlpha: 0, stagger: 0.1 }, 'details+=0.2')
          .from('[data-r="actions"]', { y: 16, autoAlpha: 0 }, '>-0.1');
      }, rootRef.current);
    },
    { scope: rootRef },
  );

  // Jumping a timeline to its end creates no tweens, so no contextSafe wrapper is needed.
  const skip = () => {
    const tl = timelineRef.current;
    if (tl && tl.progress() < 1) tl.progress(1);
  };

  // While the reveal plays, any click or Enter/Space/Escape jumps to the end.
  const onSkip = useEffectEvent(skip);
  useEffect(() => {
    if (revealed) return;
    const onKey = (event: KeyboardEvent) => {
      if (!SKIP_KEYS.has(event.key)) return;
      event.preventDefault();
      onSkip();
    };
    window.addEventListener('keydown', onKey);
    const onPointer = () => onSkip();
    window.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [revealed]);

  return (
    <section
      ref={rootRef}
      className={styles.results}
      aria-labelledby="results-title"
      style={{ '--rank-color': RANK_COLORS[rank.grade] } as CSSProperties}
    >
      {!revealed && (
        <Button variant="ghost" icon={<SkipIcon />} className={styles.skip} onClick={skip}>
          Skip
        </Button>
      )}

      <div className={styles.head}>
        <span className={styles.finn} data-r="finn">
          <FinnMascot size={72} mood={won ? 'happy' : 'worried'} />
        </span>
        <h1 id="results-title" className={styles.title} data-r="title">
          {headline(won, stats.timeouts > 0)}
        </h1>
      </div>

      <div className={styles.stage}>
        <p className={styles.score} data-r="score">
          <span className={styles.scoreLabel}>Final score</span>
          <span
            ref={scoreRef}
            className={styles.scoreValue}
            data-r="score-value"
            aria-hidden="true"
          />
          <span className="sr-only">{score} points</span>
        </p>

        <div className={styles.rank}>
          <span className={styles.badgeWrap}>
            <Celebration celebrate={won} />
            <span className={styles.badge} data-r="badge">
              <RankBadge grade={rank.grade} size={112} title={`Rank ${rank.grade}`} />
            </span>
          </span>
          <div className={styles.rankText} data-r="rank-text">
            <p className={styles.rankTitle}>{rank.title}</p>
            <p className={styles.rankBlurb}>{rank.blurb}</p>
          </div>
        </div>

        {isNewBest && (
          <p className={styles.newBest} data-r="best">
            <SparkleIcon aria-hidden="true" /> New personal best
          </p>
        )}
      </div>

      <ul className={styles.stats} aria-label="Round stats" data-r="stats">
        <li className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            <CheckIcon />
          </span>
          <span className={styles.statValue}>
            {correctCount}/{total}
          </span>
          <span className={styles.statLabel}>Correct calls</span>
        </li>
        <li className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            <TargetIcon />
          </span>
          <span className={styles.statValue}>{accuracy}%</span>
          <span className={styles.statLabel}>Accuracy</span>
        </li>
        <li className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            <FlameIcon />
          </span>
          <span className={styles.statValue}>{stats.bestStreak}</span>
          <span className={styles.statLabel}>Best streak</span>
        </li>
        <li className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">
            <HeartIcon />
          </span>
          <span className={styles.statValue}>{Math.max(lives, 0)}</span>
          <span className={styles.statLabel}>Lives left</span>
        </li>
      </ul>

      {(report.strengths.length > 0 || report.improvements.length > 0) && (
        <div className={styles.panels}>
          {report.strengths.length > 0 && (
            <section className={`${styles.panel} ${styles.good}`} data-r="panel">
              <h2 className={styles.panelTitle}>
                <span className={styles.panelIcon} aria-hidden="true">
                  <ShieldIcon />
                </span>
                What you nailed
              </h2>
              <ul className={styles.list}>
                {report.strengths.slice(0, MAX_PANEL_ITEMS).map((item) => (
                  <li key={item}>
                    <CheckIcon aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {report.improvements.length > 0 && (
            <section className={`${styles.panel} ${styles.tips}`} data-r="panel">
              <h2 className={styles.panelTitle}>
                <span className={styles.panelIcon} aria-hidden="true">
                  <SparkleIcon />
                </span>
                Watch for next time
              </h2>
              <ul className={styles.list}>
                {report.improvements.slice(0, MAX_PANEL_ITEMS).map((item) => (
                  <li key={item}>
                    <SparkleIcon aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <div className={styles.actions} data-r="actions">
        <Button ref={playAgainRef} size="lg" icon={<ReplayIcon />} onClick={onPlayAgain}>
          {won ? 'Play again' : 'Try again'}
        </Button>
        <Button variant="secondary" size="lg" icon={<HomeIcon />} onClick={onHome}>
          Title screen
        </Button>
      </div>
    </section>
  );
}
