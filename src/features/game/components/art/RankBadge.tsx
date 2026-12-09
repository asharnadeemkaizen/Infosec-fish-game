import type { RankGrade } from '../../logic/rank';

export const RANK_COLORS: Readonly<Record<RankGrade, string>> = {
  S: 'var(--jelly)',
  A: 'var(--biolume)',
  B: 'var(--kelp)',
  C: 'var(--lure)',
  D: 'var(--coral)',
};

interface RankBadgeProps {
  grade: RankGrade;
  size?: number;
  /** Accessible name; omit when the grade is already described by nearby text. */
  title?: string;
  /** Draw a dimmed, outline-only badge (a rank not reached yet). */
  muted?: boolean;
}

/** A shell-shaped crest with the grade letter. */
export function RankBadge({ grade, size = 96, title, muted = false }: RankBadgeProps) {
  const color = RANK_COLORS[grade];
  return (
    <svg
      width={size}
      height={size * 1.1}
      viewBox="0 0 100 110"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      overflow="visible"
    >
      <path
        d="M50 4 L92 22 V58 C92 82 74 98 50 106 C26 98 8 82 8 58 V22 Z"
        fill={muted ? 'var(--color-raised)' : color}
        stroke={muted ? 'var(--color-border)' : '#04101f'}
        strokeWidth={muted ? 3 : 0}
      />
      {!muted && (
        <path
          d="M50 14 L83 28 V58 C83 77 69 90 50 96 C31 90 17 77 17 58 V28 Z"
          fill="none"
          stroke="#04101f"
          strokeOpacity={0.35}
          strokeWidth={3}
        />
      )}
      <text
        x={50}
        y={74}
        textAnchor="middle"
        fontSize={50}
        fill={muted ? 'var(--mist)' : '#04101f'}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {grade}
      </text>
    </svg>
  );
}
