import type { RefObject } from 'react';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';

/**
 * Staggers a screen's `[data-enter]` children in (rise + fade) when it mounts.
 * Order follows the DOM, so reading order and motion order match.
 */
export function useScreenEnter(scope: RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      withMotion(() => {
        gsap.from('[data-enter]', {
          y: 18,
          autoAlpha: 0,
          duration: MOTION.slow,
          stagger: MOTION.stagger,
          ease: MOTION.ease.out,
          clearProps: 'transform',
        });
      }, scope.current);
    },
    { scope },
  );
}
