import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  FishIcon,
  FlameIcon,
  HomeIcon,
  MailIcon,
  PlayIcon,
  SearchIcon,
  SkipIcon,
} from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { useScreenEnter } from '@/hooks/useScreenEnter';
import { classNames } from '@/lib/classNames';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';
import { TUTORIAL_STEPS, type TutorialTopic } from '../../data/tutorial';
import { FinnMascot } from '../art';
import styles from './TutorialScreen.module.css';

interface TutorialScreenProps {
  onFinish: () => void;
  onHome: () => void;
}

const TOPIC_ICONS: Readonly<Record<TutorialTopic, ReactNode>> = {
  meet: <FishIcon />,
  play: <MailIcon />,
  inspect: <SearchIcon />,
  rules: <ClockIcon />,
  streak: <FlameIcon />,
  ready: <PlayIcon />,
};

const TOTAL = TUTORIAL_STEPS.length;

/**
 * Finn's briefing: one step card at a time inside a single, non-scrolling screen.
 * Next/Back stay pinned at the bottom; arrow keys also move between steps.
 */
export function TutorialScreen({ onFinish, onHome }: TutorialScreenProps) {
  const rootRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const directionRef = useRef(1);
  const [step, setStep] = useState(0);

  const current = TUTORIAL_STEPS[step] ?? TUTORIAL_STEPS[0]!;
  const isFirst = step === 0;
  const isLast = step === TOTAL - 1;

  useScreenEnter(rootRef);

  // Slide the new card in from the side the player is moving towards.
  useGSAP(
    () => {
      withMotion(() => {
        gsap.fromTo(
          '[data-card]',
          { x: 48 * directionRef.current, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: MOTION.slow, ease: MOTION.ease.out },
        );
        gsap.fromTo(
          `[data-dot="${step}"]`,
          { scale: 1.8 },
          { scale: 1, duration: MOTION.slow, ease: MOTION.ease.pop },
        );
      }, rootRef.current);
    },
    { scope: rootRef, dependencies: [step], revertOnUpdate: true },
  );

  const goNext = () => {
    if (isLast) {
      onFinish();
      return;
    }
    directionRef.current = 1;
    setStep(step + 1);
  };

  const goBack = () => {
    if (isFirst) return;
    directionRef.current = -1;
    setStep(step - 1);
    // Back disappears on the first step, so keep keyboard focus on a live control.
    if (step - 1 === 0) nextRef.current?.focus({ preventScroll: true });
  };

  // Arrow keys page through the briefing (the last step still needs a deliberate click/Enter).
  const onArrow = useEffectEvent((key: string) => {
    if (key === 'ArrowRight' && !isLast) goNext();
    if (key === 'ArrowLeft') goBack();
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      onArrow(event.key);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section ref={rootRef} className={styles.tutorial} aria-labelledby="tutorial-title">
      <header className={styles.header} data-enter="">
        <Button variant="ghost" icon={<HomeIcon />} onClick={onHome}>
          <span className={styles.hideSmall}>Title screen</span>
          <span className="sr-only">Back to the title screen</span>
        </Button>

        <div className={styles.progress}>
          <h1 id="tutorial-title" className={styles.title}>
            Briefing with Finn
          </h1>
          <ol className={styles.dots} aria-label={`Step ${step + 1} of ${TOTAL}`}>
            {TUTORIAL_STEPS.map((item, index) => (
              <li
                key={item.topic}
                data-dot={index}
                className={classNames(
                  styles.dot,
                  index < step && styles.dotDone,
                  index === step && styles.dotCurrent,
                )}
              />
            ))}
          </ol>
        </div>

        <Button variant="ghost" icon={<SkipIcon />} onClick={onFinish}>
          Skip
        </Button>
      </header>

      <div className={styles.stage}>
        <article
          key={step}
          className={styles.card}
          data-card=""
          aria-live="polite"
          aria-labelledby="tutorial-step-title"
        >
          <div className={styles.finn} aria-hidden="true">
            <span className={`${styles.finnArt} animate-bob`}>
              <FinnMascot size={132} />
            </span>
          </div>

          <div className={styles.bubble}>
            <p className={styles.stepCount}>
              Step {step + 1} of {TOTAL}
            </p>
            <h2 id="tutorial-step-title" className={styles.stepTitle}>
              <span className={styles.topicIcon} aria-hidden="true">
                {TOPIC_ICONS[current.topic]}
              </span>
              {current.title}
            </h2>
            <p className={styles.text}>{current.text}</p>

            {current.keys && (
              <ul className={styles.keys}>
                {current.keys.map((row) => (
                  <li key={row.label}>
                    <span className={styles.keyGroup}>
                      {row.keys.map((key) => (
                        <kbd key={key}>{key}</kbd>
                      ))}
                    </span>
                    {row.label}
                  </li>
                ))}
              </ul>
            )}

            {current.stats && (
              <ul className={styles.stats}>
                {current.stats.map((stat) => (
                  <li key={stat.label}>
                    <span className={styles.statValue}>{stat.value}</span>
                    <span className={styles.statLabel}>{stat.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
      </div>

      <footer className={styles.footer} data-enter="">
        <Button
          variant="secondary"
          size="lg"
          icon={<ArrowLeftIcon />}
          className={classNames(styles.back, isFirst && styles.backHidden)}
          onClick={goBack}
          disabled={isFirst}
          aria-hidden={isFirst || undefined}
          tabIndex={isFirst ? -1 : undefined}
        >
          Back
        </Button>
        <Button
          ref={nextRef}
          size="lg"
          icon={isLast ? <PlayIcon /> : <ArrowRightIcon />}
          className={styles.next}
          onClick={goNext}
        >
          {isLast ? 'Let’s swim!' : 'Next'}
        </Button>
      </footer>
    </section>
  );
}
