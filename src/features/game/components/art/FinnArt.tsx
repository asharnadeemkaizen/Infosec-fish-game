import type { SVGProps } from 'react';

export type FinnMood = 'happy' | 'worried';

interface FinnArtProps extends SVGProps<SVGGElement> {
  mood?: FinnMood;
}

/**
 * Finn, drawn facing left and centred on (0, 0), about 92×52 units.
 * Flat shapes only (no gradients or filters) so it stays cheap to re-render every frame.
 */
export function FinnArt({ mood = 'happy', ...rest }: FinnArtProps) {
  return (
    <g {...rest}>
      {/* tail */}
      <path d="M28 0 L54 -19 Q49 0 54 19 Z" fill="var(--fish-fin)" />
      {/* dorsal and belly fins */}
      <path d="M-8 -17 Q4 -34 20 -15 Z" fill="var(--fish-fin)" />
      <path d="M2 15 Q10 27 18 13 Z" fill="var(--fish-fin)" />
      {/* body */}
      <ellipse rx={36} ry={20} fill="var(--fish-body)" />
      {/* belly highlight and stripe */}
      <path d="M-30 6 Q-4 20 26 6 Q-2 14 -30 6 Z" fill="#ffd29a" opacity={0.8} />
      <path
        d="M2 -19 Q-4 0 2 19"
        fill="none"
        stroke="#e8661a"
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* side fin */}
      <path d="M-2 2 Q8 -2 12 8 Q4 12 -2 2 Z" fill="var(--fish-fin)" />
      {/* eye with shine */}
      <circle cx={-19} cy={-5} r={6} fill="#fff" />
      <circle cx={-20} cy={-5} r={3} fill="#0b1026" />
      <circle cx={-21} cy={-6.5} r={1.1} fill="#fff" />
      {/* mouth */}
      <path
        d={mood === 'happy' ? 'M-33 6 Q-27 12 -21 7' : 'M-33 10 Q-27 4 -21 9'}
        fill="none"
        stroke="#7a3a00"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Standalone Finn for screens outside the sea (splash, tutorial avatar, results). */
export function FinnMascot({
  size = 96,
  mood = 'happy',
  title,
}: {
  size?: number;
  mood?: FinnMood;
  title?: string;
}) {
  return (
    <svg
      width={size}
      height={size * 0.62}
      viewBox="-60 -38 120 76"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <FinnArt mood={mood} />
    </svg>
  );
}
