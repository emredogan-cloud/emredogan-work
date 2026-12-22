# CLAUDE.md — working rules for this repository

Read this before changing anything. Most of what follows exists because the
alternative failed somewhere, and the comment at the failure site explains it.

## The five rules that are not negotiable

### 1. There is exactly one `<Canvas>`

`src/components/webgl/canvas-root.tsx` is the only file allowed to render one,
and `eslint.config.mjs` enforces that with a `no-restricted-syntax` rule.

Browsers cap live WebGL contexts (commonly 8–16) and silently destroy the
oldest when the cap is exceeded. A hero, eight project chapters and a
certificates scene with a canvas each would blow past it, and the failure looks
like earlier sections turning black on scroll-back — intermittent and almost
impossible to reproduce deliberately.

Sections do not own 3D. They **register interest** in a scene via
`useSceneRegistration`, and the scene director decides what the single canvas
renders. Add a chapter by adding a scene id, not a canvas.

### 2. Tailwind v4 has no JavaScript config

There is no `tailwind.config.ts` and adding one does nothing — v4 is CSS-first
and would ignore it silently, which reads as "my tokens are broken for no
reason". Every token lives in the `@theme` block in `src/app/globals.css`.

### 3. Animation ownership is partitioned

| Concern                                                            | Owner                                                    |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| Scroll timelines, pinning, scrubbing, reveals, camera choreography | **GSAP + ScrollTrigger**                                 |
| Scroll position and easing                                         | **Lenis** — one global instance, driven by `gsap.ticker` |
| Per-frame 3D object and uniform animation                          | **R3F `useFrame`**                                       |
| Component state, hover, menu transitions                           | **CSS**                                                  |

`motion` / `framer-motion` is **not** a dependency. It was removed: the header
was its only consumer, it cost ~45 kB gzipped of the initial budget for two
transitions, and doing them in CSS leaves the site with a single animation
library. A lint rule blocks re-introducing `framer-motion` by name.

GSAP may tween a plain uniform object that `useFrame` reads. GSAP must never
drive the render loop.

### 4. Experience mode resolves in `useEffect`, never during render

The server and the first client paint must emit identical markup. Reading
`window`, `matchMedia`, `devicePixelRatio`, WebGL capability or `localStorage`
during render is a hydration mismatch.

Three modes, resolved from capability and never from a quality preference:

- **FULL** — WebGL2 + desktop-class pointer/viewport. Nothing is reduced. Ever.
- **REDUCED** — the visitor asked for less motion. Full composition, one static
  frame, no RAF loop.
- **STATIC** — no WebGL2, or a coarse pointer on a narrow viewport. Editorial
  layout with identical narrative content and **zero Three.js bytes**.

STATIC is the shared baseline that the server renders. FULL upgrades on top of
it after mount.

### 5. Reveals must never hide content behind an animation

`Reveal` and `TextReveal` let **GSAP** set the hidden from-state; they never set
`visibility: hidden` in JSX. If an animation fails to run — a ScrollTrigger that
never refreshes, a throttled background tab, an error earlier in the tree — the
content must still be readable. The default is visible; animation is additive.

## Content accuracy

The data layer is the single source of content, and its claims are checkable.

- `status: 'live'` requires a link with `kind: 'live'`. `scripts/validate-content.mjs`
  fails the build otherwise.
- No certification may be marked `kind: 'earned'` without a verification URL.
  At the time of writing there are none, and that is a finding, not a gap.
- Metrics are counted from the source repositories, never estimated.
- `statusNote` says plainly when something is not publicly reachable.

If you cannot verify a claim, remove it. A portfolio that overstates is worse
than one that says less.

## Pins that must not drift

`scripts/verify-toolchain.mjs` fails the build if any of these move:

| Package                  | Pin               | Why                                                                                                                                            |
| ------------------------ | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `react` / `react-dom`    | `19.2.8` exact    | `@react-three/fiber@9` peers `>=19 <19.3`. A caret range resolves to 19.3 the day it publishes — green locally, broken on a clean CI checkout. |
| `typescript`             | `5.9.3` exact     | `typescript-eslint@8` peers `<6.1.0`. TS 7 is `latest` and breaks typed linting.                                                               |
| `eslint`                 | `9.x`             | `eslint-plugin-react@7.37.5` — a hard dependency of `eslint-config-next` — peers `^9.7` and does not support ESLint 10.                        |
| `three` / `@types/three` | minors must match | Otherwise the types describe a different API than the runtime.                                                                                 |

## Commands

```bash
npm run dev              # Turbopack dev server
npm run verify           # toolchain + typecheck + lint + content + unit tests
npm run test:e2e         # Playwright across FULL / mobile / reduced-motion / no-js
npm run build            # production build
npm run size             # bundle budgets
node scripts/generate-icons.mjs   # regenerate the favicon / PWA set
```

`npm run verify` is what CI gates on. Run it before pushing.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
