import { gsap } from '@/lib/motion';
import styles from './Celebration.module.css';

const CONFETTI_COUNT = 40;
const BUBBLE_COUNT = 12;

/** Brand palette only, so the burst feels like part of the game rather than stock confetti. */
const CONFETTI_COLORS = [
  'var(--jelly)',
  'var(--biolume)',
  'var(--lure)',
  'var(--kelp)',
  'var(--foam)',
];
const SHAPES = ['ribbon', 'ribbon', 'dot', 'spark'] as const;

/**
 * The particles behind the rank badge. They render invisible; `buildCelebration` animates
 * them. A win gets shockwave rings plus one burst of confetti; a loss gets a few calm bubbles.
 */
export function Celebration({ celebrate }: { celebrate: boolean }) {
  return (
    <div className={styles.layer} aria-hidden="true">
      <span className={styles.ring} data-ring="" />
      <span className={styles.ring} data-ring="" />
      {celebrate
        ? Array.from({ length: CONFETTI_COUNT }, (_, index) => (
            <span
              key={index}
              data-confetti=""
              className={`${styles.piece} ${styles[SHAPES[index % SHAPES.length] ?? 'dot']}`}
              style={{ color: CONFETTI_COLORS[index % CONFETTI_COLORS.length] }}
            />
          ))
        : Array.from({ length: BUBBLE_COUNT }, (_, index) => (
            <span key={index} data-bubble="" className={`${styles.piece} ${styles.bubble}`} />
          ))}
    </div>
  );
}

/**
 * Builds the celebration as its own timeline, to be nested in the results reveal.
 * Must be called inside the results screen's useGSAP callback (selectors are scoped there).
 * About 2s long: burst, gravity, fade. No loops, so it never competes with the content.
 */
export function buildCelebration(won: boolean): gsap.core.Timeline {
  const tl = gsap.timeline();
  const random = gsap.utils.random;

  tl.fromTo(
    '[data-ring]',
    { scale: 0.3, autoAlpha: won ? 0.9 : 0.4 },
    { scale: won ? 2.6 : 1.8, autoAlpha: 0, duration: 0.8, ease: 'power2.out', stagger: 0.16 },
    0,
  );

  if (won) {
    gsap.utils.toArray<HTMLElement>('[data-confetti]').forEach((piece) => {
      // Fan mostly upwards and outwards, then fall with a little sideways drift.
      const angle = random(-170, -10) * (Math.PI / 180);
      const distance = random(110, 260);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      const spin = random(-540, 540);
      tl.fromTo(
        piece,
        { x: 0, y: 0, scale: 0, rotation: 0, autoAlpha: 1 },
        { x, y, scale: random(0.8, 1.2), rotation: spin / 2, duration: 0.55, ease: 'power3.out' },
        random(0, 0.08),
      ).to(
        piece,
        {
          x: x + random(-50, 50),
          y: y + random(220, 340),
          rotation: spin,
          duration: random(1.1, 1.5),
          ease: 'power1.in',
          keyframes: { autoAlpha: [1, 1, 0] },
        },
        '>-0.05',
      );
    });
  } else {
    gsap.utils.toArray<HTMLElement>('[data-bubble]').forEach((bubble, index) => {
      tl.fromTo(
        bubble,
        { x: random(-140, 140), y: 60, scale: random(0.5, 1.1), autoAlpha: 0 },
        {
          y: random(-180, -120),
          duration: random(1.6, 2.2),
          ease: 'sine.out',
          keyframes: { autoAlpha: [0, 0.55, 0] },
        },
        index * 0.08,
      );
    });
  }

  return tl;
}
