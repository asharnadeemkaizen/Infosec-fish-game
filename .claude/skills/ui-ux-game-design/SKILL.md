---
name: ui-ux-game-design
description: UI/UX rules for making a web app feel like a game — design tokens, spacing and type scales, visual hierarchy, HUD patterns, interaction feedback, screen flow, results/celebration moments, touch targets, accessibility and reduced motion. Use when designing or restyling screens, HUDs, buttons, dialogs or end-of-round screens in this project, alongside frontend-design (aesthetic direction) and the gsap-* skills (motion).
---

# UI/UX for game-feel interfaces

Use with **frontend-design** for aesthetic direction and **gsap-core / gsap-timeline / gsap-react** for motion.
This skill covers the structural and interaction rules that make an interface readable, consistent and satisfying to play.

## 1. Tokens before components

Define every value once in CSS custom properties (`src/styles/tokens.css`) and only reference tokens in components.

- **Color:** one dark base family (bg, surface, raised, border), two accents (primary action, secondary/special), and semantic states (success, warning, danger) that are never reused as decoration.
- **Spacing:** a 4/8 px scale only (`4, 8, 12, 16, 24, 32, 48, 64`). No one-off margins.
- **Type:** at most two families (display + body). A fixed size scale (e.g. 12/14/16/20/24/32/48) and a fixed weight set (e.g. 400/600/800).
- **Shape and depth:** radii by hierarchy (small for chips, medium for buttons, large for panels), a short shadow and glow set.
- **Motion:** named durations (`fast 150ms`, `base 220ms`, `slow 300ms`, plus longer *choreography* timings for one-off moments) and named easings.

## 2. Layout and hierarchy

- One container width and one grid per breakpoint; align everything to it.
- **One primary action per screen.** Everything else is secondary (outline) or tertiary (text).
- Read order should match importance: status → the thing to look at → the decision to make.
- Mobile first; at desktop widths, use the extra space (side-by-side panels) instead of stretching.
- Keep line length under ~70 characters for anything players must read.

## 3. HUD patterns

- Group status in one bar: progress, score, streak/multiplier, lives, timer.
- Numbers use tabular figures so they don't jitter while counting.
- Animate *changes*, not values: count the score up, pop a `+20` delta, flash a lost life.
- Progress is a segmented track when the round has a fixed number of items; colour each segment by outcome.
- Danger states (low time, last life) escalate visually and must not rely on colour alone (add pulse, icon or text).

## 4. Feedback on every interaction

| Interaction | Feedback |
| --- | --- |
| Hover (pointer) | Lift or glow within 150 ms |
| Press | Scale ~0.96 for the press duration |
| Focus (keyboard) | Visible, high-contrast focus ring, never removed |
| Success | Success colour + positive motion (pop / rise) + text |
| Error | Danger colour + negative motion (short shake) + text explaining what happened |
| Disabled | Lower contrast + `not-allowed` cursor; explain why if it isn't obvious |
| Loading / waiting | Skeleton or pulsing placeholder; never a frozen screen |

Feedback must be understandable without colour and without motion.

## 5. Screen flow

- Every phase change (start → tutorial → play → results) gets a short transition (≤ 300 ms out, ≤ 400 ms in) so players never see a hard cut.
- Stagger entrances inside a screen only for the first appearance; don't re-animate on every render.
- Modal feedback traps focus, restores it on close, and has exactly one obvious way forward.

## 6. The results moment

Make the end of a round the single standout moment:

1. Title reveal → 2. score count-up → 3. rank/badge stamp → 4. breakdown (strengths, tips) → 5. actions.

- Use one timeline so the sequence can be **skipped** (button, click, Enter/Space/Escape) by jumping it to the end.
- Celebration effect matches the theme and outcome (celebrate wins; keep losses encouraging, not mocking).
- Always offer *Play again* (primary) and *Home* (secondary).

## 7. Motion rules

- UI transitions: animate only `transform` and `opacity`, 150–300 ms.
- Longer choreography is allowed only for the one orchestrated moment (results reveal), and must be skippable.
- Respect `prefers-reduced-motion`: show final states instantly (count-ups jump to the value, celebrations become static), keep colour/text feedback.

## 8. Accessibility floor

- WCAG AA contrast: 4.5:1 for body text, 3:1 for large text and UI boundaries. Check the token pairs with a script, not by eye.
- Touch targets ≥ 44 × 44 px.
- Everything playable with keyboard alone; document shortcuts on screen.
- Live regions for changing text the player must notice (current email, feedback), not for per-frame numbers.
- No console errors or warnings in dev or production.

## 9. Verification checklist

- [ ] Build, lint, type-check and tests pass.
- [ ] Every screen checked at ~375 px and ~1280 px widths.
- [ ] Keyboard-only run through a full round.
- [ ] Reduced-motion run through a full round.
- [ ] Console clean.
