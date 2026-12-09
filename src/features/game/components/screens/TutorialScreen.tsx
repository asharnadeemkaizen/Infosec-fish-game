import { useRef, useState } from 'react';
import { ArrowRightIcon, CheckIcon, HomeIcon, PlayIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { useScreenEnter } from '@/hooks/useScreenEnter';
import { classNames } from '@/lib/classNames';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';
import { TUTORIAL_STEPS } from '../../data/tutorial';
import { FinnMascot } from '../art';
import styles from './TutorialScreen.module.css';

interface TutorialScreenProps {
  onFinish: () => void;
  onHome: () => void;
}

/** Finn's briefing: the rules arrive one chat bubble at a time. */
export function TutorialScreen({ onFinish, onHome }: TutorialScreenProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const isLastStep = step === TUTORIAL_STEPS.length - 1;

  useScreenEnter(rootRef);

  // Each new bubble pops in after the player's "Got it" reply.
  useGSAP(
    () => {
      if (step === 0) return;
      withMotion(() => {
        gsap
          .timeline()
          .from(`[data-reply="${step - 1}"]`, {
            x: 24,
            autoAlpha: 0,
            duration: MOTION.base,
            ease: MOTION.ease.pop,
          })
          .from(
            `[data-step="${step}"]`,
            { y: 16, scale: 0.96, autoAlpha: 0, duration: MOTION.slow, ease: MOTION.ease.pop },
            '+=0.05',
          );
        gsap.fromTo(
          `[data-dot="${step}"]`,
          { scale: 1.8 },
          { scale: 1, duration: MOTION.slow, ease: MOTION.ease.pop },
        );
      }, rootRef.current);
    },
    { scope: rootRef, dependencies: [step] },
  );

  return (
    <section ref={rootRef} className={styles.tutorial} aria-labelledby="tutorial-title">
      <header className={styles.header} data-enter="">
        <Button variant="ghost" icon={<HomeIcon />} onClick={onHome}>
          Title screen
        </Button>
        <ol className={styles.dots} aria-label={`Step ${step + 1} of ${TUTORIAL_STEPS.length}`}>
          {TUTORIAL_STEPS.map((message, index) => (
            <li
              key={message}
              data-dot={index}
              className={classNames(styles.dot, index <= step && styles.dotDone)}
            />
          ))}
        </ol>
      </header>

      <div className={styles.intro} data-enter="">
        <span className={styles.finn}>
          <FinnMascot size={88} />
        </span>
        <div>
          <h1 id="tutorial-title" className={styles.title}>
            Briefing with Finn
          </h1>
          <p className={styles.subtitle}>Everything you need in under a minute.</p>
        </div>
      </div>

      <ol className={styles.chat} aria-live="polite" data-enter="">
        {TUTORIAL_STEPS.slice(0, step + 1).map((message, index) => (
          <li key={message} className={styles.turn}>
            <div className={styles.bubble} data-step={index}>
              <span className={styles.avatar} aria-hidden="true">
                <FinnMascot size={36} />
              </span>
              <p>{message}</p>
            </div>
            {index < step && (
              <div className={styles.reply} data-reply={index}>
                <CheckIcon aria-hidden="true" /> Got it
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className={styles.actions} data-enter="">
        {isLastStep ? (
          <Button size="lg" grow icon={<PlayIcon />} onClick={onFinish}>
            Let’s swim!
          </Button>
        ) : (
          <>
            <Button size="lg" grow icon={<ArrowRightIcon />} onClick={() => setStep(step + 1)}>
              Got it
            </Button>
            <Button variant="ghost" onClick={onFinish}>
              Skip briefing
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
