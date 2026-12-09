import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

/** Motion tokens for GSAP, mirroring the CSS custom properties in styles/tokens.css. */
export const MOTION = {
  fast: 0.15,
  base: 0.22,
  slow: 0.3,
  /** Stagger between items in an entrance. */
  stagger: 0.06,
  ease: {
    out: 'power3.out',
    in: 'power2.in',
    inOut: 'power2.inOut',
    pop: 'back.out(1.8)',
    stamp: 'back.out(2.6)',
  },
} as const;

gsap.defaults({ duration: MOTION.base, ease: MOTION.ease.out });

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** True when the user asked the OS for less motion. Safe to call during SSR (returns false). */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Runs a GSAP setup only when motion is allowed; with reduced motion the elements simply
 * stay in their final state. The setup runs synchronously inside the caller's useGSAP
 * context, so every tween it creates is owned (and reverted) by that component.
 *
 * `_scope` is kept for call-site readability; selector scoping comes from useGSAP.
 */
export function withMotion(setup: () => void, _scope?: Element | null): void {
  if (!prefersReducedMotion()) setup();
}

export { gsap, useGSAP };
