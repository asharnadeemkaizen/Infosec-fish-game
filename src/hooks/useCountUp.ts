import { useRef, type RefObject } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/motion';

interface CountUpOptions {
  /** Seconds to count from the previous value to the new one. */
  duration?: number;
  /** Start counting from this value on first render instead of showing `value` immediately. */
  from?: number;
  /** Delay before counting starts, in seconds. */
  delay?: number;
}

/**
 * Animates the text of `ref` from its previous value to `value` with GSAP.
 * The element's text is owned by this hook — render it empty in JSX.
 * With reduced motion the number is written immediately.
 */
export function useCountUp(
  ref: RefObject<HTMLElement | null>,
  value: number,
  { duration = 0.6, from, delay = 0 }: CountUpOptions = {},
): void {
  const proxy = useRef<{ value: number } | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const write = (n: number) => {
        el.textContent = Math.round(n).toLocaleString();
      };

      if (!proxy.current) {
        proxy.current = { value: from ?? value };
        write(proxy.current.value);
        if (from === undefined) return;
      }

      if (prefersReducedMotion()) {
        proxy.current.value = value;
        write(value);
        return;
      }

      const state = proxy.current;
      gsap.to(state, {
        value,
        duration,
        delay,
        ease: 'power2.out',
        overwrite: true,
        onUpdate: () => write(state.value),
      });
    },
    { dependencies: [value] },
  );
}
