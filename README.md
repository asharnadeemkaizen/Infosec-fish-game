# Phish or Fish?

An ocean-themed phishing awareness game. Swim Finn the fish to floating emails, bite one to read
it, and decide whether it's phishing. Inspect the real sender and link when unsure, build streaks
for score multipliers, and tag the red flags on phish you catch for bonus points.

Built with [Astro](https://astro.build) and a single React island for the interactive game.

## Getting started

Requires Node.js `>=22.23.4` (see `.nvmrc`) and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # http://localhost:4321
```

## Scripts

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `pnpm dev`        | Start the dev server with hot reload              |
| `pnpm build`      | Type-check, then build the static site to `dist/` |
| `pnpm preview`    | Serve the production build locally                |
| `pnpm test`       | Run unit tests once (Vitest)                      |
| `pnpm test:watch` | Run tests in watch mode                           |
| `pnpm lint`       | Lint with ESLint (TypeScript, React hooks, a11y)  |
| `pnpm format`     | Format with Prettier                              |
| `pnpm check`      | Type-check `.astro`, `.ts` and `.tsx` files       |
| `pnpm validate`   | Lint, format check, type-check and test           |

## How to play

- **Swim:** arrow keys / WASD, tap the sea, or the on-screen pad on touch devices.
- **Bite / spit out:** <kbd>Space</kbd> or the **Bite** button. A glowing outline shows when an email
  is in reach.
- **Answer:** **Phishing** (<kbd>Y</kbd>) or **Safe** (<kbd>N</kbd>). Correct answers add 10 seconds;
  wrong ones cost one of your 2 lives.
- **Inspect** reveals the reply-to and real link target for 4 seconds of clock.
- Win with at least 7 correct answers and a life to spare. Rounds are ranked S to D, and your best
  score is saved in the browser (`localStorage`).

## Project structure

```text
src/
├── pages/                  # Astro routes (file-based routing)
│   └── index.astro         # Mounts the game island
├── layouts/                # Page shells (<head>, meta, global styles)
├── styles/                 # Global CSS: design tokens, reset, ambient keyframes
├── components/ui/          # Reusable, app-agnostic UI primitives (Button, Dialog)
├── components/icons/       # SVG icon set (24px grid, currentColor)
├── hooks/                  # Generic hooks (score count-up, screen entrance)
├── lib/                    # Generic helpers: geometry, random, GSAP setup + motion tokens
├── test/                   # Test utilities (seeded RNG)
└── features/game/          # Everything specific to the game, grouped by feature
    ├── index.ts            # Public API of the feature
    ├── config.ts           # Tunable rules, bounds and speeds in one place
    ├── types.ts            # Domain types
    ├── data/               # Static content: emails, red flags, tutorial text
    ├── logic/              # Pure functions: deck, movement, scoring, rank, results report
    ├── state/              # Reducer + selectors (pure, fully unit-tested)
    ├── hooks/              # React glue: game loop, input, controller, best score
    └── components/         # Presentational components by area
        ├── screens/        # Home (title), Tutorial, Play, Results + celebration
        ├── art/            # SVG artwork: Finn, envelope, sea critters, rank badge
        ├── scene/          # The playable SVG sea, fish sprite, hook
        ├── hud/            # Progress track, score, streak, lives, countdown ring
        ├── email/          # Email card, feedback dialog, clue picker
        └── controls/       # Answer buttons, touch d-pad
```

### Architecture notes

- **Unidirectional data flow.** All game state lives in one reducer
  (`features/game/state/gameReducer.ts`). Components receive state and call intent-named actions
  from `useGameController`; they never mutate state or build raw actions.
- **Pure logic, thin React.** Rules, physics and scoring are plain functions in `logic/` with
  injectable randomness, so they are deterministic and tested without a browser.
- **Frame-rate independent loop.** A single `requestAnimationFrame` loop dispatches `TICK` with
  the elapsed time; movement and the clock scale by `dt`, capped so a background tab can't jump.
- **Islands.** Astro renders the page as static HTML; only the game hydrates (`client:load`).
- **Theme: "Abyss Arcade".** A bioluminescent deep-sea arcade: dark navy base, two accents
  (biolume cyan for actions, jelly magenta for streaks and ranks), kelp/lure/coral for
  success/warning/danger. Every text pair meets WCAG AA. Fonts: Bungee (display) and Lexend
  (body), self-hosted via the Astro Fonts API.
- **Styling.** All colours, spacing (4/8 scale), type sizes, radii, shadows, glows and timings are
  tokens in `styles/tokens.css`; CSS Modules per component.
- **Motion.** GSAP (`@gsap/react` `useGSAP`) drives everything triggered by the player: screen
  entrances and exits, HUD count-ups, dialogs and the staged, skippable results reveal. CSS
  keyframes are used only for endless ambient loops (seaweed, bubbles). Only `transform` and
  `opacity` animate. With `prefers-reduced-motion`, GSAP setups are skipped and content appears in
  its final state. GSAP never animates a `Button` directly, because its CSS transitions would fight
  the tween: it animates a wrapper instead.
- **Accessibility.** Focus moves to each new screen; modal dialog with focus trap and restore;
  `aria-pressed` clue chips; keyboard shortcuts (Enter to play, Space, Y/N, Enter/Esc to skip the
  reveal); screen-reader text for animated numbers; 44px minimum touch targets; visible focus
  rings.
