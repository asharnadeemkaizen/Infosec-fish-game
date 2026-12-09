import { useRef } from 'react';
import { MailIcon, SearchIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { gsap, MOTION, useGSAP, withMotion } from '@/lib/motion';
import { RULES } from '../../config';
import type { Email } from '../../types';
import styles from './EmailCard.module.css';

interface EmailCardProps {
  /** The email in the fish's mouth, or `null` while swimming. */
  email: Email | null;
  inspected: boolean;
  canInspect: boolean;
  onInspect: () => void;
}

const senderInitial = (from: string) => from.trim().charAt(0).toUpperCase() || '?';

/** The question panel: how to play while swimming, the bitten email once Finn has one. */
export function EmailCard({ email, inspected, canInspect, onInspect }: EmailCardProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      withMotion(() => {
        gsap.from('[data-mail-line]', {
          y: 10,
          autoAlpha: 0,
          duration: MOTION.base,
          stagger: MOTION.stagger,
        });
      });
    },
    { scope: rootRef, dependencies: [email?.id ?? null], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (!inspected) return;
      withMotion(() => {
        gsap.from('[data-inspect]', { y: -8, autoAlpha: 0, duration: MOTION.base });
      });
    },
    { scope: rootRef, dependencies: [inspected], revertOnUpdate: true },
  );

  return (
    <section
      ref={rootRef}
      className={styles.card}
      aria-live="polite"
      aria-labelledby="email-heading"
    >
      <h2 id="email-heading" className={styles.heading}>
        <MailIcon aria-hidden="true" />
        {email ? 'Is this email phishing?' : 'Swim to an email'}
      </h2>

      {email ? (
        <>
          <article className={styles.mail}>
            <div className={styles.sender} data-mail-line="">
              <span className={styles.avatar} aria-hidden="true">
                {senderInitial(email.from)}
              </span>
              <dl className={styles.fields}>
                <div>
                  <dt>From</dt>
                  <dd className={styles.address}>{email.from}</dd>
                </div>
                <div>
                  <dt>Subject</dt>
                  <dd className={styles.subject}>{email.subject}</dd>
                </div>
              </dl>
            </div>
            <p className={styles.body} data-mail-line="">
              {email.body}
            </p>
          </article>

          {inspected ? (
            <dl className={styles.inspected} data-inspect="">
              <div>
                <dt>Reply-to</dt>
                <dd className={styles.address}>{email.replyTo}</dd>
              </div>
              <div>
                <dt>Link goes to</dt>
                <dd className={styles.address}>{email.linkTarget}</dd>
              </div>
            </dl>
          ) : (
            canInspect && (
              // GSAP animates this wrapper, never the Button: the Button's own CSS
              // transitions on transform/opacity would fight the tween.
              <div className={styles.inspect} data-mail-line="">
                <Button variant="secondary" icon={<SearchIcon />} onClick={onInspect}>
                  Inspect sender and link (−{RULES.inspectTimeCost}s)
                </Button>
              </div>
            )
          )}
        </>
      ) : (
        <div className={styles.howTo} data-mail-line="">
          <p>Bite an email to read it, then decide if it’s phishing.</p>
          <p className={styles.touchHint}>
            Tap the sea to swim, then tap Bite when an email glows.
          </p>
          <ul className={styles.keys}>
            <li>
              <span className={styles.keyGroup}>
                <kbd>←</kbd>
                <kbd>↑</kbd>
                <kbd>↓</kbd>
                <kbd>→</kbd>
              </span>
              or tap the sea to swim
            </li>
            <li>
              <span className={styles.keyGroup}>
                <kbd>Space</kbd>
              </span>
              to bite, again to spit out
            </li>
            <li>
              <span className={styles.keyGroup}>
                <kbd>Y</kbd>
                <kbd>N</kbd>
              </span>
              to call it phishing or safe
            </li>
          </ul>
          <p className={styles.hint}>
            A glowing outline means you’re close enough to bite. Correct answers add{' '}
            {RULES.correctAnswerTimeBonus} seconds.
          </p>
        </div>
      )}
    </section>
  );
}
