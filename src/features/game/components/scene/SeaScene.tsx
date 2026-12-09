import { useRef, type PointerEvent } from 'react';
import type { Vector } from '@/lib/geometry';
import { gsap, useGSAP, withMotion } from '@/lib/motion';
import { SCENE } from '../../config';
import type { Fish, FloatingEmail } from '../../types';
import { EnvelopeArt } from '../art';
import { FishingHook } from './FishingHook';
import { FishSprite } from './FishSprite';
import { SeaDecor } from './SeaDecor';
import styles from './SeaScene.module.css';

interface SeaSceneProps {
  emails: readonly FloatingEmail[];
  fish: Fish;
  /** The email a bite would catch right now; it gets highlighted. */
  biteTargetId: string | null;
  /** Id of the email in Finn's mouth (null when swimming free). */
  heldId: string | null;
  hooked: boolean;
  onSwimTo: (target: Vector) => void;
}

const BUBBLES = [
  { x: 60, r: 4 },
  { x: 150, r: 6 },
  { x: 310, r: 8 },
  { x: 350, r: 10 },
];

/** Converts a pointer position into SVG scene coordinates. */
function toScenePoint(event: PointerEvent<SVGSVGElement>): Vector | null {
  const matrix = event.currentTarget.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  return { x: point.x, y: point.y };
}

export function SeaScene({ emails, fish, biteTargetId, heldId, hooked, onSwimTo }: SeaSceneProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  // Chomp: a quick squash-and-stretch whenever Finn bites or spits out an email.
  useGSAP(
    () => {
      withMotion(() => {
        gsap.fromTo(
          '[data-fish-chomp]',
          { scale: 1 },
          {
            scale: 1.18,
            duration: 0.09,
            yoyo: true,
            repeat: 1,
            ease: 'power2.out',
            transformOrigin: '50% 50%',
          },
        );
      });
    },
    { scope: svgRef, dependencies: [heldId], revertOnUpdate: true },
  );

  // Hooked: the line drops in and Finn thrashes until the feedback dialog closes.
  useGSAP(
    () => {
      if (!hooked) return;
      withMotion(() => {
        gsap.from('[data-hook]', { y: -140, duration: 0.35, ease: 'power2.out' });
        gsap.to('[data-fish-chomp]', {
          rotation: 6,
          x: 2,
          duration: 0.12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '50% 50%',
        });
      });
    },
    { scope: svgRef, dependencies: [hooked], revertOnUpdate: true },
  );

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    const point = toScenePoint(event);
    if (point) onSwimTo(point);
  };

  return (
    <div className={styles.scene}>
      <svg
        ref={svgRef}
        className={styles.canvas}
        viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}
        role="application"
        aria-label="The sea. Swim with the arrow keys or tap a spot, and press Space to bite an email."
        tabIndex={0}
        onPointerDown={handlePointerDown}
      >
        {BUBBLES.map((bubble, index) => (
          <circle
            key={bubble.x}
            className={`${styles.bubble} animate-rise`}
            cx={bubble.x}
            cy={SCENE.height + 10}
            r={bubble.r}
            style={{ animationDelay: `${index * 1.4}s` }}
          />
        ))}

        <SeaDecor />

        {emails.map((floating, index) => (
          <g
            key={floating.email.id}
            transform={`translate(${floating.position.x} ${floating.position.y})`}
          >
            <g className="animate-bob" style={{ animationDelay: `${index * 0.37}s` }}>
              {floating.email.id === biteTargetId && (
                <rect className={styles.inReach} x={-23} y={-18} width={46} height={36} rx={8} />
              )}
              <EnvelopeArt />
            </g>
          </g>
        ))}

        {hooked && (
          <g data-hook="">
            <FishingHook at={fish.position} />
          </g>
        )}

        <g data-fish-chomp="" style={{ transformBox: 'fill-box' }}>
          <FishSprite
            position={fish.position}
            facing={fish.facing}
            holdingEmail={heldId !== null}
            hooked={hooked}
          />
        </g>
      </svg>
    </div>
  );
}
