import type { SVGProps } from 'react';

/** A floating email centred on (0, 0), 34×24 scene units: envelope, flap and a wax seal. */
export function EnvelopeArt(props: SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      <rect x={-17} y={-12} width={34} height={24} rx={3.5} fill="var(--envelope)" />
      <path d="M-17 10 L-4 0 M17 10 L4 0" stroke="#c9dbef" strokeWidth={1.4} />
      <path
        d="M-16 -11 L0 2 L16 -11"
        fill="none"
        stroke="var(--envelope-flap)"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={2} r={3} fill="var(--envelope-flap)" />
    </g>
  );
}
