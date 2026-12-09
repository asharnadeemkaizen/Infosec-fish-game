import type { Vector } from '@/lib/geometry';

/** A fishing line dropping from the surface with the hook caught just above `at`. */
export function FishingHook({ at }: { at: Vector }) {
  const hookTop = at.y - 20;
  return (
    <g>
      <line x1={at.x} y1={0} x2={at.x} y2={hookTop} stroke="var(--foam)" strokeOpacity={0.8} />
      <path
        d={`M${at.x} ${hookTop} v10 a6 6 0 0 1 -12 0`}
        fill="none"
        stroke="var(--lure)"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
}
