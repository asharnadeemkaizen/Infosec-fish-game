import { memo } from 'react';
import { CrabArt, JellyfishArt, SmallFishArt, StarfishArt } from '../art';

const FLOOR_Y = 246;

interface Seaweed {
  x: number;
  height: number;
  color: string;
  delay: number;
}

interface Coral {
  x: number;
  lift: number;
  color: string;
}

interface Swimmer {
  y: number;
  scale: number;
  color: string;
  duration: number;
  delay: number;
}

const LIGHT_RAYS = [60, 170, 290];

const SEAWEED: readonly Seaweed[] = [
  { x: 70, height: 90, color: '#21c08c', delay: 0 },
  { x: 84, height: 60, color: '#14966f', delay: 0.6 },
  { x: 255, height: 100, color: '#21c08c', delay: 0.3 },
  { x: 272, height: 70, color: '#1aa87d', delay: 1 },
  { x: 215, height: 50, color: '#14966f', delay: 0.9 },
  { x: 372, height: 80, color: '#21c08c', delay: 0.5 },
];

const CORAL: readonly Coral[] = [
  { x: 38, lift: 10, color: '#ff7ad9' },
  { x: 150, lift: -6, color: '#b48cff' },
  { x: 318, lift: 6, color: '#ff7ad9' },
  { x: 385, lift: -2, color: '#42f5e3' },
];

/** Background fish that cross the scene from right to left. */
const SWIMMERS: readonly Swimmer[] = [
  { y: 40, scale: 0.8, color: '#7fd6ff', duration: 18, delay: -11 },
  { y: 122, scale: 0.9, color: '#ffd166', duration: 16, delay: -5 },
  { y: 130, scale: 1, color: '#42f5e3', duration: 16, delay: -3 },
  { y: 142, scale: 0.7, color: '#ffd166', duration: 16, delay: -4.2 },
  { y: 170, scale: 1.2, color: '#b48cff', duration: 22, delay: -14 },
];

const seaweedPath = ({ x, height }: Seaweed) =>
  `M${x} ${FLOOR_Y} q-12 -${height / 3} 0 -${height / 2} q12 -${height / 6} 0 -${height / 2}`;

const coralPath = ({ x, lift }: Coral) =>
  `M${x} ${FLOOR_Y} V${212 - lift} M${x} 232 l-14 -14 M${x} 222 l14 -16 M${x} 238 l13 -10`;

/** Static seabed and ambient wildlife. Memoised: it never changes between frames. */
export const SeaDecor = memo(function SeaDecor() {
  return (
    <g aria-hidden="true">
      {LIGHT_RAYS.map((x) => (
        <polygon
          key={x}
          points={`${x},0 ${x + 40},0 ${x + 90},260 ${x + 10},260`}
          fill="#bff8ff"
          opacity={0.05}
        />
      ))}

      <g transform="translate(330 96)">
        <JellyfishArt className="animate-bob" style={{ animationDuration: '4s' }} />
      </g>
      <g transform="translate(36 150) scale(0.7)">
        <JellyfishArt
          className="animate-bob"
          color="#42f5e3"
          style={{ animationDuration: '5s', animationDelay: '-2s' }}
        />
      </g>

      {SWIMMERS.map((swimmer) => (
        <g
          key={`${swimmer.y}-${swimmer.color}`}
          className="animate-swim"
          style={{ animationDuration: `${swimmer.duration}s`, animationDelay: `${swimmer.delay}s` }}
        >
          <SmallFishArt
            color={swimmer.color}
            transform={`translate(0 ${swimmer.y}) scale(${swimmer.scale})`}
          />
        </g>
      ))}

      <path d="M0 240 Q100 224 200 238 T400 234 V260 H0Z" fill="var(--sea-floor)" />
      <path d="M0 246 Q120 236 220 246 T400 244 V260 H0Z" fill="#2c2752" />
      <ellipse cx={110} cy={238} rx={20} ry={11} fill="#7c5cd6" />
      <ellipse cx={352} cy={240} rx={16} ry={9} fill="#5a7be0" />

      {CORAL.map((coral) => (
        <path
          key={coral.x}
          d={coralPath(coral)}
          fill="none"
          stroke={coral.color}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ))}

      {SEAWEED.map((weed) => (
        <path
          key={weed.x}
          className="animate-sway"
          style={{ animationDelay: `${weed.delay}s` }}
          d={seaweedPath(weed)}
          fill="none"
          stroke={weed.color}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}

      <StarfishArt transform="translate(196 246)" />
      <g transform="translate(232 244)">
        <CrabArt className="animate-bob" />
      </g>
    </g>
  );
});
