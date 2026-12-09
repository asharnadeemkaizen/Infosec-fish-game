import { memo, useRef } from 'react';
import { gsap, useGSAP, withMotion } from '@/lib/motion';
import { EnvelopeArt, JellyfishArt, SmallFishArt } from '../art';
import styles from './HomeBackdrop.module.css';

/** Envelopes dangling on fishing lines: the "phish" bait. */
const LURES = [
  { x: 170, length: 300, scale: 2.4 },
  { x: 1250, length: 220, scale: 2.1 },
  { x: 1370, length: 420, scale: 1.7 },
  { x: 330, length: 150, scale: 1.5 },
];

const SCHOOLS = [
  { y: 230, color: '#42f5e3', scale: 2.2, duration: 30, delay: 0 },
  { y: 560, color: '#ffd166', scale: 2.6, duration: 24, delay: -9 },
  { y: 700, color: '#b48cff', scale: 1.8, duration: 34, delay: -20 },
];

const BUBBLES = Array.from({ length: 14 }, (_, index) => ({
  x: 60 + ((index * 233) % 1320),
  r: 4 + (index % 4) * 3,
}));

const SEAWEED = [
  { x: 90, h: 220 },
  { x: 120, h: 150 },
  { x: 420, h: 120 },
  { x: 1040, h: 170 },
  { x: 1290, h: 240 },
  { x: 1320, h: 160 },
];

/** Full-bleed animated sea behind the title screen. Decorative only. */
export const HomeBackdrop = memo(function HomeBackdrop() {
  const rootRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      withMotion(() => {
        gsap.utils.toArray<SVGGElement>('[data-lure]').forEach((lure, index) => {
          gsap.fromTo(
            lure,
            { rotation: -3 },
            {
              rotation: 3,
              duration: 2.6 + index * 0.5,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              svgOrigin: `${LURES[index]?.x ?? 0} 0`,
            },
          );
        });
        gsap.utils.toArray<SVGGElement>('[data-school]').forEach((school, index) => {
          const config = SCHOOLS[index];
          if (!config) return;
          gsap.fromTo(
            school,
            { x: 1600 },
            { x: -300, duration: config.duration, ease: 'none', repeat: -1, delay: config.delay },
          );
        });
        gsap.fromTo(
          '[data-bubble]',
          { y: 0, autoAlpha: 0.6 },
          {
            y: -980,
            autoAlpha: 0,
            duration: 9,
            ease: 'none',
            // Each bubble loops on its own offset so the column never empties.
            stagger: { each: 0.8, repeat: -1 },
          },
        );
      }, rootRef.current);
    },
    { scope: rootRef },
  );

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg
        ref={rootRef}
        className={styles.canvas}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="home-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bff8ff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#bff8ff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[260, 640, 980].map((x) => (
          <polygon
            key={x}
            points={`${x},0 ${x + 120},0 ${x + 320},900 ${x + 40},900`}
            fill="url(#home-ray)"
          />
        ))}

        {BUBBLES.map((bubble) => (
          <circle
            key={bubble.x}
            data-bubble=""
            cx={bubble.x}
            cy={920}
            r={bubble.r}
            fill="none"
            stroke="#9fe9ff"
            strokeOpacity={0.6}
            strokeWidth={2}
          />
        ))}

        {SCHOOLS.map((school) => (
          <g key={school.y} data-school="">
            {[0, 1, 2].map((offset) => (
              <SmallFishArt
                key={offset}
                color={school.color}
                opacity={0.55}
                transform={`translate(${offset * 46} ${school.y + (offset % 2) * 26}) scale(${school.scale})`}
              />
            ))}
          </g>
        ))}

        <g transform="translate(1120 330) scale(2.6)">
          <JellyfishArt
            className="animate-bob"
            style={{ animationDuration: '5s' }}
            opacity={0.75}
          />
        </g>
        <g transform="translate(300 560) scale(1.8)">
          <JellyfishArt
            className="animate-bob"
            color="#42f5e3"
            style={{ animationDuration: '6s', animationDelay: '-2s' }}
            opacity={0.6}
          />
        </g>

        {LURES.map((lure) => (
          <g key={lure.x} data-lure="">
            <line
              x1={lure.x}
              y1={0}
              x2={lure.x}
              y2={lure.length}
              stroke="#eaf6ff"
              strokeOpacity={0.45}
              strokeWidth={2}
            />
            <path
              d={`M${lure.x} ${lure.length} v16 a10 10 0 0 1 -20 0`}
              fill="none"
              stroke="var(--lure)"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <EnvelopeArt
              transform={`translate(${lure.x - 10} ${lure.length + 46}) scale(${lure.scale}) rotate(-8)`}
            />
          </g>
        ))}

        <path d="M0 800 Q240 760 480 790 T960 780 T1440 770 V900 H0Z" fill="#2c2752" />
        <path d="M0 840 Q300 810 620 838 T1440 826 V900 H0Z" fill="#1d1a3d" />
        {SEAWEED.map((weed) => (
          <path
            key={weed.x}
            className="animate-sway"
            style={{ animationDuration: `${3 + (weed.x % 3)}s` }}
            d={`M${weed.x} 850 q-30 -${weed.h / 3} 0 -${weed.h / 2} q30 -${weed.h / 6} 0 -${weed.h / 2}`}
            fill="none"
            stroke="#1aa87d"
            strokeWidth={12}
            strokeLinecap="round"
          />
        ))}
      </svg>
    </div>
  );
});
