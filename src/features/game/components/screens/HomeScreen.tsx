import { useEffect, useEffectEvent, useRef } from 'react';
import { PlayIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';
import type { BestScore } from '../../hooks/useBestScore';
import { FinnMascot, RankBadge } from '../art';
import { HomeBackdrop } from './HomeBackdrop';
import styles from './HomeScreen.module.css';

interface HomeScreenProps {
  best: BestScore | null;
  /** Primary action: the briefing with Finn, then the round. */
  onPlay: () => void;
  /** For returning players: skip the briefing. */
  onQuickStart: () => void;
}

/** The title screen: an animated sea, the logo, Finn and one big Play button. */
export function HomeScreen({ best, onPlay, onQuickStart }: HomeScreenProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      withMotion(() => {
        const tl = gsap.timeline({ defaults: { ease: MOTION.ease.out } });
        tl.from('[data-logo-word]', {
          y: -60,
          rotation: (index: number) => (index % 2 ? 8 : -8),
          autoAlpha: 0,
          duration: 0.5,
          ease: MOTION.ease.stamp,
          stagger: 0.12,
        })
          .from('[data-finn]', { x: -220, autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, 0.15)
          .from(
            '[data-speech]',
            {
              scale: 0,
              autoAlpha: 0,
              transformOrigin: '0% 100%',
              duration: MOTION.slow,
              ease: MOTION.ease.pop,
            },
            '-=0.15',
          )
          .from(
            '[data-enter]',
            { y: 20, autoAlpha: 0, duration: MOTION.slow, stagger: MOTION.stagger },
            '-=0.25',
          );

        // Idle loops once the entrance is done.
        gsap.to('[data-finn-body]', {
          y: -10,
          rotation: -3,
          duration: 1.6,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
        gsap.to('[data-logo-word]', {
          y: -4,
          duration: 2.2,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          stagger: { each: 0.3, from: 'start' },
          delay: 1,
        });
      }, rootRef.current);
    },
    { scope: rootRef },
  );

  // Enter starts the game when nothing in particular has focus (a focused button keeps its own Enter).
  const onEnter = useEffectEvent(onPlay);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return;
      const target = event.target;
      const idle =
        !(target instanceof HTMLElement) ||
        target === document.body ||
        target.dataset.screen !== undefined;
      if (!idle) return;
      event.preventDefault();
      onEnter();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section ref={rootRef} className={styles.home} aria-labelledby="game-title">
      <HomeBackdrop />

      <div className={styles.hero}>
        <p className={styles.eyebrow} data-enter="">
          A phishing awareness arcade
        </p>

        <h1 id="game-title" className={styles.logo}>
          <span className={styles.logoPhish} data-logo-word="">
            Phish
          </span>
          <span className={styles.logoOr} data-logo-word="">
            or
          </span>
          <span className={styles.logoFish} data-logo-word="">
            Fish?
          </span>
        </h1>

        <div className={styles.finnStage}>
          <div className={styles.finn} data-finn="">
            <div data-finn-body="">
              <span className={styles.finnFlip}>
                <FinnMascot size={168} />
              </span>
            </div>
          </div>
          <p className={styles.speech} data-speech="">
            Psst! Some of these emails are bait. Help me spot them!
          </p>
        </div>

        <p className={styles.tagline} data-enter="">
          Swim Finn through a sea of floating emails, bite the suspicious ones, and call out the
          phish before the hooks get him.
        </p>

        <div className={styles.cta} data-enter="">
          <span className={styles.pulse}>
            <Button size="lg" icon={<PlayIcon />} className={styles.play} onClick={onPlay}>
              Play
            </Button>
          </span>
          <p className={styles.hint}>
            or press <kbd>Enter</kbd>
          </p>
          <Button variant="ghost" onClick={onQuickStart}>
            Skip the briefing and dive in
          </Button>
        </div>

        {best && (
          <p className={styles.best} data-enter="">
            <RankBadge grade={best.grade} size={28} />
            <span>
              Your best: <strong>{best.score.toLocaleString()} points</strong>, rank {best.grade}.
              Can you beat it?
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
