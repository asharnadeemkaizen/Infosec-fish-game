import { useEffect, useId, useRef, type ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';
import styles from './Dialog.module.css';

export interface DialogProps {
  title: ReactNode;
  /** Optional icon shown beside the title. */
  icon?: ReactNode;
  /** Colours the title and edge glow to match the outcome; `danger` also shakes the panel. */
  tone?: 'success' | 'danger' | 'neutral';
  children: ReactNode;
}

const FOCUSABLE =
  'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * A modal dialog with a dimmed backdrop. Moves focus inside on open, keeps Tab
 * within the dialog and restores focus to the previous element on close.
 */
export function Dialog({ title, icon, tone = 'neutral', children }: DialogProps) {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      withMotion(() => {
        const tl = gsap.timeline({ defaults: { duration: MOTION.slow } });
        tl.from(rootRef.current, { autoAlpha: 0, duration: MOTION.base })
          .from(panelRef.current, { y: 16, scale: 0.94, autoAlpha: 0, ease: MOTION.ease.pop }, '<')
          .from(
            '[data-dialog-icon]',
            { scale: 0, rotation: -30, ease: MOTION.ease.stamp },
            '-=0.12',
          );
        if (tone === 'danger') {
          tl.to(panelRef.current, {
            keyframes: { x: [0, -10, 9, -6, 4, 0] },
            duration: 0.4,
            ease: 'none',
          });
        }
      }, rootRef.current);
    },
    { scope: rootRef },
  );

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    (panel.querySelector<HTMLElement>(FOCUSABLE) ?? panel).focus();

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener('keydown', trapFocus);
    return () => {
      panel.removeEventListener('keydown', trapFocus);
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.backdrop}>
      <div
        ref={panelRef}
        className={classNames(styles.panel, styles[tone])}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className={styles.header}>
          {icon && (
            <span className={styles.icon} data-dialog-icon="" aria-hidden="true">
              {icon}
            </span>
          )}
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
}
