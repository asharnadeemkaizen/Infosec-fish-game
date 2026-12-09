import type { SVGProps } from 'react';

type GroupProps = SVGProps<SVGGElement>;

/** A glowing jellyfish centred on its bell, ~28×44 units. */
export function JellyfishArt({ color = 'var(--jelly)', ...rest }: GroupProps & { color?: string }) {
  return (
    <g {...rest}>
      <ellipse cx={0} cy={-2} rx={18} ry={16} fill={color} opacity={0.12} />
      <path
        d="M-13 0 Q-13 -16 0 -16 Q13 -16 13 0 Q6.5 -3 0 0 Q-6.5 -3 -13 0 Z"
        fill={color}
        opacity={0.85}
      />
      <path
        d="M-8 0 q-3 8 0 16 M-2.5 0 q3 9 0 20 M3 0 q-3 8 0 15 M8.5 0 q3 7 0 13"
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.7}
      />
      <circle cx={-4} cy={-9} r={2} fill="#fff" opacity={0.6} />
    </g>
  );
}

/** A small background fish facing left, ~22×12 units. */
export function SmallFishArt({ color, ...rest }: GroupProps & { color: string }) {
  return (
    <g {...rest}>
      <path d="M-11 0 Q-4 -7 5 -4 L11 -7 L9 0 L11 7 L5 4 Q-4 7 -11 0 Z" fill={color} />
      <circle cx={-6} cy={-1} r={1.3} fill="#0b1026" />
    </g>
  );
}

/** A five-armed starfish centred on (0, 0), ~20 units across. */
export function StarfishArt({ color = '#ffb86b', ...rest }: GroupProps & { color?: string }) {
  return (
    <g {...rest}>
      <path
        d="M0 -10 L3 -3.2 L10 -3 L4.6 1.6 L6.4 9 L0 4.8 L-6.4 9 L-4.6 1.6 L-10 -3 L-3 -3.2 Z"
        fill={color}
        stroke="#e0833d"
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </g>
  );
}

/** A little crab sitting on the seabed, ~30×16 units. */
export function CrabArt({ color = '#ff6b6b', ...rest }: GroupProps & { color?: string }) {
  return (
    <g {...rest}>
      <path
        d="M-9 4 l-5 5 M-5 5 l-3 5 M9 4 l5 5 M5 5 l3 5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <ellipse rx={10} ry={6.5} fill={color} />
      <path d="M-9 -3 q-6 -4 -5 -9 M9 -3 q6 -4 5 -9" fill="none" stroke={color} strokeWidth={2} />
      <circle cx={-14} cy={-12} r={3.4} fill={color} />
      <circle cx={14} cy={-12} r={3.4} fill={color} />
      <circle cx={-3} cy={-5} r={1.6} fill="#0b1026" />
      <circle cx={3} cy={-5} r={1.6} fill="#0b1026" />
    </g>
  );
}
