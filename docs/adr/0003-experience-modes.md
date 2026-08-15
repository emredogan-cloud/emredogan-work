# ADR 0003 — Three experience modes, resolved from capability

**Status:** Accepted · **Date:** 2026-08-15

## Context

The brief requires Lighthouse ≥95 on mobile _and_ an uncompromised desktop
experience with post-processing, full particle counts and free 3D rotation.
Treated as one experience with a quality dial, those requirements conflict.

## Decision

They are not one experience. Mode is a **capability switch**, resolved once
after mount, and there is no downgrade path inside any mode.

- **FULL** — WebGL2 available and a desktop-class pointer or viewport.
  Native DPR (capped at 2 only because above 2 is invisible and quadratically
  expensive), antialiasing, shadows, post-processing, full geometry.
  _Nothing in this mode is ever reduced to help a weaker device._
- **REDUCED** — `prefers-reduced-motion` or the in-app toggle. Full visual
  composition, a single rendered frame, no RAF loop, Lenis not created at all.
- **STATIC** — no WebGL2, or a coarse pointer on a narrow viewport. An
  editorial layout carrying the identical narrative, loading **zero Three.js
  bytes**.

Mobile scores well _because_ the site is desktop-first: the heavy scene is
never loaded on the path Lighthouse's mobile preset measures, so it costs that
path nothing.

## Hydration constraint

Mode resolves in `useEffect` only. The server and the first client paint both
render the STATIC composition, and FULL upgrades on top of it afterwards by
changing what _mounts_, never what the initial HTML says. Reading `matchMedia`,
WebGL capability or `localStorage` during render would be a hydration mismatch.

## Consequences

- `useExperienceMode()` returns `resolved: false` on the first paint. Components
  must not animate before it is true.
- The in-app motion toggle is the site-wide mechanism for WCAG 2.2.2, so it has
  to be reachable from the header on every surface.
- Reduced-motion handling lives here rather than in a second provider. Two
  sources of truth for the same preference is how they drift apart.
