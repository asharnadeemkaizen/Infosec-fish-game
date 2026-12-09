import { createIcon } from './Icon';

export type { IconProps } from './Icon';

export const PlayIcon = createIcon(
  'Play',
  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />,
  {
    filled: true,
  },
);

export const ReplayIcon = createIcon(
  'Replay',
  <>
    <path d="M3 12a9 9 0 1 0 3-6.7" />
    <path d="M3 4v5h5" />
  </>,
);

export const HomeIcon = createIcon(
  'Home',
  <>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </>,
);

export const SkipIcon = createIcon(
  'Skip',
  <>
    <path d="m5 5 8 7-8 7" />
    <path d="m12 5 8 7-8 7" />
  </>,
);

export const SearchIcon = createIcon(
  'Search',
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </>,
);

export const CheckIcon = createIcon('Check', <path d="m4.5 12.5 5 5 10-11" />);

export const CrossIcon = createIcon(
  'Cross',
  <>
    <path d="M6 6l12 12" />
    <path d="M18 6 6 18" />
  </>,
);

export const FlameIcon = createIcon(
  'Flame',
  <path d="M12 2.5c.6 3.2 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.2-3.9 2.3-5 .3 1.7 1.2 2.7 2.2 3 .2-3.5-.4-6.3 1-9Z" />,
  { filled: true },
);

export const ClockIcon = createIcon(
  'Clock',
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>,
);

export const MailIcon = createIcon(
  'Mail',
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 7 8.5-7" />
  </>,
);

export const HookIcon = createIcon(
  'Hook',
  <>
    <path d="M14 2v11a5 5 0 0 1-10 0v-2" />
    <path d="m4 11 3 2" />
  </>,
);

export const ShieldIcon = createIcon(
  'Shield',
  <>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
    <path d="m8.5 12 2.5 2.5 4.5-5" />
  </>,
);

export const AlertIcon = createIcon(
  'Alert',
  <>
    <path d="M10.3 3.9 2.5 17.5A2 2 0 0 0 4.2 20.5h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </>,
);

export const SparkleIcon = createIcon(
  'Sparkle',
  <path d="M12 2.5c.5 4.6 2.9 7 7.5 7.5-4.6.5-7 2.9-7.5 7.5-.5-4.6-2.9-7-7.5-7.5 4.6-.5 7-2.9 7.5-7.5Z" />,
  { filled: true },
);

export const ArrowUpIcon = createIcon('ArrowUp', <path d="m6 14 6-6 6 6" />);
export const ArrowDownIcon = createIcon('ArrowDown', <path d="m6 10 6 6 6-6" />);
export const ArrowLeftIcon = createIcon('ArrowLeft', <path d="m14 6-6 6 6 6" />);
export const ArrowRightIcon = createIcon('ArrowRight', <path d="m10 6 6 6-6 6" />);

/** Finn's silhouette, used for lives. */
export const FishIcon = createIcon(
  'Fish',
  <path
    fillRule="evenodd"
    d="M2.5 12c2.2-3.6 5.6-5.5 9.5-5.5 2.6 0 4.6.9 6.3 2.4L21.5 6v12l-3.2-2.9c-1.7 1.5-3.7 2.4-6.3 2.4-3.9 0-7.3-1.9-9.5-5.5Zm5.3-1.7a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"
  />,
  { filled: true },
);

export const HeartIcon = createIcon(
  'Heart',
  <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z" />,
);

export const TargetIcon = createIcon(
  'Target',
  <>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="0.8" />
  </>,
);
