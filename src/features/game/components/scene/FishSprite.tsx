import type { Vector } from '@/lib/geometry';
import type { Facing } from '../../types';
import { EnvelopeArt, FinnArt } from '../art';

interface FishSpriteProps {
  position: Vector;
  facing: Facing;
  /** Draw an envelope in the fish's mouth. */
  holdingEmail: boolean;
  hooked: boolean;
}

const SCALE = 0.7;

/** Finn in the sea. The artwork faces left; facing right mirrors it. */
export function FishSprite({ position, facing, holdingEmail, hooked }: FishSpriteProps) {
  const scaleX = facing === 'left' ? SCALE : -SCALE;

  return (
    <g transform={`translate(${position.x} ${position.y})`}>
      <g className={hooked ? 'fish-hooked' : 'animate-bob'}>
        <g transform={`scale(${scaleX} ${SCALE})`}>
          <FinnArt mood={hooked ? 'worried' : 'happy'} />
          {holdingEmail && <EnvelopeArt transform="translate(-48 6) rotate(-20)" />}
        </g>
      </g>
    </g>
  );
}
