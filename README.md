<div align="center">

# emredogan.work

**Personal portfolio for Emre Doğan — cloud and AI systems engineer.**
Desktop-first, WebGL-heavy, and built so that every claim on it can be checked.

[![CI](https://github.com/emredogan-cloud/emredogan-work/actions/workflows/ci.yml/badge.svg)](https://github.com/emredogan-cloud/emredogan-work/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16.3-000?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19.2-149eca?style=flat-square&logo=react)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-0.185-000?style=flat-square&logo=threedotjs)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](./LICENSE)

[**Live site**](https://emredogan.work) · [**Architecture**](#architecture) · [**Decisions**](./docs/adr)

</div>

---

## What this is

A single-page portfolio built as its own technical demonstration. Eight projects
are presented as interactive case studies rather than cards, each driving a
distinct 3D scene derived from what that project actually does — a deterministic
gate holding back a particle storm for a safety-critical triage app, a lattice
of cloud resources burning off waste, noise crystallising into structure.

The content is unusual in one specific way: it was reconstructed by reading the
source repositories — manifests, module graphs, commit history, infrastructure
code — rather than from memory or marketing copy. Where a project is not
publicly reachable, the site says so. Where a certification is planned but not
held, it is labelled a target and styled as an outline, never as a credential.

## Architecture

### One WebGL context, eight scenes

The single most important constraint. Browsers cap live WebGL contexts and
silently kill the oldest when exceeded; a canvas per chapter exceeds it and
produces sections that turn black on scroll-back.

```
                    ┌────────────────────────────────────┐
                    │  WebGLStage  (fixed, mounted once) │
                    │  ─ the only <Canvas> in the app ─  │
                    └────────────────┬───────────────────┘
                                     │ renders whichever scene is active
                    ┌────────────────▼───────────────────┐
                    │        SceneDirectorProvider       │
                    │  active scene · accent · progress  │
                    └────────────────▲───────────────────┘
                                     │ registers interest
      ┌──────────────┬───────────────┼───────────────┬──────────────┐
   Hero          Chapter 1       Chapter 2  …    Chapter 9      (sections)
                useSceneRegistration — an IntersectionObserver band
                across the viewport centre decides the current subject
```

Enforced two ways: an ESLint rule fails any `<Canvas>` outside
`canvas-root.tsx`, and an E2E spec traverses all eight chapters forward and back
asserting the canvas count is still one. See [ADR 0002](./docs/adr/0002-one-webgl-context.md).

### Three experience modes

Resolved from capability after mount, never from a quality preference, and with
no downgrade path inside any mode. See [ADR 0003](./docs/adr/0003-experience-modes.md).

| Mode        | Trigger                                           | What renders                                                                                    |
| ----------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **FULL**    | WebGL2 + desktop-class pointer/viewport           | Everything. Native DPR, post-processing, shadows, free OrbitControls rotation. Nothing reduced. |
| **REDUCED** | `prefers-reduced-motion` or the in-app toggle     | Full composition, one static frame, no RAF loop, Lenis never created.                           |
| **STATIC**  | No WebGL2, or coarse pointer on a narrow viewport | Editorial layout, identical narrative, **zero Three.js bytes**.                                 |

The server and first client paint both render STATIC, so mode never changes DOM
structure at hydration — FULL upgrades on top of it afterwards.

### Animation ownership

Partitioned so two libraries can never animate the same thing:

| Concern                                        | Owner                                                |
| ---------------------------------------------- | ---------------------------------------------------- |
| Scroll timelines, reveals, camera choreography | GSAP + ScrollTrigger                                 |
| Scroll position and easing                     | Lenis — one global instance, driven by `gsap.ticker` |
| Per-frame 3D objects and uniforms              | R3F `useFrame`                                       |
| Component state, hover, menu transitions       | CSS                                                  |

`motion` is deliberately **not** a dependency — see [docs/performance.md](./docs/performance.md).

## Accessibility

The 3D object is a real control, not decoration that happens to respond to
drags: it is focusable, carries an accessible name, and rotates with the arrow
keys (Home resets). That satisfies WCAG 2.5.7 by _adding_ a pointer-free path
rather than by limiting rotation. Vertical touch drag over the canvas passes
through to page scroll, so the page never traps scroll.

Every chapter's meaning lives in focusable DOM; the canvas is `aria-hidden`. The
whole showcase is readable by screen reader alone and complete with JavaScript
disabled — there is an E2E project that asserts exactly that.

## Getting started

```bash
npm ci
npm run dev
```

| Script             | Purpose                                                               |
| ------------------ | --------------------------------------------------------------------- |
| `npm run dev`      | Turbopack dev server                                                  |
| `npm run verify`   | toolchain assert → typecheck → lint → content validation → unit tests |
| `npm run test:e2e` | Playwright: desktop, mobile, reduced-motion, no-js                    |
| `npm run build`    | production build                                                      |
| `npm run size`     | bundle budgets                                                        |
| `npm run analyze`  | bundle composition                                                    |

`npm run verify` is what CI gates on.

## Why the versions are pinned exactly

Three dependency pairs break each other at versions `@latest` would happily
install, and each failure is invisible locally — it only appears on a clean CI
checkout days later. `scripts/verify-toolchain.mjs` fails the build if any drift.

| Package                  | Pin             | Reason                                                                                 |
| ------------------------ | --------------- | -------------------------------------------------------------------------------------- |
| `react` / `react-dom`    | `19.2.8`        | `@react-three/fiber@9` peers `>=19 <19.3`                                              |
| `typescript`             | `5.9.3`         | `typescript-eslint@8` peers `<6.1.0`; `latest` is 7.x                                  |
| `eslint`                 | `9.x`           | `eslint-plugin-react` has no ESLint 10 release and is required by `eslint-config-next` |
| `three` / `@types/three` | matching minors | Otherwise the types describe a different API                                           |

Full reasoning, including two deliberate deviations from the original plan, in
[ADR 0001](./docs/adr/0001-stack-and-pins.md).

## Documentation

- [`CLAUDE.md`](./CLAUDE.md) — working rules, and why each exists
- [`docs/adr/`](./docs/adr) — architecture decision records
- [`docs/performance.md`](./docs/performance.md) — measured budgets and the honest deviation
- [`docs/kb/`](./docs/kb) — the research the content was built from

## Licence

MIT — see [LICENSE](./LICENSE).
