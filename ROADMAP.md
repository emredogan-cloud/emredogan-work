# Awwwards-Grade Personal Portfolio — Production Implementation Roadmap

**Revision:** 2 · **Supersedes:** Revision 1 (2026-08-02)
**Status:** Planning — implementation not started, nothing scaffolded, nothing installed
**Owner:** Emre
**Document role:** Single Source of Truth. Every decision below is binding. Where Revision 1 conflicts with this document, this document wins.

---

## 0. What Changed in Revision 2

| Area             | Revision 1                                  | Revision 2 (binding)                                                                           |
| ---------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Design direction | Open decision gate (A/B/C)                  | **Closed. C — Technical Brutalist.**                                                           |
| OrbitControls    | Desktop-only optional enhancement           | **Core feature. Free rotation everywhere it can run.**                                         |
| Certificates     | Decision gate: build or drop                | **Mandatory permanent section, immersive presentation.**                                       |
| Quality strategy | Mobile-constrained tiers throttling desktop | **Desktop-first, uncapped fidelity. Mobile = graceful degradation only.**                      |
| Post-processing  | Off by default (budget-gated)               | **On by default on the full-experience path.**                                                 |
| Projects section | Cards in a grid                             | **Replaced by the Immersive Project Showcase (P12).**                                          |
| Research         | Content supplied by the owner as an input   | **Two dedicated research phases (P0, P1) produce it.**                                         |
| Delivery         | CI/CD assembled at the end (old P14)        | **Delivery infrastructure exists from P3; every phase ships through it.**                      |
| Phase completion | Local acceptance criteria                   | **Mandatory Phase Exit Protocol (§5) — commit → CI → preview → Chrome review → fix → repeat.** |
| Phase count      | 15 (P0–P14)                                 | **20 (P0–P19)**                                                                                |

Removed entirely: the design-direction decision gate, the OrbitControls restriction recommendation, the certificates decision gate, mobile quality tiers, adaptive DPR downgrading on desktop, and every recommendation that reduced desktop visual quality for mobile's benefit.

---

## 1. Locked Decisions

These are settled. No phase may reopen them.

### 1.1 Design Direction — Technical Brutalist

The site targets an **Awwwards-quality desktop experience**. The visual language is:

- **Brutalist** — exposed structure, visible grid, hard edges, raw surfaces, no decorative softness
- **Typographically dominant** — display type at 8–20vw, tight-to-negative tracking, type as the primary visual element rather than an accompaniment to imagery
- **High contrast** — near-absolute black/white poles with a single high-energy accent; no mid-tone mush
- **Experimental layout** — asymmetry, deliberate overlap, broken grid, off-canvas bleed, editorial column play
- **Cinematic** — sequenced transitions with real choreography, not fades
- **Aggressive scroll** — pinning, scrubbing, horizontal movement, velocity-reactive effects, section takeovers
- **WebGL-heavy** — 3D and shader work are load-bearing to the identity, not garnish
- **Premium motion** — every state change is designed; nothing snaps
- **Distinctive** — the site must be unmistakably not a template
- **High-end interaction** — custom cursor behaviour, magnetic targets, hover physics, tactile feedback

Every subsequent design decision derives from this. When a choice is ambiguous, choose the more distinctive option.

### 1.2 OrbitControls — Core Feature

- Users **freely rotate** the primary 3D object. No polar-angle clamping. No azimuth limits.
- Rotation feel is **premium and fluid**: damped inertia, tuned rotate speed, momentum carry-through, smooth idle auto-rotation that yields to input and resumes after a pause.
- **Zoom disabled. Pan disabled.**
- It is part of the main experience, present on every capable device, not an optional desktop extra.
- _Implementation requirement (not a restriction):_ because rotation is now a primary interaction, the canvas becomes an interactive control and therefore requires a keyboard path (arrow keys) and an accessible name. This is how the feature is built correctly, not a limit on it. See P10.6 and P17.

### 1.3 Certificates — Mandatory

A permanent, first-class portfolio section with a premium, animated, immersive desktop presentation. Data model and section ship together. See P14.

### 1.4 Desktop-First

Desktop-class hardware is the primary target. **Visual fidelity outranks mobile compatibility.**

- No particle-count reduction for mobile's sake
- No shader simplification for mobile's sake
- No DPR reduction on the full-experience path
- Post-processing enabled
- Full animation complexity
- Full lighting quality
- Full geometry detail
- **No mobile quality tiers**

Mobile is served by **graceful degradation** — a separate, deliberately simpler experience path — never by capping desktop. Critically, this is what makes the mobile Lighthouse target achievable (§7): the mobile path doesn't run the heavy scene at all, so the heavy scene costs it nothing.

---

## 2. Verified Technology Baseline

Resolved from the live npm registry on this machine, **2026-08-02**. Node **v24.13.1**, npm **11.8.0**. Do not substitute from memory.

### 2.1 Core — exact pins required

| Package                                | Pin                          | Note                                                                      |
| -------------------------------------- | ---------------------------- | ------------------------------------------------------------------------- |
| `next`                                 | `16.2.12`                    | Turbopack default for dev and build. `middleware.ts` → `proxy.ts` in v16. |
| `react` / `react-dom`                  | **`19.2.8` exact, no caret** | R3F 9.7 peers `react: ">=19 <19.3"`. See **R2**.                          |
| `typescript`                           | **`5.9.3` exact**            | `latest` is `7.0.2` and the lint toolchain rejects it. See **R1**.        |
| `tailwindcss` / `@tailwindcss/postcss` | `4.3.3`                      | CSS-first. **No `tailwind.config.ts` exists in v4.**                      |

### 2.2 WebGL — now core, not optional

| Package                        | Pin       | Role                                                                                                                                                           |
| ------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `three`                        | `0.185.1` | WebGL2 renderer. Not WebGPU (coverage insufficient).                                                                                                           |
| `@types/three`                 | `0.185.3` | Must track `three`'s minor exactly.                                                                                                                            |
| `@react-three/fiber`           | `9.7.0`   | Peers: `react >=19 <19.3`, `three >=0.156`.                                                                                                                    |
| `@react-three/drei`            | `10.7.7`  | **Deep imports only** (`@react-three/drei/core/X`).                                                                                                            |
| `@react-three/postprocessing`  | `3.0.4`   | **Core.** Bloom, chromatic aberration, noise/grain, vignette, dissolve transitions.                                                                            |
| `postprocessing`               | `6.39.4`  | Underlying effect composer.                                                                                                                                    |
| `maath`                        | `0.10.8`  | Damping/easing helpers for camera and pointer rigs.                                                                                                            |
| `three-custom-shader-material` | `6.4.0`   | Injects custom GLSL into Three's built-in materials — keeps lighting/shadows while allowing vertex displacement. Preferred over hand-writing full lit shaders. |
| `leva`                         | `0.10.1`  | **Dev-only**, tree-shaken out of production. Live uniform tuning during shader work. Not shipped.                                                              |
| `r3f-perf`                     | `7.2.3`   | **Dev-only** telemetry.                                                                                                                                        |

**GLSL strategy:** shaders live in TypeScript template literals consumed by drei's `shaderMaterial` and `three-custom-shader-material`. **No GLSL file loader.** Turbopack GLSL loader configuration is an avoidable rabbit hole; template literals cost nothing and keep types intact.

### 2.3 Animation & Scroll

`gsap@3.15.0` (**all plugins free** — ScrollTrigger, SplitText, Observer, ScrollSmoother, MotionPathPlugin, Flip) · `@gsap/react@2.1.2` · `motion@12.43.0` · `lenis@1.3.25`

> `framer-motion@12.43.0` is the identical release under the legacy package name. Install **`motion`** only; importing from `framer-motion` is banned by lint rule (**R16**).

### 2.4 UI & Utilities

`lucide-react@1.28.0` · `clsx@2.1.1` · `tailwind-merge@3.6.0` · `next-themes@0.4.6` · `zod@4.4.3` · `sharp@0.35.3`

### 2.5 Quality Tooling

`eslint@10.8.0` · `eslint-config-next@16.2.12` · `typescript-eslint@8.65.0` · `prettier@3.9.6` · `vitest@4.1.10` · `@playwright/test@1.62.1` · `@axe-core/playwright@4.12.1` · `@lhci/cli@0.15.1` · `size-limit@13.0.3` · `@next/bundle-analyzer@16.2.12`

### 2.6 Release & Repository Tooling

`semantic-release@25.0.8` · `@commitlint/cli@21.2.1` · `husky@9.1.7` · `lint-staged@17.3.0` · `@vercel/analytics@2.0.1` · `@vercel/speed-insights@2.0.0`

> Chosen over `@changesets/cli@2.31.1`: this is a single-package application, not a monorepo of published libraries. `semantic-release` derives versions and changelogs from conventional commits with zero manual authoring — the right fit.

### 2.7 Animation Ownership — binding rule

To satisfy "zero unnecessary duplication," ownership is partitioned. Do not cross these lines.

| Concern                                                                                                                 | Owner                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Scroll timelines, pinning, scrubbing, horizontal rails, camera choreography, text/image reveal, Flip layout transitions | **GSAP + ScrollTrigger**                                                                                            |
| Component state, gestures, hover, conditional UI enter/exit (nav, tooltips, overlays), layout animations                | **Motion** (`motion/react`)                                                                                         |
| Scroll position and easing                                                                                              | **Lenis** — single global instance, drives ScrollTrigger                                                            |
| Per-frame 3D object/uniform animation                                                                                   | **R3F `useFrame`** — GSAP may tween a plain uniform object that `useFrame` reads; GSAP never drives the render loop |

---

## 3. Tooling Authority

**The implementing agent is authorised to install and use any tool that improves engineering quality, without asking for additional confirmation.** This authorisation is granted for the lifetime of the project.

Explicitly authorised, non-exhaustive: **Vercel CLI · GitHub CLI (`gh`) · Claude Code CLI · Chrome DevTools · Claude Chrome (browser automation) · Playwright · Lighthouse / `lhci` · npm · pnpm · bun · git · ffmpeg · sharp · ImageMagick**, plus any additional formatter, analyser, profiler, codemod, image/video pipeline, or CI utility the work calls for.

### 3.1 Verified local tool state (2026-08-02)

| Tool        | Status                        | Action                                                                        |
| ----------- | ----------------------------- | ----------------------------------------------------------------------------- |
| `git`       | 2.43.0 ✅                     | —                                                                             |
| `gh`        | 2.45.0 ✅                     | Usable; upgrade opportunistically                                             |
| `vercel`    | **56.5.0 — outdated**         | **Upgrade to `58.4.4` in P3.** Missing agentic and deploy features.           |
| `ffmpeg`    | 6.1.1 ✅                      | Screen-capture → WebM/AVIF pipeline for project research                      |
| ImageMagick | 6.9.12 (`convert`, legacy) ⚠️ | `magick` (v7) absent. Use `convert`, or install v7 if v6 limits the pipeline. |
| `pnpm`      | 10.33.4 ✅                    | Available, not the committed choice                                           |
| `bun`       | not installed                 | Install only if a concrete need appears                                       |

**Package manager:** **npm** is the committed choice — the CI contract in the brief specifies it, and npm's peer resolution behaviour is what the pinned `eslint-config-next` / `typescript-eslint` graph was verified against. CI uses `npm ci`, never `npm install` (**R2**).

### 3.2 Guardrails on the authority

Tooling authority is broad but not unbounded. It does not extend to: publishing packages, sending email from the owner's identity, purchasing domains or paid plans, granting third-party OAuth access to the owner's accounts, or force-pushing to `main`. Those remain explicit-confirmation actions.

---

## 4. Data Handling Policy

**The GitHub repository is public.** Two phases (P0, P1) read the local filesystem and the owner's private projects. This policy is binding on both.

**Never enters the repository:** credentials, API keys, tokens, `.env` contents, private keys, SSH/GPG material, browser profile data, financial records, government ID numbers, home address, personal phone number, private correspondence, or third-party client/employer confidential material.

**Scan scope — allowlist.** P0/P1 read only: the nine project directories in §P1, `~/Documents`, `~/Desktop`, `~/Downloads` (top level), git configs, and the git history of the six repositories that have it.
**Scan scope — hard exclusions:** `~/.ssh`, `~/.gnupg`, `~/.aws`, `~/.config` credential stores, browser profile directories, password managers, any `.env*` file (existence may be noted; contents never read into notes), and `node_modules` / `.git/objects` / build output.

**Enforcement:** `gitleaks` runs as a blocking CI job from P3 onward. A PII scrub review is an explicit acceptance criterion on P0 and P1. Source code from the nine projects is **never copied** into this repository — only derived analysis, and any quoted snippet must be checked for secrets first.

**Screenshot authenticity:** every visual asset in the Project Knowledge Base is tagged `capture: real | recreated`. Recreations (for projects that cannot be run) are permitted and expected, but the portfolio must never present a recreation as a live product capture. Where a visual is a recreation, the surrounding copy stays truthful about what it depicts.

---

## 5. Mandatory Phase Exit Protocol (PEP)

**No phase is complete until this protocol has run to a clean result.** It applies to every implementation phase (**P3–P19**). Research phases (P0–P2) use the reduced variant in §5.2.

### 5.1 Full protocol — implementation phases

1. **Local gate.** `npm run verify` (typecheck + lint + unit tests + size budget) passes with zero errors and zero warnings.
2. **Commit.** Conventional commits on the phase branch `phase/NN-slug`. `commitlint` + `lint-staged` enforce format and staged-file quality at commit time.
3. **Push.** `git push -u origin phase/NN-slug`.
4. **Open PR** into protected `main` via `gh pr create`. The PR template auto-populates with this checklist.
5. **Wait for CI.** `gh pr checks --watch`. Every required check must be green: toolchain assertion, secret scan, content validation, typecheck, lint, unit tests, build, size-limit, Playwright E2E, axe accessibility, Lighthouse CI.
6. **Preview deployment.** Vercel generates a preview per push. Confirm with `vercel ls` / the PR's deployment status. If git integration is unavailable, deploy explicitly with `vercel deploy` and capture the URL.
7. **Open the preview in Claude Chrome.** Call `tabs_context_mcp` first, then open the preview URL in a **new tab** — never reuse a tab ID from a previous session.
8. **Review, in this order:**
   - **UI** — the phase's surfaces at 390 / 768 / 1280 / 1728 / 2560 px, in both themes. Screenshot each.
   - **Animation** — choreography timing, easing, sequencing, scroll pinning accuracy, transition continuity. Record a GIF of the primary interaction via `gif_creator`, capturing frames before and after each action.
   - **Console** — `read_console_messages`. **Zero errors, zero React warnings, zero hydration warnings.** Filter with a `pattern` when output is noisy.
   - **Network** — `read_network_requests`. No unexpected requests, no 4xx/5xx, no oversized payloads, no external font or script hosts.
   - **Accessibility** — axe run against the preview URL; keyboard traversal of the phase's new surfaces.
   - **Performance** — Lighthouse against the preview URL, mobile **and** desktop presets; frame-rate check on any new animation or WebGL work.
9. **Fix** every defect found. Do not defer to a later phase.
10. **Repeat 1–9** until the review is clean.
11. **Evidence.** Commit screenshots, GIFs, and the Lighthouse JSON to `docs/phase-evidence/PNN/`. This is the phase's proof of completion.
12. **Merge.** Squash-merge into `main`. Branch auto-deletes.
13. **Release.** `semantic-release` computes the version, writes `CHANGELOG.md`, and cuts a GitHub Release from the merge commit.

**Production deployment is not part of the per-phase loop.** Vercel's automatic production promotion stays **disabled** until P19. Production is reached only by an explicit `vercel deploy --prod` after every quality gate in P19 passes.

### 5.2 Reduced protocol — research phases (P0–P2)

Steps 1–5 and 11–13, with the CI gate limited to markdown lint, link check, **secret scan (blocking)**, and the P0/P1 PII scrub review. Steps 6–10 are skipped — there is no application to preview yet.

### 5.3 Claude Chrome operating notes

- `tabs_context_mcp` first, every session. Never carry tab IDs across sessions.
- Never trigger `alert` / `confirm` / `prompt` — a modal dialog blocks the extension entirely and requires manual dismissal.
- Prefer `console.log` + `read_console_messages` over any dialog-based debugging.
- The preview domain needs site permission granted in the extension once, at P3.
- If browser tooling fails 2–3 times in a row, stop and report rather than retrying blindly.

---

## 6. GitHub & Delivery Model

Established in **P3**, live for every phase after it.

### 6.1 Repository

Public repository under the owner's account, created with `gh repo create`. Description, topics, homepage URL, and social preview image all set. `LICENSE` (MIT), `README.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`.

### 6.2 Branch strategy

Trunk-based with short-lived phase branches — deliberately not gitflow, which adds a `develop` layer that a single-maintainer project pays for and never uses.

| Branch          | Purpose                                                                         |
| --------------- | ------------------------------------------------------------------------------- |
| `main`          | Protected. Production source of truth. Always releasable.                       |
| `phase/NN-slug` | One branch per roadmap phase. One PR. One preview. Squash-merged, then deleted. |
| `fix/slug`      | Out-of-phase defect fixes.                                                      |
| `chore/slug`    | Dependency and tooling maintenance.                                             |

### 6.3 `main` branch protection

- Direct pushes blocked, including for administrators
- PR required, with all conversations resolved
- All required status checks green and branches up to date before merge
- Linear history enforced; squash merge only
- Force-push and deletion blocked
- Signed commits if GPG is configured locally

### 6.4 Conventional commits & semantic versioning

`commitlint` enforces the Conventional Commits spec via a `husky` `commit-msg` hook. `semantic-release` maps commits to versions: `fix:` → patch, `feat:` → minor, `feat!:`/`BREAKING CHANGE:` → major. Additional types: `perf`, `refactor`, `style`, `docs`, `test`, `build`, `ci`, `chore`. Releases carry auto-generated notes and the phase evidence link.

### 6.5 Workflows (`.github/workflows/`)

| Workflow                   | Trigger             | Purpose                                                                                                                                    |
| -------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `ci.yml`                   | PR + push to `main` | The full gate: toolchain assert → gitleaks → content validation → typecheck → lint → unit → build → size-limit → E2E → axe → Lighthouse CI |
| `release.yml`              | push to `main`      | `semantic-release` — version, changelog, GitHub Release, tag                                                                               |
| `lighthouse-scheduled.yml` | weekly cron         | Production Lighthouse drift detection                                                                                                      |
| `codeql.yml`               | PR + weekly         | Static security analysis                                                                                                                   |
| `stale.yml`                | daily cron          | Issue/PR hygiene                                                                                                                           |

`concurrency` groups cancel superseded runs. Job-level timeouts on every job. `.next/cache` and the npm cache restored between runs.

### 6.6 Dependabot **and** Renovate — scoped so they don't collide

Both are required. Running both unscoped produces duplicate PRs and merge races, so responsibilities are split:

- **Dependabot** — **security alerts only**, plus GitHub Actions version updates. `open-pull-requests-limit` low. This is the thing Dependabot is uniquely good at.
- **Renovate** — **all npm dependency management.** Grouped, scheduled weekly, auto-merge for dev-dependency patches with green CI, dashboard issue enabled.
- **Renovate `packageRules` must pin and hold for manual review:** `react`, `react-dom`, `three`, `@types/three`, `typescript`, `@react-three/fiber`, `@react-three/drei`. Automatic bumps to these break the build (**R1**, **R2**).

### 6.7 Templates (`.github/`)

`ISSUE_TEMPLATE/bug_report.yml` · `feature_request.yml` · `phase_task.yml` · `config.yml` · `PULL_REQUEST_TEMPLATE.md` — the PR template embeds the §5.1 Phase Exit Protocol as a literal checklist, so the protocol is enforced by the interface rather than by memory.

### 6.8 Vercel

- Project linked with `vercel link`; CLI upgraded to `58.4.4` first
- **Automatic production promotion disabled until P19**
- Preview deployment on every push — continuous, per the requirement
- Environment variables managed with `vercel env`; `.env.local` produced by `vercel env pull`, never committed
- Production reached only via explicit `vercel deploy --prod` after P19's gates
- `vercel.ts` (typed config via `@vercel/config`) preferred over `vercel.json` for headers, redirects, and cache rules

---

## 7. Quality Target Reconciliation

The brief sets Lighthouse ≥95 across all four categories. §1.4 sets desktop-first maximum fidelity. These appear to conflict. They do not, and the resolution is architectural rather than a compromise.

**The mobile and desktop paths are different experiences.** Mobile receives the degraded path — no heavy WebGL, no post-processing, no shader chapters — because §1.4 designates mobile as graceful degradation. Lighthouse's mobile preset therefore never measures the heavy scene, because on mobile the heavy scene is never loaded. Mobile scores high _because_ the site is desktop-first, not despite it.

**Three experience modes**, resolved once at runtime from capability, never from a quality preference:

| Mode        | Trigger                                                                  | What renders                                                                                                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **FULL**    | WebGL2 available + desktop-class pointer/viewport                        | Everything. Uncapped DPR to native (≤2), post-processing on, full particle counts, full shader complexity, full lighting, OrbitControls, all scroll choreography, all camera work. **Nothing in this mode is ever reduced.** |
| **REDUCED** | `prefers-reduced-motion: reduce` (OS or in-app toggle)                   | Full visual composition, single static frame, no RAF loop, no scroll-driven motion, opacity-only transitions ≤150ms.                                                                                                         |
| **STATIC**  | No WebGL2, coarse pointer + narrow viewport, or context creation failure | Pre-rendered AVIF stills and an editorial layout carrying the identical narrative content. Zero Three.js bytes loaded.                                                                                                       |

Mode is a **capability switch, not a quality dial.** There is no downgrade path inside FULL. `PerformanceMonitor` is instrumentation only in this revision — it reports, it does not throttle.

**Consequences, stated honestly:**

- Mobile Lighthouse ≥95 is achievable and gated, because mobile runs STATIC.
- Desktop Lighthouse ≥95 is achievable because the WebGL bundle mounts after LCP and after idle; the poster still is the LCP element. This is measured every phase, not assumed.
- The one target genuinely at risk is **desktop Total Blocking Time** during shader compilation. Mitigation is in P10 (**R19**): parallel shader compile, warmup during the intro sequence, and staggered material instantiation.
- If, after those mitigations, desktop Performance still lands below 95, the resolution is to defer more of the showcase's shader compilation behind scroll proximity — never to reduce visual fidelity. The desktop experience is not negotiable downward.

---

## 8. Risk Register

Ordered by expected damage.

### R1 — TypeScript 7 breaks the lint toolchain. **Blocker**

`npm view typescript version` → `7.0.2` (the native Go compiler). `typescript-eslint@8.65.0` — a hard dependency of `eslint-config-next@16.2.12` — peers `typescript: ">=4.8.4 <6.1.0"`; the canary channel has the same constraint. Installing `latest` makes typed linting fail, violating "zero ESLint errors."
**Mitigation:** pin `"typescript": "5.9.3"` exact. Renovate holds it. `scripts/verify-toolchain.mjs` fails the build if it drifts.

### R2 — React 19.3 will break React Three Fiber. **Blocker (latent)**

`@react-three/fiber@9.7.0` peers `react: ">=19 <19.3"`. A `^19.2.8` range resolves to 19.3 the day it publishes — green locally, broken on a clean CI checkout weeks later.
**Mitigation:** exact pins for `react` and `react-dom`, `overrides` block, committed lockfile, `npm ci` in CI, Renovate hold, toolchain assertion.

### R3 — Multiple WebGL contexts. **High — architectural**

The Immersive Project Showcase has nine project chapters plus a hero plus a certificates experience. One `<Canvas>` per chapter means eleven-plus WebGL contexts; browsers cap live contexts (commonly 8–16) and silently kill the oldest. The failure looks like earlier sections going black on scroll-back — intermittent, hard to reproduce, catastrophic on a portfolio.
**Mitigation:** **one persistent WebGL context for the entire page.** A single root `<Canvas>` with drei's `<View>` for viewport-scoped scenes, or a single scene graph whose contents swap on scroll. Enforced by a lint rule and a dev-mode assertion that exactly one context exists. This is decided in P10 and consumed by P12/P14.

### R4 — Lenis × ScrollTrigger desynchronisation. **High**

Two scroll authorities produce drifting pins, jittery scrubs, and dead triggers. This revision's pinning density makes it substantially more likely than in Revision 1.
**Mitigation:** one global Lenis; drive it from `gsap.ticker` with `lagSmoothing(0)`; `lenis.on('scroll', ScrollTrigger.update)`; `ScrollTrigger.refresh()` after `document.fonts.ready`, after canvas mount, after each chapter's assets settle, and on debounced body `ResizeObserver`. Every trigger created inside a scoped `useGSAP`.

### R5 — Shader compilation stalls. **High**

Compiling many custom materials at once produces multi-hundred-millisecond main-thread stalls — visible as a hard freeze mid-scroll, and directly damaging to desktop TBT.
**Mitigation:** `KHR_parallel_shader_compile` where available; `renderer.compile(scene, camera)` warmup during the intro sequence while attention is elsewhere; stagger material instantiation by scroll proximity rather than mounting all chapters at once; keep a shared material pool so common effects compile once.

### R6 — Research scope explosion. **High**

Measured: **~4,350 source files across the nine projects** (excluding `node_modules`, build output, and VCS internals). `ehliyet-akademi` alone is 2,413. Six of nine have git history; three do not. Unbounded, P1 could consume more time than the entire build.
**Mitigation:** hard time-box per project (§P1), a fixed extraction template so output is uniform and comparable, depth proportional to portfolio prominence (flagship projects get deep passes; supporting projects get structured summaries), and explicit exclusion globs. P1 is complete when the template is filled for all nine, not when the code is exhausted.

### R7 — Secrets or PII leaking into a public repository. **High**

P0 scans the home filesystem; P1 scans nine private codebases; the output is committed to a public repo.
**Mitigation:** §4 Data Handling Policy in full — scan allowlist, hard exclusions, `gitleaks` as a blocking CI job from P3, and an explicit PII scrub review as an acceptance criterion on both P0 and P1.

### R8 — Three.js memory leaks. **High**

Now much more severe than in Revision 1: nine chapters of geometries, materials, textures, render targets, and effect composers being created and swapped during scroll. Reference-dropping does not free GPU memory.
**Mitigation:** every geometry/material/texture created in `useMemo` and disposed in the matching cleanup; effect composers and render targets disposed on chapter teardown; a shared material/geometry pool for repeated primitives; a Playwright spec that scrolls the full showcase three times and asserts `renderer.info.memory` returns to baseline.

### R9 — Hydration mismatches. **High**

Reading `window`, `matchMedia`, `devicePixelRatio`, WebGL capability, or `localStorage` during render; emitting different markup per experience mode on first paint.
**Mitigation:** **experience mode resolves in `useEffect` only.** Server and client render the same markup — the STATIC composition. FULL upgrades on top of it after mount. Mode never changes DOM structure at hydration time, only what mounts afterwards. Theme via `next-themes` blocking script with `suppressHydrationWarning` on `<html>` only. Asserted in CI by the console-cleanliness fixture.

### R10 — Bundle weight from the WebGL layer. **Medium-High**

`three` + R3F + drei + postprocessing + nine chapters of shader code is a large payload.
**Mitigation:** the entire WebGL tree behind `dynamic(..., { ssr: false })`; mounted post-LCP via `requestIdleCallback`; drei imported from deep paths only (lint-enforced); chapter shaders code-split and fetched by scroll proximity; **STATIC mode loads zero Three.js bytes**; separate `size-limit` budgets for the core route, the WebGL runtime, and the showcase chunk.

### R11 — Aggressive scroll choreography vs. keyboard and screen-reader users. **Medium-High**

Pinned sections, horizontal rails, and scroll-jacked chapter transitions can strand keyboard users and desynchronise focus from the visual viewport.
**Mitigation:** every chapter's content is real, focusable DOM — not canvas-only. Focusing an element inside a pinned chapter drives the scroll timeline to that chapter's position (focus-driven scroll sync, not the reverse). Horizontal rails respond to arrow keys and `scrollIntoView`. `scroll-margin-top` everywhere (WCAG 2.4.11). REDUCED mode flattens all pinning to normal document flow. Verified in P17 by keyboard-only traversal of the entire showcase.

### R12 — OrbitControls and WCAG 2.5.7 (Dragging Movements). **Medium**

Free rotation is a locked core feature (§1.2). SC 2.5.7 requires a single-pointer alternative to drag-based functionality. This is satisfied by _adding_ paths, never by removing rotation.
**Mitigation:** the canvas wrapper is focusable with an accessible name and visually-hidden instructions; arrow keys rotate (and Home resets); optional on-screen rotate affordances. On touch, horizontal drag rotates while vertical drag passes through to page scroll — graceful degradation as authorised by §1.4, so the page never traps scroll.

### R13 — Text-reveal CLS from font swap. **Medium**

SplitText running before webfonts settle reflows and breaks line splits — amplified here by 8–20vw display type where a single reflow is enormous.
**Mitigation:** `next/font` with `adjustFontFallback`; all SplitText gated behind `await document.fonts.ready`; `min-h` reservation on reveal containers; `ScrollTrigger.refresh()` after fonts resolve. CLS budget **≤0.02**.

### R14 — Turkish characters in project paths. **Medium**

Two source paths contain non-ASCII characters: `FormAI-FitnessKoçu` (ç) and `MY-DİGİTAL-BOOK` (dotted capital İ). The dotted İ is a known breaker of naive case-folding, shell globbing, and slug generation, and produces mangled URLs and filenames.
**Mitigation:** quote every path in every shell invocation; define explicit ASCII slugs in the data layer (`formai-fitness-kocu`, `my-digital-book`) rather than transliterating programmatically; never derive a route, filename, or asset path from the raw directory name.

### R15 — Dependabot and Renovate colliding. **Medium**

Both are required. Unscoped, they open duplicate PRs against the same dependency and race each other's lockfile updates.
**Mitigation:** the §6.6 split — Dependabot for security alerts and Actions only; Renovate for all npm management.

### R16 — Tailwind v4 has no JS config. **Medium**

v4 is CSS-first. A `tailwind.config.ts` is silently ignored, so tokens appear broken for no visible reason.
**Mitigation:** tokens live in `@theme` in `globals.css`. Documented prominently in `CLAUDE.md`.

### R17 — Contact form abuse. **Medium**

An unprotected public POST endpoint on a public repo is a spam relay and a cost vector.
**Mitigation:** server-side zod validation as the authority, honeypot, time-to-submit check, IP rate limit, Vercel BotID. Secrets server-side only, never in the client bundle.

### R18 — `motion` and `framer-motion` both installed. **Low**

Same library, two names, two copies.
**Mitigation:** `motion` only; `no-restricted-imports` lint rule bans `framer-motion`.

### R19 — Desktop TBT from WebGL initialisation. **Low-Medium**

See §7. Context creation, shader compilation, and geometry upload all land on the main thread.
**Mitigation:** post-LCP idle mount, parallel shader compile, warmup during the intro, proximity-based chapter instantiation.

### R20 — React Compiler vs. imperative refs. **Low**

Next 16 can enable the React Compiler; its memoization assumptions can conflict with GSAP/R3F ref mutation.
**Mitigation:** ship with it off. Evaluate in P18 with measurement. If enabled, opt specific WebGL/GSAP files out with `"use no memo"` and re-run the full suite.

### R21 — Next 16 renamed `middleware.ts` → `proxy.ts`. **Low**

A file named `middleware.ts` simply does not run.
**Mitigation:** use `src/proxy.ts` if request interception is ever needed (unlikely here).

---

## 9. Phase Map & Critical Path

```
DISCOVERY (no application code)
  P0  Founder Intelligence ─────────┐
  P1  Project Intelligence ─────────┤   (P0 and P1 run in parallel)
                                    ▼
  P2  Narrative & Creative Direction Synthesis      [CP]
                                    │
FOUNDATION                          ▼
  P3  Foundation, Toolchain & Delivery Infrastructure  [CP]
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
  P4  Brutalist Design System   P6 Data Layer   P10-spike WebGL
      & Motion Language  [CP]      (Track B)       (Track C)
                    │
                    ▼
  P5  App Shell, Providers & Layout Primitives  [CP]
                    │
            ┌───────┴───────┐
            ▼               ▼
  P7  UI Primitives    P8 Motion & Scroll Infrastructure  [CP]
            └───────┬───────┘
                    ▼
  P9  Navigation, Footer & Page Transitions
                    ▼
  P10 WebGL Foundation & Hero Scene  [CP]
                    ▼
  P11 Founder Sections (Story · Experience · Skills)
                    ▼
  P12 IMMERSIVE PROJECT SHOWCASE  [CP] ◄── flagship phase
                    ▼
  P13 Interstitial Experiences & Scroll Choreography Pass
                    ▼
  P14 Immersive Certificates Experience
                    ▼
  P15 Contact & API
                    ▼
  P16 SEO, Metadata, PWA & Structured Data
                    │
            ┌───────┴───────┐
            ▼               ▼
  P17 Accessibility    P18 Performance Engineering  [CP]
            └───────┬───────┘
                    ▼
  P19 Testing, QA Automation, Release & Production Launch  [CP]
```

**Critical path:** P0/P1 → P2 → P3 → P4 → P5 → P8 → P10 → P12 → P18 → P19.

**Parallelisation:**

- **P0 ∥ P1** — both are read-only filesystem investigations with no shared state. Running them together saves 2–3 days.
- **Track B (P6, data layer)** — starts the moment P2 delivers the content spec; needs no design system.
- **Track C (P10 WebGL spike)** — a throwaway shader/context spike can start the moment P3 lands, well before the hero is designed. De-risks R3, R5, and R8 early, when they are cheap to fix.
- **Track D (asset pipeline)** — project screenshots, video captures, poster stills, favicons, and OG art are pure production work, blocked only by P2's art direction.
- **P17 ∥ P18** — accessibility and performance are independent.
- Inside **P12**, each project chapter is independently buildable once the chapter framework exists.

---

## 10. Remaining Inputs From the Owner

Revisions 1's input list is largely eliminated — P0 and P1 now produce it. What remains:

| Input                                              | Blocks   | Notes                                                                                                             |
| -------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| **Production domain name**                         | P16, P19 | Needed for canonical URLs, `metadataBase`, sitemap, JSON-LD. A placeholder unblocks everything before P16.        |
| **GitHub account confirmation**                    | P3       | Which account owns the public repo. `gh auth status` will confirm.                                                |
| **Contact email destination**                      | P15      | Where form submissions land.                                                                                      |
| **Review of the Founder KB before it goes public** | P0 exit  | The owner must approve what P0 wrote about them before it is committed to a public repository. Non-negotiable.    |
| **Review of the Project KB for confidentiality**   | P1 exit  | Any project under NDA or containing third-party confidential material must be flagged for exclusion or redaction. |
| **Email delivery provider**                        | P15      | Resolved by running Vercel Marketplace discovery at P15. Do not hardcode a provider SDK before then.              |

---

# PHASES

---

## P0 — Founder Intelligence

**Effort:** 1.5–2 days · **Blocked by:** nothing · **Runs parallel with:** P1 · **Blocks:** P2

### Objective

Understand the portfolio owner deeply enough that every word on the site is specific, earned, and unmistakably his — before a single line of biography is written. The failure mode being eliminated is generic portfolio copy ("passionate full-stack developer who loves clean code").

### Method

Read-only investigation of the local filesystem within the §4 allowlist. **Git history is the highest-signal source available** and must not be skipped: commit messages reveal writing voice and engineering values; commit cadence and timing reveal working patterns; branch and PR naming reveals process maturity; code comments reveal how the owner explains himself; the evolution of a repository over time reveals how his judgement has changed. Six of the nine project repositories carry history.

### Investigation targets

- **Identity & career** — CVs/résumés in any format, cover letters, LinkedIn exports, transcripts, employment documents
- **Career timeline** — roles, dates, employers, education, with evidence for each
- **Engineering philosophy** — inferred from commit messages, code comments, README voice, architectural choices repeated across projects, what he refactors and what he leaves alone
- **Technical strengths & specialisations** — measured by language/framework distribution across the nine projects, weighted by depth and recency, not self-report
- **Open-source presence** — public repos, contributions, packages, forks with real commits
- **Writing style** — voice, register, sentence rhythm, humour, technical density, Turkish/English usage. This drives all site copy.
- **Product philosophy** — what problems he chooses, who he builds for, how he scopes
- **Design preferences** — evidenced by existing UI work across the nine projects: colour, type, density, motion
- **Career goals & research interests** — from notes, drafts, applications, project selection, bookmarks within scope
- **Awards, certificates, public achievements** — certificate files, credential URLs, competition results, publications

### Deliverables

1. **`docs/kb/founder/founder-knowledge-base.md`** — the complete structured findings, every claim tagged with its evidence source.
2. **`docs/kb/founder/cv.md`** — a professional CV in a clean, exportable structure (later rendered to `public/resume.pdf`).
3. **`docs/kb/founder/founder-story.md`** — the narrative. Not a bio; an arc: what he was drawn to, what he built, what changed, where he's going. This is the source text for the site's About/Story section and it must sound like him, which is why writing-style analysis precedes it.
4. **`docs/kb/founder/engineering-profile.md`** — technical identity: languages and frameworks with evidenced depth, architectural patterns he reaches for, domains of genuine expertise, tooling fluency, and the specific things he does that most engineers at his level do not.
5. **`docs/kb/founder/voice-guide.md`** — the copywriting contract for the entire site: tone, register, vocabulary, sentence length, what he would never say. Every subsequent phase writes copy against this file.
6. **`docs/kb/founder/evidence-index.md`** — claim → source mapping, so nothing on the public site is unfounded.
7. **PII scrub report** confirming §4 compliance.

### Files

`docs/kb/founder/*.md`

### Risks addressed

R7 (secrets/PII), R14 (path encoding).

### Acceptance criteria

- [ ] All investigation targets addressed, or explicitly marked "no evidence found" — silence is a finding, not a gap to fill with invention.
- [ ] Every factual claim in the CV and Story traces to an evidence-index entry.
- [ ] **Zero secrets, credentials, or PII** in any committed file; `gitleaks` clean; §4 exclusions respected.
- [ ] The voice guide is concrete enough to write copy from — sample sentences included, not adjectives.
- [ ] **The owner has read and approved the Founder KB before it is merged to a public repository.**
- [ ] Nothing is invented. Where evidence is thin, the KB says so.

### Testing strategy

Peer-review pass against the evidence index — pick ten claims at random and verify each traces to a real source. Secret scan. Owner sign-off.

### Exit

Research Phase Exit Protocol (§5.2).

---

## P1 — Project Intelligence & Technical Research

**Effort:** 3–4 days · **Blocked by:** nothing · **Runs parallel with:** P0 · **Blocks:** P2, P6, P12

### Objective

Understand every project that will appear in the portfolio well enough to present it as a technologist would, not as a résumé bullet. The portfolio is generated from this knowledge base — never from assumptions about what these projects probably do.

### Scope — verified present, 2026-08-02

| #   | Project             | Path                                                               | Source files | Git history |
| --- | ------------------- | ------------------------------------------------------------------ | ------------ | ----------- |
| 1   | FormAI Fitness Koçu | `/home/emre/Downloads/FormAI-FitnessKoçu`                          | 456          | ✅          |
| 2   | Pet Triage          | `/home/emre/Downloads/Pet Triage`                                  | 287          | ✅          |
| 3   | My Digital Book     | `/home/emre/Downloads/MY-DİGİTAL-BOOK`                             | 153          | ✗           |
| 4   | Ehliyet Akademi     | `/home/emre/Downloads/OTHER-RESEARCH/other_report/ehliyet-akademi` | **2,413**    | ✅          |
| 5   | Android Agent       | `/home/emre/Downloads/OTHER-RESEARCH/android-agent`                | 101          | ✗           |
| 6   | CoachScore          | `/home/emre/Downloads/OTHER-RESEARCH/CoachScore-app`               | 477          | ✗           |
| 7   | Social Meeting App  | `/home/emre/Downloads/OTHER-RESEARCH/social-meeting-app`           | 229          | ✅          |
| 8   | Cloud Waste Hunter  | `/home/emre/Downloads/Cloud-Waste-Hunter`                          | 210          | ✅          |
| 9   | Vibing Coder AI     | `/home/emre/Downloads/Vibing-Coder-AI`                             | 26           | ✅          |

**~4,350 source files total.** Counts exclude `node_modules`, `.git`, `build`, `dist`, `.next`, and virtualenvs. Paths #1 and #3 contain non-ASCII characters — **always quote them** (R14).

### Method — this is not a README exercise

For each project, in this order:

1. **Structural map** — real folder structure with dependency directories excluded; entry points; module boundaries; where the complexity actually concentrates.
2. **Dependency forensics** — manifests (`package.json`, `requirements.txt`, `build.gradle`, `pubspec.yaml`, `go.mod`, `Cargo.toml`) → the true stack, including what was tried and abandoned.
3. **Architecture reconstruction** — layers, data flow, state management, persistence, API surface, auth model, background work, external integrations. Produce a Mermaid diagram per project.
4. **Git archaeology** (six projects) — first commit, cadence, the commits that changed direction, refactors, reverts, messages that explain reasoning. This is where "engineering decisions" actually live; READMEs record intentions, git records what happened.
5. **Code reading of the hard parts** — the largest and most-churned files, custom algorithms, non-obvious abstractions, performance-sensitive paths, anything hand-rolled instead of imported. Depth is proportional to portfolio prominence.
6. **Innovation identification** — what is genuinely non-standard here? An unusual architecture, a hard problem solved cleanly, an integration most people get wrong, a performance result worth quoting. **This is the material the showcase is built from.** A project without an identified innovation gets a smaller chapter, not an invented one.
7. **Visual capture** — tiered, per §4 authenticity policy:
   - **Tier A** — existing screenshots, design files, or demo videos in-repo. Best case.
   - **Tier B** — run it. If it starts with a documented command and no unavailable external dependency, run it and capture with Playwright or Claude Chrome. Use `ffmpeg` for video → poster stills.
   - **Tier C** — reconstruct. Extract the real colour tokens, typography, spacing, and component structure from the source, and build an honest representative visual. **Tagged `capture: recreated`. Never presented as a live capture.**
   - Record which tier each asset came from.
8. **UX & visual language extraction** — actual colour palette, type choices, spacing system, iconography, motion. Feeds the per-project art direction in P2.
9. **Honest assessment** — strengths, weaknesses, technical debt, production readiness (prototype / working / deployed / in-use), and challenges genuinely solved. Weaknesses stay in the KB; they inform which projects lead and which support.

### Extraction template — identical for all nine

`purpose` · `problem` · `audience` · `architecture` (+ diagram) · `stack` · `structure` · `engineering-decisions` · `innovations` · `implementation-highlights` · `visuals` (+ tier) · `ux-direction` · `visual-language` · `strengths` · `weaknesses` · `achievements` · `challenges-solved` · `production-readiness` · `showcase-features` · `visual-opportunities` · `narrative-hook` · `evidence`

`narrative-hook` and `visual-opportunities` are the direct inputs to P12 — the one-sentence reason this project is interesting, and the concrete WebGL/motion idea that expresses it.

### Time-boxing (R6)

Flagship candidates: **up to 6h each**. Supporting projects: **up to 3h each**. `ehliyet-akademi` gets an extended box (**8h**) given its 2,413 source files. When the box expires, the template is completed from what is known and gaps are marked explicitly. The phase is done when nine templates are complete — not when the code is exhausted.

### Deliverables

1. `docs/kb/projects/<slug>.md` × 9 — completed templates with ASCII slugs (R14)
2. `docs/kb/projects/project-knowledge-base.md` — the synthesis: comparative stack analysis, capability map, recurring engineering patterns, and the **recommended flagship ranking** with reasoning
3. `docs/kb/projects/assets/<slug>/` — captured and recreated visuals, optimised, with a manifest recording each asset's capture tier
4. Nine architecture diagrams (Mermaid, in-file)
5. Confidentiality flag list for owner review

### Files

`docs/kb/projects/**`

### Risks addressed

R6 (scope), R7 (secrets — nine private codebases), R14 (paths).

### Acceptance criteria

- [ ] All nine templates complete, every field either filled or explicitly marked "not determinable."
- [ ] Every project has a Mermaid architecture diagram.
- [ ] Every project has at least one visual asset with a recorded capture tier.
- [ ] Flagship ranking is justified by evidence — innovation, visual potential, and narrative strength — not by recency or file count.
- [ ] Git archaeology completed for all six repositories that have history.
- [ ] **No source code copied into this repository.** `gitleaks` clean. Quoted snippets secret-checked.
- [ ] Owner has flagged any confidential project before merge.
- [ ] Zero invented capabilities. Every claim traceable to code, commit, or config.

### Testing strategy

Cross-check ten random KB claims against source. Verify every asset path resolves and every capture tier is recorded. Secret scan. Owner confidentiality review.

### Exit

Research Phase Exit Protocol (§5.2).

---

## P2 — Narrative & Creative Direction Synthesis

**Effort:** 1.5–2 days · **Blocked by:** P0, P1 · **Blocks:** P4, P6, P12

### Objective

Convert two knowledge bases into a buildable specification: what the site says, in what order, in what voice, and what each surface looks and moves like under the Technical Brutalist direction. **This is the phase that prevents P4–P14 from making a thousand uncoordinated aesthetic micro-decisions.**

### Deliverables

1. **`docs/direction/content-spec.md`** — every section, every string, final copy written against the P0 voice guide. Section order, narrative arc, CTA hierarchy, microcopy, empty and error states. No later phase writes copy; later phases render this file.
2. **`docs/direction/art-direction.md`** — the Technical Brutalist system made concrete: the type specimen (display face, its 8–20vw behaviour, tracking curve, the deliberate breaking points), the palette poles and the single accent, grid and its intentional violations, surface treatment, texture/grain, the visual motif that recurs across every section. Includes explicit anti-patterns: what this site will never look like.
3. **`docs/direction/motion-language.md`** — the choreography contract: the easing family, the duration scale and what earns "cinematic," entrance grammar, transition vocabulary, scroll-choreography rules (when to pin, when to scrub, when to release), cursor and hover physics, and the REDUCED-mode equivalent of every one of them.
4. **`docs/direction/webgl-direction.md`** — the 3D identity. Hero scene concept. **A per-project scene concept for each of the nine chapters**, each derived from that project's `visual-opportunities` and `narrative-hook`, each visually distinct but recognisably one system. Shader techniques per chapter. Camera choreography language. The shared-material strategy that keeps compilation cost bounded (R5).
5. **`docs/direction/showcase-narrative.md`** — the scroll script for P12: chapter order, per-chapter beats (problem → architecture → innovation → outcome), transitions between chapters, and the pacing map.
6. **`docs/direction/sitemap.md`** — routes, sections, anchors, navigation model.
7. **`docs/direction/asset-manifest.md`** — every image, video, still, and 3D asset the build needs, with source, target format, dimensions, and budget.

> **Load the `frontend-design` skill at the start of this phase.** The single largest risk to a brutalist direction is that it collapses into "black background, big white Helvetica, one lime accent" — which is now itself a template. This phase must produce a specific point of view, not a genre.

### Files

`docs/direction/*.md`

### Acceptance criteria

- [ ] Every site string is final and written in the owner's evidenced voice — zero lorem, zero placeholders.
- [ ] All nine chapters have a distinct, buildable WebGL concept traceable to that project's KB entry.
- [ ] Art direction is specific enough that two engineers building different sections would produce visually consistent results.
- [ ] Motion language specifies a REDUCED-mode equivalent for every effect.
- [ ] The direction is defensibly distinctive — it does not read as a brutalist template.
- [ ] Asset manifest is complete and budgeted.

### Testing strategy

Direction review against §1.1. Cross-reference every content claim back to the P0/P1 evidence indexes. Anti-pattern check: name three well-known sites this could be confused with; if any is a close match, the direction is not yet distinctive enough.

### Exit

Research Phase Exit Protocol (§5.2).

---

## P3 — Foundation, Toolchain & Delivery Infrastructure

**Effort:** 1.5–2 days · **Blocked by:** P2 · **Blocks:** everything after it

### Objective

A green, reproducible application skeleton **and the complete delivery pipeline**, so that every subsequent phase can execute the Phase Exit Protocol from its first commit. Delivery infrastructure is built now, not at the end.

### Deliverables

**Application skeleton**

1. Next 16 scaffold (`--typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`), Turbopack.
2. `package.json` with exact pins for `react`, `react-dom`, `typescript`, `three`, `@types/three`, `@react-three/fiber`; `overrides` for react/react-dom; committed `package-lock.json`.
3. `tsconfig.json` strict, plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`.
4. Flat ESLint config: `next/core-web-vitals` + `next/typescript` + typed `typescript-eslint`, plus project rules — ban `framer-motion` imports (R18), ban barrel imports from `@react-three/drei` (R10), ban more than one `<Canvas>` (R3).
5. Prettier + `prettier-plugin-tailwindcss` + `eslint-config-prettier`.
6. Scripts: `dev` `build` `start` `lint` `lint:fix` `typecheck` `format` `format:check` `test` `test:e2e` `test:a11y` `analyze` `size` `lhci` `validate:content` `verify`.
7. `scripts/verify-toolchain.mjs` — fails if `typescript` ≥6.1, `react` outside `>=19 <19.3`, both `motion` and `framer-motion` present, or Node major ≠ 24.
8. `.nvmrc` (24), `.editorconfig`, `.gitignore`, `.env.example`.

**Repository & delivery** 9. Public GitHub repo via `gh repo create`; `main` protected per §6.3; topics, description, homepage. 10. Community files: `LICENSE` (MIT), `README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`. 11. Issue templates (bug, feature, phase task, config) and the PR template **containing the §5.1 PEP checklist verbatim**. 12. `commitlint` + `husky` (`commit-msg`, `pre-commit`) + `lint-staged`. 13. `.github/workflows/ci.yml` — the full gate (§6.5). `release.yml` with `semantic-release`. `codeql.yml`. `stale.yml`. 14. `gitleaks` as a **blocking** CI job (R7). 15. `.github/dependabot.yml` (security + Actions only) and `renovate.json` (npm, with the pinned-package hold list) — scoped per §6.6. 16. **Vercel CLI upgraded to `58.4.4`**, project linked, env scaffolded, **automatic production promotion disabled**, preview-per-push confirmed. 17. Claude Chrome site permission granted for the preview domain.

**Documentation & baseline** 18. `CLAUDE.md` — §2.7 animation ownership, §7 experience modes, the Tailwind-v4-has-no-JS-config warning, pin rationale, the one-canvas rule. 19. `docs/adr/0001-stack-and-pins.md`, `0002-one-webgl-context.md`, `0003-experience-modes.md`. 20. **Baseline Lighthouse** on the bare app → `docs/perf-baseline.md`. 21. **WebGL smoke test** at `src/app/dev/webgl-spike/` — proves `three@0.185` + R3F 9.7 + drei 10.7 + postprocessing 3.0.4 + React 19.2 compile, render, composite an effect, and dispose cleanly. Deleted at the end of P10.

### Files

`package.json` · `tsconfig.json` · `next.config.ts` · `eslint.config.mjs` · `prettier.config.mjs` · `commitlint.config.mjs` · `.husky/*` · `.github/**` · `renovate.json` · `vercel.ts` · `scripts/verify-toolchain.mjs` · `CLAUDE.md` · `docs/adr/*` · `src/app/dev/webgl-spike/*`

### Risks addressed

R1, R2, R7, R15, R16, R18, R21.

### Acceptance criteria

- [ ] `npm ci && npm run verify` passes from a clean clone, zero warnings.
- [ ] `node scripts/verify-toolchain.mjs` exits 0; `npm ls typescript` → `5.9.3`; `npm ls react` → `19.2.8`.
- [ ] A test PR runs the full CI gate green and produces a working Vercel preview URL.
- [ ] Direct push to `main` is rejected.
- [ ] `vercel --version` → `58.4.4`; production auto-promotion confirmed disabled.
- [ ] `gitleaks` job present and blocking.
- [ ] Dependabot and Renovate scoped so no dependency is claimed by both.
- [ ] WebGL spike renders with a post-processing effect, zero console errors, and disposes cleanly on unmount.
- [ ] Claude Chrome can open the preview URL and read its console.
- [ ] Baseline Lighthouse recorded.

### Testing strategy

This phase builds the test harness for every later phase. Its own verification is the end-to-end dry run: a throwaway PR that exercises steps 1–13 of the PEP completely, including the Chrome review, before any feature work begins.

### Exit

Full Phase Exit Protocol (§5.1) — first live execution.

---

## P4 — Brutalist Design System & Motion Language

**Effort:** 2–2.5 days · **Blocked by:** P2, P3 · **Blocks:** P5, P7, P9, P11–P15

### Objective

Encode the P2 art direction as Tailwind v4 tokens so no component ever hardcodes a colour, size, duration, or easing — while ensuring the system can express brutalist extremes (20vw type, negative tracking, hard edges, deliberate grid violation) rather than fighting them.

### Deliverables

1. **`src/app/globals.css`** — `@import "tailwindcss"` plus a complete `@theme`: contrast poles and accent, a display type scale reaching 20vw via `clamp()`, a body scale, tracking tokens including negative values, spacing rhythm, hard-edge radius tokens (mostly `0`), border weights (brutalism uses weight where other systems use shadow), z-index scale, grain/texture tokens, motion durations, and the easing family.
2. **Motion tokens as CSS variables** — `--ease-*`, `--dur-*` — read by GSAP and Motion via `getComputedStyle`. One source of truth for feel across both libraries.
3. **Type system** — `next/font/local` for the display face; at most two families / three weights; `adjustFontFallback` with correct metrics (R13). The display face is the identity and gets a real specimen page.
4. **Grid system** — the exposed grid, its breakpoints, and the documented rules for violating it. Includes an optional dev-mode grid overlay.
5. **Dual themes** — the brutalist direction is contrast-led; both themes must be designed deliberately, not inverted.
6. **Contrast audit sheet** — every foreground/background pair with measured ratios. High-contrast brutalism makes this easy for body text; the risk is accent-on-dark and text-over-WebGL. Both are audited here.
7. **`forced-colors` and `prefers-contrast: more` fallbacks** for grain, gradient, and glass treatments.
8. **Base layer** — focus-visible ring (thick and unmissable, fitting the direction), selection colour, `scroll-margin-top` (WCAG 2.4.11), `text-wrap: balance` on headings, custom cursor foundation.
9. **`docs/design-system.md`** — the token contract.

### Files

`src/app/globals.css` · `src/styles/{theme,typography,grid,texture}.css` · `src/lib/fonts.ts` · `src/config/motion.config.ts` · `docs/design-system.md`

### Risks addressed

R13, R16.

### Acceptance criteria

- [ ] Zero hardcoded hex values, durations, or bezier literals outside `@theme`.
- [ ] Display type scales from 320px to 2560px without breaking layout or clipping descenders at any size.
- [ ] Both themes pass contrast for every documented pair.
- [ ] Fonts self-hosted; zero external font requests.
- [ ] The system can express the P2 direction without any component needing an escape hatch.
- [ ] `forced-colors` renders a usable, legible page.

### Testing strategy

Automated contrast test over the token map. Manual review at five breakpoints × two themes. Forced-colors pass. Specimen page reviewed in Claude Chrome per the PEP.

### Exit

Full PEP (§5.1).

---

## P5 — App Shell, Providers & Layout Primitives

**Effort:** 1 day · **Blocked by:** P4 · **Blocks:** P7, P8, P9

### Objective

Route structure, provider composition, and the experience-mode foundation — established before any feature component exists.

### Deliverables

1. **`src/app/layout.tsx`** — `<html lang suppressHydrationWarning>`, font variables, `metadataBase`, `viewport` with `themeColor` per scheme, skip-link as first focusable element, `<main id="main">`.
2. **Provider composition, in this exact order** (outer → inner): `ThemeProvider` → `ExperienceModeProvider` → `MotionPreferenceProvider` → `MotionConfig reducedMotion="user"` → `LenisProvider` → `WebGLProvider` (the single-context root) → children. The order matters: mode must resolve before Lenis and WebGL initialise.
3. **`ExperienceModeProvider`** (§7) — resolves FULL / REDUCED / STATIC **in `useEffect` only** (R9). Server and first client paint both render STATIC; FULL upgrades after mount. Detection: WebGL2 context probe, pointer type, viewport, `prefers-reduced-motion`, and the in-app motion toggle. Exposes mode plus a `useExperienceMode()` hook.
4. **Layout primitives** — `<Container>`, `<Section>` (semantic `<section aria-labelledby>` with id and scroll-margin), `<Grid>`, `<Bleed>` (for deliberate grid violation).
5. **Route boundaries** — `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, all designed to the brutalist direction. A 404 on an Awwwards-grade site is a design opportunity, not a fallback.
6. **`src/lib/cn.ts`**, **`src/config/site.config.ts`**.
7. **Server/client boundary policy** — Server Components by default; `"use client"` confined to `providers/`, `components/motion/`, `components/webgl/`, and interactive leaves.

### Files

`src/app/{layout,page,error,global-error,not-found,loading}.tsx` · `src/providers/**` · `src/components/layout/{container,section,grid,bleed}.tsx` · `src/lib/cn.ts` · `src/config/site.config.ts`

### Risks addressed

R9.

### Acceptance criteria

- [ ] Zero hydration warnings on load, theme toggle, and mode resolution.
- [ ] Experience mode never changes DOM structure at hydration — verified by comparing server HTML to first client paint.
- [ ] Skip-link is the first Tab stop and moves focus to `#main`.
- [ ] No FOUC on theme.
- [ ] `"use client"` count minimal and justified.
- [ ] 404 and error routes are on-brand.

### Testing strategy

Playwright: zero console errors/warnings; first Tab stop; theme toggle without hydration error; forced STATIC and FULL modes both render. Unit test `cn()`.

### Exit

Full PEP (§5.1).

---

## P6 — Type-Safe Data Layer _(Track B — parallelizable from P2)_

**Effort:** 1 day · **Blocked by:** P2 (content spec), P1 (project KB) · **Blocks:** P11–P16

### Objective

A validated, typed content layer sourced from the knowledge bases. No component holds literal content.

### Deliverables

1. **`src/types/content.ts`** — readonly domain types: `Project` (with `slug`, `featured`, `chapterConfig`, `narrativeBeats`, `stack: TechId[]`, `links`, `visuals` with capture tier), `ExperienceItem`, `SkillCategory`/`Skill`, `TechStackItem`, `SocialLink`, `Certificate`, `FounderProfile`.
2. **`src/data/*.ts`** — populated **from `docs/kb/`**, each `as const satisfies readonly T[]`. `satisfies` not `:`, so literal types survive for downstream inference.
3. **ASCII slugs fixed here** (R14) — `formai-fitness-kocu`, `pet-triage`, `my-digital-book`, `ehliyet-akademi`, `android-agent`, `coachscore`, `social-meeting-app`, `cloud-waste-hunter`, `vibing-coder-ai`. Routes, filenames, and asset paths derive from these, never from the source directory names.
4. **`src/lib/schemas.ts`** — zod schemas mirroring the types.
5. **`scripts/validate-content.mjs`** — parses all data through the schemas; non-zero exit on failure; wired into CI.
6. **Selector helpers** in `src/data/index.ts` — `getFeaturedProjects()`, `getShowcaseChapters()`, `getProjectsByTech()`, `getSkillsByCategory()`, `getSortedExperience()`, `getCertificates()`. Pure, unit-tested; no section component contains filtering logic.
7. **`TechId` union derived from `techStack`** — a project referencing a nonexistent technology is a compile error, not a blank icon at runtime.
8. **Asset normalisation** — all P1 visuals to consistent aspect ratios, AVIF + WebP via `sharp`, `blurDataURL` generated at build.

### Files

`src/types/**` · `src/data/**` · `src/lib/schemas.ts` · `scripts/validate-content.mjs` · `public/images/projects/**`

### Risks addressed

R14.

### Acceptance criteria

- [ ] `npm run validate:content` passes; corrupting one entry fails it with a readable message.
- [ ] Unknown `TechId` is a compile error.
- [ ] Zero content strings inside `components/`.
- [ ] Selectors at 100% unit coverage.
- [ ] Every project carries a narrative hook, at least one visual with its capture tier, and a chapter config.
- [ ] All nine certificates and all experience entries traceable to the Founder KB.

### Testing strategy

Vitest over selectors and schemas. Type-level tests (`@ts-expect-error` assertions) proving invalid data does not compile.

### Exit

Full PEP (§5.1).

---

## P7 — UI Primitive Library (Brutalist)

**Effort:** 2–2.5 days · **Blocked by:** P4, P5 · **Blocks:** P9, P11–P15 · **Parallel with:** P8

### Objective

A composable, accessible primitive set expressing the brutalist direction. Every later phase assembles from these; if a later phase needs a new primitive, it belongs here.

| Component                              | Notes                                                                                                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                               | Variants primary/secondary/ghost/link, sizes sm/md/lg, `asChild` polymorphism, loading and disabled states. Brutalist treatment: hard edges, heavy borders, offset shadow on press.     |
| `AnimatedButton`                       | Composes `Button` with a fill/slice/displacement micro-interaction. Does not fork it.                                                                                                   |
| `MagneticButton`                       | Pointer attraction, `(pointer: fine)` only, no-op under REDUCED. RAF-throttled, damped lerp via `maath`.                                                                                |
| `CustomCursor`                         | Direction-critical. Context-reactive (default / hover / drag / view), blend-mode driven, hidden under REDUCED and on coarse pointers, never replaces the native cursor for form fields. |
| `Card`                                 | Composition slots `Card.Media` / `Card.Body` / `Card.Footer`.                                                                                                                           |
| `GlassCard`                            | `backdrop-filter` variant with an opaque `forced-colors` fallback. GPU cost is real — cap simultaneous instances.                                                                       |
| `GradientBorder`                       | Masked pseudo-element or `border-image`, animated via `@property --angle` for GPU-composited rotation. Not a nested-div hack.                                                           |
| `Badge`                                | Tech tags, status, category.                                                                                                                                                            |
| `SectionTitle`                         | Eyebrow + display heading + optional description; heading level via prop; one `<h1>` per page enforced.                                                                                 |
| `Tooltip`                              | Focus **and** hover, Escape to dismiss, `role="tooltip"` + `aria-describedby`, hoverable content (WCAG 1.4.13).                                                                         |
| `Marquee`                              | Velocity-reactive infinite strip. Pauses on hover and under REDUCED; duplicated track `aria-hidden`.                                                                                    |
| `ScrambleText` / `TextDistort`         | Brutalist type effects. Must preserve the accessible text node — effects apply to a visual layer, never by mutating readable content.                                                   |
| `SkipLink` · `VisuallyHidden` · `Icon` | Accessibility infrastructure.                                                                                                                                                           |

Plus `src/app/dev/kitchen-sink/page.tsx` — every component, every variant, every state. `noindex`, sitemap-excluded, and the P19 visual-regression target.

### Files

`src/components/ui/**` · `src/hooks/{use-magnetic,use-media-query,use-mounted,use-cursor}.ts` · `src/app/dev/kitchen-sink/page.tsx`

### Acceptance criteria

- [ ] Every interactive primitive is keyboard-operable with a visible focus indicator meeting 3:1 contrast.
- [ ] Every target ≥24×24 CSS px (WCAG 2.5.8); ≥44×44 for primary actions.
- [ ] Zero `any`; props extend the correct native element types.
- [ ] Text effects never break the accessible name or screen-reader output.
- [ ] Custom cursor degrades correctly on touch and under REDUCED, and never hides the caret in form fields.
- [ ] Kitchen sink renders clean.

### Testing strategy

Vitest + Testing Library for keyboard, ARIA wiring, and variants. `@axe-core/playwright` on the kitchen sink. Visual snapshots deferred to P19.

### Exit

Full PEP (§5.1).

---

## P8 — Motion & Scroll Infrastructure

**Effort:** 2.5–3 days · **Blocked by:** P5 · **Blocks:** P9–P15 · **Parallel with:** P7

### Objective

Build the scroll and animation substrate **once**, correctly. Every section afterwards is a thin declarative consumer. Given §1.1's aggressive scroll choreography, this phase determines whether the site feels engineered or improvised.

### Deliverables

1. **`LenisProvider`** — one global instance. `autoRaf: false`, tuned `lerp`, `syncTouch: false` (native momentum beats emulated). Destroyed and replaced by native scroll under REDUCED.
2. **GSAP ↔ Lenis integration** (`src/lib/gsap.ts`) — plugins registered once; Lenis driven from `gsap.ticker`; `lagSmoothing(0)`; `lenis.on('scroll', ScrollTrigger.update)`; `ScrollTrigger.refresh()` after `document.fonts.ready`, after WebGL mount, after chapter asset settle, and on debounced body `ResizeObserver` (**R4**).
3. **`MotionPreferenceProvider`** — OS preference plus persisted in-app override; drives `MotionConfig`, `gsap.matchMedia()`, Lenis lifecycle, and experience mode.
4. **Motion primitives** (`src/components/motion/`), all on `useGSAP` with scopes so cleanup is automatic:
   - `<Reveal>` — masked entrance, direction/distance/delay configurable
   - `<TextReveal>` — SplitText by line/word/char, gated on `document.fonts.ready`, `min-h` reserved, reverts cleanly (**R13**)
   - `<ImageReveal>` — clip-path/mask wipe over `next/image`
   - `<Stagger>` — shared-timeline orchestration
   - `<Parallax>` — scrubbed translation, multi-layer
   - `<ScrollProgress>` — `role="progressbar"` with live values
   - `<PinnedSection>` — pin wrapper with correct spacer handling
   - `<HorizontalScroll>` — pinned horizontal rail, keyboard-navigable, `scrollIntoView`-aware (**R11**)
   - `<ScrollVelocity>` — velocity-reactive skew/distort, a signature brutalist device
   - `<PageTransition>` — `AnimatePresence` route transition that resets scroll and refreshes ScrollTrigger on exit complete
   - `<SectionTakeover>` — full-viewport cinematic transition between major sections
5. **Focus-driven scroll sync** (**R11**) — focusing an element inside a pinned or horizontal section drives the timeline to that element's position. Without this, aggressive scroll choreography is a keyboard trap.
6. **Animation accessibility contract** — nothing exceeds 5s or loops without a pause control (WCAG 2.2.2); nothing flashes >3×/s (2.3.1); REDUCED removes transforms entirely, keeping opacity ≤150ms.
7. **`docs/motion-guidelines.md`** — conventions: every animation scoped, no bare `gsap.to` in components, no ScrollTrigger created outside a scope.

### Files

`src/providers/{lenis,motion-preference}.tsx` · `src/lib/gsap.ts` · `src/components/motion/**` · `src/hooks/{use-lenis,use-reduced-motion,use-scroll-progress,use-in-view,use-mouse-parallax,use-scroll-velocity}.ts` · `docs/motion-guidelines.md`

### Risks addressed

R4, R11, R13.

### Acceptance criteria

- [ ] Exactly one Lenis instance at runtime (dev-mode assertion).
- [ ] Zero ScrollTrigger drift after font load, image load, WebGL mount, and resize.
- [ ] Unmounting any animated component returns `ScrollTrigger.getAll().length` to baseline.
- [ ] Under REDUCED: Lenis destroyed, native scroll, no transform animations, all content immediately visible and reachable, all pinning flattened.
- [ ] Focus-driven scroll sync works in both pinned and horizontal contexts.
- [ ] Sustained 60fps scroll on desktop; no scroll-attributable long task >50ms.
- [ ] Text reveal produces zero CLS.

### Testing strategy

Playwright with `reducedMotion: 'reduce'` asserting visibility and absence of transforms. Dev instrumentation route asserting trigger counts across mount/unmount cycles. Keyboard traversal of a pinned test section. Performance-panel review at 4× CPU throttle. Chrome review per PEP.

### Exit

Full PEP (§5.1).

---

## P9 — Navigation, Footer & Page Transitions

**Effort:** 1–1.5 days · **Blocked by:** P7, P8 · **Blocks:** P11–P15

### Objective

Navigation that survives smooth scroll, pinned sections, and cinematic transitions — and looks like it belongs to the direction.

### Deliverables

1. **`Header`** — brutalist treatment, scroll-state transition, hide-on-down/reveal-on-up (disabled under REDUCED).
2. **`DesktopNav`** — section registry-driven, animated active indicator (Motion `layoutId`), scroll-spy via `IntersectionObserver` (not scroll math), `aria-current="location"`. Must remain accurate through pinned sections, where naive scroll-spy fails.
3. **`MobileNav`** — full-screen takeover. Focus trap, Escape, `aria-expanded`/`aria-controls`, `inert` on background, scroll lock coordinated through Lenis (`lenis.stop()`/`start()`, never bare `overflow: hidden`), staggered entrance, focus returned to trigger on close.
4. **Anchor navigation** — `lenis.scrollTo(target, { offset: -headerHeight })`; `scroll-margin-top` for native/keyboard jumps (WCAG 2.4.11). Anchors that target pinned sections must resolve to the correct timeline position, not the raw element top.
5. **`Footer`** — nav columns, social icons (accessible names, ≥24px targets, `rel="noopener noreferrer"`), motion toggle, theme toggle, and a **server-rendered** copyright year (R9).
6. **`ScrollProgress`** in the header.
7. **Page transitions** — the cinematic route transition from P8, wired at the layout level.

### Files

`src/components/layout/{header,desktop-nav,mobile-nav,footer,theme-toggle,motion-toggle}.tsx` · `src/hooks/{use-scroll-direction,use-active-section,use-focus-trap,use-scroll-lock}.ts` · `src/config/navigation.ts`

### Acceptance criteria

- [ ] Mobile nav traps focus, closes on Escape, restores focus, sets background `inert`, locks scroll via Lenis.
- [ ] Anchors land with the section heading fully visible below the header — including anchors into pinned sections — in both smooth and REDUCED modes.
- [ ] Scroll-spy is correct at every position, including inside pinned sections and at page bottom.
- [ ] Keyboard traversal header → nav → main → footer is logical, untrapped, and never focus-obscured (WCAG 2.4.11).
- [ ] Zero hydration warnings.

### Testing strategy

Playwright keyboard journey; axe with mobile nav open; anchor-offset verification at every breakpoint; scroll-spy assertion across a pinned section. Chrome review per PEP.

### Exit

Full PEP (§5.1).

---

## P10 — WebGL Foundation & Hero Scene

**Effort:** 3–4 days · **Blocked by:** P8 (spike from P3) · **Blocks:** P12, P13, P14, P18

### Objective

Establish the single-context WebGL architecture the whole site depends on, and ship a hero scene that sets the technical bar. **This phase's architecture decisions constrain P12 and P14 — get them right here.**

### 10.1 — The one-canvas architecture (R3)

A **single persistent WebGL context** for the entire page, mounted at the provider level. Chapter and section scenes render into it via drei `<View>` viewport scoping or a scroll-driven scene-swap graph. Enforced by lint rule and a dev-mode assertion. Nine independent canvases would exhaust the browser's context budget and produce intermittent black sections — the exact failure this prevents.

### 10.2 — Mount strategy (R10, R19)

`dynamic(() => import('...'), { ssr: false, loading: () => <Poster /> })`, mounted only after the hero is visible **and** `requestIdleCallback` fires post-LCP. A pre-rendered AVIF poster is the LCP element and cross-fades out on first successful frame. **STATIC mode never loads this chunk at all.**

### 10.3 — Full-fidelity rendering (§1.4)

On the FULL path, nothing is reduced:

- DPR to native, capped at 2 only because above 2 is invisible and quadratically expensive — not as a quality concession
- Antialiasing on (MSAA or SMAA via the composer)
- Shadows on, high-resolution
- **Post-processing on by default** — bloom, chromatic aberration, film grain, vignette, and shader-based transitions, tuned per the P2 WebGL direction
- Full particle counts, full geometry detail, full lighting
- **No adaptive downgrade.** `PerformanceMonitor` and `r3f-perf` are telemetry only; they report, they never throttle.

### 10.4 — Hero scene

Built to the P2 `webgl-direction.md` concept. Displacement-driven geometry via `three-custom-shader-material` (keeps real lighting and shadows while allowing vertex work), an instanced particle field, and a lighting rig of ambient fill + directional key + accent point light, composited through the effect chain.

### 10.5 — OrbitControls as a core feature (§1.2)

- Free rotation: **no polar clamp, no azimuth limit**
- `enableDamping` with tuned `dampingFactor` and `rotateSpeed`; momentum carries through release
- `enableZoom={false}`, `enablePan={false}`
- Idle `autoRotate` that yields immediately to input and resumes smoothly after a pause
- Cursor state changes on hover and drag (via `CustomCursor`)

### 10.6 — Interaction accessibility (R12)

Because rotation is a primary interaction, the canvas is a control and is built as one:

- Focusable wrapper with an accessible name and visually-hidden usage instructions
- **Arrow keys rotate**; Home resets orientation; the wrapper is a proper Tab stop
- A visible affordance appears on first focus
- Touch: horizontal drag rotates, vertical drag passes through to page scroll — graceful degradation per §1.4, so the page never traps scroll
- This satisfies WCAG 2.5.7 by adding paths, not by limiting rotation

### 10.7 — Shader compilation strategy (R5, R19)

`KHR_parallel_shader_compile` where available; `renderer.compile()` warmup during the intro sequence; a shared material pool so common effects compile once; staggered instantiation by scroll proximity rather than mounting everything at once.

### 10.8 — Disposal discipline (R8)

Geometries, materials, textures, render targets, and the effect composer all created in `useMemo` and disposed in the matching cleanup. `gl.dispose()` on unmount. Textures in AVIF/WebP or KTX2.

### 10.9 — Failure handling

WebGL2 unavailable, context creation failure, or `webglcontextlost` all fall back to the poster with no error UI and no console error. Context restoration is handled where the browser offers it.

### Deliverables

`WebGLProvider` (single context root) · `ExperienceMode` integration · `HeroScene` · `Poster` · shader material library · effect-chain configuration · shader warmup utility · `leva` dev panel behind a flag · `r3f-perf` behind a flag · deletion of `src/app/dev/webgl-spike`.

### Files

`src/components/webgl/{provider,canvas-root,hero-scene,poster,lights,particles,materials/**,effects/**,warmup.ts}` · `src/hooks/{use-idle-mount,use-page-visibility,use-webgl-capability}.ts` · `src/config/webgl.config.ts` · `public/images/hero-poster.avif`

### Risks addressed

R3, R5, R8, R9, R10, R12, R19.

### Acceptance criteria

- [ ] **Exactly one WebGL context exists** at any time, asserted in dev and by an E2E test.
- [ ] WebGL chunk is absent from the initial route JS (verified in `npm run analyze`); LCP is the poster.
- [ ] **STATIC mode loads zero Three.js bytes** — verified in the network panel.
- [ ] Sustained 60fps on desktop with post-processing enabled at 1440p.
- [ ] OrbitControls rotate freely in all axes with premium damping; zoom and pan disabled.
- [ ] Arrow-key rotation works; the canvas wrapper is focusable with an accessible name.
- [ ] Vertical touch drag over the canvas scrolls the page.
- [ ] Mount/unmount 20× returns `renderer.info.memory.geometries` and `.textures` to baseline (**R8**).
- [ ] REDUCED renders a single static frame with no RAF loop running.
- [ ] WebGL disabled → poster renders, page fully usable, console clean.
- [ ] No shader-compilation stall >100ms after warmup.
- [ ] Desktop Lighthouse Performance ≥95 with the hero live.

### Testing strategy

Playwright projects with WebGL disabled and forced STATIC. Memory-leak spec reading `renderer.info` via `page.evaluate` across repeated mounts. Context-count assertion. Keyboard rotation spec. Frame-rate capture during OrbitControls interaction. Lighthouse desktop + mobile. Full Chrome review with GIF capture of the rotation interaction.

### Exit

Full PEP (§5.1).

---

## P11 — Founder Sections: Story, Experience & Skills

**Effort:** 2.5–3 days · **Blocked by:** P6, P7, P8, P9 · **Blocks:** P16

### Objective

Introduce the founder at the standard §1.1 demands, using P0's material. No generic biography text — the copy is P2's, written in P0's evidenced voice.

### 11.1 — Hero content

Display headline at brutalist scale with `TextReveal` line-splitting, subhead, CTA pair, social row, scroll cue, layered over the P10 hero scene. One `<h1>`. Foreground text parallax at lower intensity than the 3D. On-load timeline, not scroll-triggered.
**Accept:** hero fully readable with JS disabled; text contrast ≥4.5:1 over every part of the canvas it overlaps (measured, not assumed); CTA is the second Tab stop.

### 11.2 — Founder Story

The P0 narrative arc, delivered as a scroll-driven sequence rather than a paragraph block: pinned chapters, progressive `TextReveal`, layered parallax, portrait with `ImageReveal`. Brutalist editorial layout with deliberate grid violation.
**Accept:** the section is meaningful and complete without animation; zero CLS from the portrait; every claim traces to the Founder KB.

### 11.3 — Experience timeline

Semantic `<ol>` with `<time datetime>`. Scrubbed progress line, asymmetric desktop layout, single column on mobile. Decorative connectors `aria-hidden`.
**Accept:** dates machine-readable; keyboard order matches visual order at every breakpoint; connector is decorative only.

### 11.4 — Skills

Categorised visualisation with genuine interaction — a spatial or force-directed arrangement is on-direction, but it must degrade to an ordered list. Avoid percentage rings and radar charts: numeric skill claims are meaningless and animated counters are a REDUCED-mode and screen-reader liability.
**Accept:** any meter carries `role="meter"` with `aria-valuenow/min/max` or is `aria-hidden` with the level in adjacent text; no information conveyed by colour alone (WCAG 1.4.1); a complete list-form fallback exists.

### Files

`src/components/sections/{hero,story,experience,skills}/**`

### Acceptance criteria

- [ ] Exactly one `<h1>`; heading levels descend without skipping.
- [ ] Every section is a labelled landmark.
- [ ] Zero content literals in components — all from `src/data`.
- [ ] Every section renders correctly under REDUCED, with JS disabled, and at 390px.
- [ ] Zero CLS contribution.
- [ ] Copy matches the P0 voice guide.

### Testing strategy

Per-section axe scan. Playwright screenshots at 5 breakpoints × 2 themes. `no-js` project asserting content presence. Chrome review per PEP.

### Exit

Full PEP (§5.1).

---

## P12 — Immersive Project Showcase ◄ **flagship phase**

**Effort:** 6–8 days · **Blocked by:** P10, P8, P6, P2 · **Blocks:** P18

### Objective

Replace the conventional project grid with nine interactive product presentations. **The portfolio itself becomes the technical demonstration** — the showcase is not a list of what was built, it is proof of what can be built.

### 12.1 — Chapter framework (build this first)

A reusable scaffold that every chapter instantiates, so nine chapters are nine configurations rather than nine bespoke implementations:

- **Pinned scroll stage** — `ScrollTrigger` pin with a scrubbed master timeline
- **Camera rig** — declarative keyframe path evaluated against timeline progress; damped via `maath`
- **Scene slot** — renders into the single shared context (P10.1) through a `<View>`, never its own canvas
- **Narrative track** — the four beats from P2's showcase narrative: **problem → architecture → innovation → outcome**, each with entrance choreography
- **Shader slot** — the chapter's distinctive treatment, from a shared material pool where possible (**R5**)
- **Transition** — shader-based dissolve into the next chapter
- **Proximity loading** — chapter assets and materials instantiate on scroll approach, tear down on departure (**R8**, **R19**)
- **STATIC fallback** — an editorial layout with pre-rendered stills carrying the identical narrative
- **REDUCED fallback** — pinning flattened, static composition, content intact

### 12.2 — The nine chapters

Each built from its P1 KB entry and P2 scene concept. Depth is proportional to the P1 flagship ranking: flagship projects get full camera choreography and bespoke shader work; supporting projects get a lighter but consistent treatment within the same framework. **Every chapter is grounded in what the project actually is** — the WebGL expresses the real architecture or the real problem, not decoration attached to a title.

Techniques available per the direction: custom vertex/fragment shaders, GPU particle systems, instanced geometry, displacement and flow fields, scroll-driven camera choreography, motion-graphic typography, shader transitions, and interactive 3D representations of each project's actual architecture.

### 12.3 — Navigation and orientation

Chapter index with progress, keyboard chapter jumping, deep links per project slug, and a persistent indicator of position within the showcase. Users must never feel lost inside a nine-chapter pinned sequence.

### 12.4 — Accessibility (R11)

Every chapter's content is real focusable DOM. Focusing any element drives the timeline to that chapter. Chapter navigation is keyboard-operable. Canvas visuals are decorative and `aria-hidden`; all meaning lives in the DOM. The full showcase is traversable and comprehensible by keyboard and screen reader alone — verified, not assumed.

### 12.5 — Performance (R5, R8, R10, R19)

Chapter shaders code-split and fetched by proximity. Shared material pool. Aggressive teardown on chapter exit. Showcase chunk carries its own `size-limit` budget. Memory profiled across a full forward-and-back traversal.

### Files

`src/components/showcase/{chapter-framework,camera-rig,narrative-track,chapter-nav,transitions/**}` · `src/components/showcase/chapters/<slug>/**` × 9 · `src/components/webgl/materials/showcase/**` · `src/config/showcase.config.ts`

### Risks addressed

R3, R5, R8, R10, R11, R19.

### Acceptance criteria

- [ ] Still exactly **one** WebGL context after traversing all nine chapters forward and back.
- [ ] Every chapter tells its project's real story — traceable to its P1 KB entry.
- [ ] Every chapter is distinct yet recognisably part of one system.
- [ ] 60fps sustained through every chapter and every transition on desktop.
- [ ] Full forward-and-back traversal returns `renderer.info.memory` to baseline (**R8**).
- [ ] Keyboard-only users can reach, read, and navigate every chapter.
- [ ] STATIC mode presents all nine projects with complete narrative and zero Three.js bytes.
- [ ] REDUCED mode presents all nine with pinning flattened and content intact.
- [ ] Deep links resolve to the correct chapter position.
- [ ] Showcase chunk within its `size-limit` budget.
- [ ] No shader stall >100ms during any transition.
- [ ] Zero console errors across a full traversal.

### Testing strategy

Per-chapter Playwright spec: scroll through, assert content, assert console clean. Full-traversal memory spec. Context-count assertion after traversal. Keyboard-only traversal spec. STATIC and REDUCED projects asserting complete content. Frame-rate capture per chapter. **Extended Chrome review — GIF capture of every chapter transition, reviewed against P2's motion language.** This phase's PEP loop will iterate more than any other; budget for it.

### Exit

Full PEP (§5.1).

---

## P13 — Interstitial Experiences & Scroll Choreography Pass

**Effort:** 1.5–2 days · **Blocked by:** P11, P12 · **Blocks:** P18

### Objective

Make the whole page one continuous composed experience rather than well-built sections in sequence. This is the phase that separates a good portfolio from an award-winning one — and it can only happen once the sections exist.

### Deliverables

1. **Section takeovers** — cinematic full-viewport transitions at major boundaries.
2. **Global scroll choreography pass** — pacing, rhythm, and density reviewed end to end. Where every section demands attention, none gets it; this pass deliberately creates rest.
3. **Continuity** — the WebGL scene persists and transforms across boundaries instead of restarting per section.
4. **Velocity-reactive global effects** — scroll-speed-driven distortion, chromatic shift, and grain intensity, tuned to feel intentional rather than noisy.
5. **Intro/preloader sequence** — a designed entry that doubles as the shader warmup window (**R5**, **R19**). Skippable, keyboard-dismissable, shown once per session.
6. **Cursor choreography** — context-reactive states across every surface.
7. **Ambient audio** _(optional, direction-appropriate)_ — **off by default**, explicit user opt-in, persistent mute control, never autoplaying. If it cannot be done to this standard, it is not done.

### Files

`src/components/experience/{intro,takeover,continuity,ambient}/**` · refinements across `src/components/**`

### Acceptance criteria

- [ ] The page reads as one composed experience end to end.
- [ ] Pacing includes deliberate rest; not every section peaks.
- [ ] Intro sequence completes shader warmup before the hero is interactive.
- [ ] Intro is skippable and keyboard-dismissable; shown once per session.
- [ ] REDUCED skips the intro entirely and flattens all takeovers.
- [ ] Audio, if shipped, is opt-in with a persistent control and never autoplays.
- [ ] 60fps maintained through every takeover.

### Testing strategy

Full-page scroll recording reviewed against P2's motion language. Frame-rate capture across every transition. REDUCED-mode full traversal. Chrome review with a full-page scroll GIF.

### Exit

Full PEP (§5.1).

---

## P14 — Immersive Certificates Experience

**Effort:** 1.5–2 days · **Blocked by:** P10, P8, P6 · **Blocks:** P16

### Objective

Certificates as a permanent, premium, immersive section (§1.3) — not a list of logos.

### Deliverables

1. **Spatial presentation** — certificates arranged in 3D within the shared context (P10.1): a depth-arranged wall or rail with parallax, shader-driven surface treatment (holographic, refractive, or embossed per P2's direction), and scroll- or pointer-driven camera movement.
2. **Focus interaction** — selecting a certificate brings it forward with a camera move and reveals issuer, date, credential ID, and verification link.
3. **Horizontal rail alternative** — where P2's direction calls for it, a pinned horizontal rail with layered parallax, keyboard-navigable and `scrollIntoView`-aware (**R11**).
4. **STATIC fallback** — a strong editorial grid with the same information and the same credential links.
5. **Verification links** — every certificate links to its issuer's verification page where one exists.

### Files

`src/components/sections/certificates/**` · `src/components/webgl/scenes/certificates/**`

### Acceptance criteria

- [ ] Every certificate from the Founder KB is present.
- [ ] Every credential with a verification URL links to it, `rel="noopener noreferrer"`.
- [ ] Keyboard users can reach and open every certificate.
- [ ] Renders into the shared WebGL context — no new canvas (**R3**).
- [ ] STATIC and REDUCED both present all certificates completely.
- [ ] 60fps during rail movement and focus transitions.
- [ ] Text on 3D surfaces meets contrast requirements, or the readable copy lives in the DOM.

### Testing strategy

Keyboard traversal spec. Context-count assertion. axe scan. STATIC/REDUCED content-completeness specs. Chrome review.

### Exit

Full PEP (§5.1).

---

## P15 — Contact & API

**Effort:** 1–1.5 days · **Blocked by:** P7, P6 · **Blocks:** P17

### DECISION GATE — email delivery provider

**Do not hardcode an email SDK.** At the start of this phase, load the `vercel:marketplace` skill and run its discovery flow to select and provision a transactional email provider through the Vercel Marketplace, so credentials and environment variables are wired by the platform. Only then write the send code against what it provisions.

### Deliverables

1. **`ContactForm`** — progressive enhancement: functional as a plain POST via Server Action without JS, enhanced with client validation when available. Brutalist form treatment; heavy borders and hard focus states are on-direction and happen to be excellent for accessibility.
2. **Shared zod schema** — one schema for client and server; the server validation is authoritative and independent.
3. **`POST /api/contact`** on the **Node runtime** (not Edge): zod parse → 400 with field errors; honeypot; minimum time-to-submit; IP rate limit (5 per 10 min); Vercel BotID; provider send; structured errors that never leak provider detail or keys.
4. **State machine UI** — idle → validating → submitting → success → error, each designed. Errors via `role="alert"`, success via `aria-live="polite"`, fields wired with `aria-invalid` + `aria-describedby`.
5. **`src/lib/env.ts`** — zod-validated environment access so a missing key fails at build with a clear message.
6. **Social links block** and a `mailto:` fallback for people who would rather not use a form.
7. **Success state offers a real next step**, not just a checkmark.

### Files

`src/components/sections/contact/**` · `src/app/api/contact/route.ts` · `src/lib/{schemas,env,rate-limit,mailer}.ts` · `.env.example`

### Risks addressed

R17.

### Acceptance criteria

- [ ] Direct invalid POST to the API returns 400 and sends nothing.
- [ ] Rate limit returns 429 with `Retry-After`.
- [ ] No secret in the client bundle (grep the build output).
- [ ] Fully keyboard operable; errors announced; focus moves to the first invalid field.
- [ ] Real `<label>` on every input; `autocomplete` set (WCAG 1.3.5); no placeholder-as-label.
- [ ] Missing env vars fail the build with a readable error.
- [ ] Works with JS disabled.

### Testing strategy

Vitest over the route handler with the provider mocked — valid, invalid, honeypot, rate-limited, provider-failure. Playwright happy path, validation path, `no-js` path, axe scan in the error state. One real end-to-end send before P19.

### Exit

Full PEP (§5.1).

---

## P16 — SEO, Metadata, PWA & Structured Data

**Effort:** 1–1.5 days · **Blocked by:** P6, P11, P12, P14 · **Blocks:** P19

### Objective

Complete discoverability, generated from `site.config.ts` and the data layer rather than duplicated across files.

### Deliverables

1. **Metadata API** — `metadataBase`, title template, description, keywords, authors, `alternates.canonical`, full `openGraph` (type, locale, url, siteName, images with dimensions and alt), `twitter` (`summary_large_image`, creator), `robots` (`index, follow` + `googleBot` `max-image-preview:large`, `max-snippet:-1`).
2. **Dynamic OG images** — `app/opengraph-image.tsx` and `twitter-image.tsx` via `next/og` `ImageResponse` at 1200×630, generated from real content, on-brand. **Per-project OG images** for showcase deep links.
3. **Icons** — `app/icon.svg`, `app/apple-icon.png` (180×180), `favicon.ico`, `public/icons/icon-192.png`, `icon-512.png`, and a **maskable** 512 variant.
4. **`app/manifest.ts`** — name, short_name, description, start_url, `standalone`, theme/background colours per scheme, full icon set, categories.
5. **`app/sitemap.ts`** and **`app/robots.ts`** — generated; `/dev/*` excluded and disallowed.
6. **JSON-LD** (`src/lib/jsonld.ts`) — `Person` (with `sameAs` from socials, `knowsAbout` from skills, `alumniOf`, `jobTitle`), `WebSite`, `BreadcrumbList`, and **`CreativeWork` per project** built from the data layer. Server-rendered, properly serialised.
7. **`viewport` export** with `themeColor` per colour scheme and `colorScheme`.
8. **Security headers** in `vercel.ts` — CSP (nonce + `strict-dynamic` for scripts; `'unsafe-inline'` for styles is required by GSAP/Motion — document the exception), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
9. **`/dev/*` routes** `noindex` and excluded from the production build where practical.

### Files

`src/app/{layout,sitemap,robots,manifest,opengraph-image,twitter-image,icon,apple-icon}.*` · `src/lib/{seo,jsonld}.ts` · `vercel.ts` · `public/icons/**`

### Acceptance criteria

- [ ] Every required tag present in view-source (SSR, not client-injected).
- [ ] JSON-LD validates with zero errors in Google's Rich Results Test.
- [ ] OG and Twitter cards render correctly in validator previews, including per-project variants.
- [ ] Sitemap and robots resolve and are mutually consistent.
- [ ] Manifest passes installability; maskable icon renders correctly.
- [ ] CSP enforced with **zero** violations across every state — including WebGL mount, showcase traversal, form submit, and theme toggle.
- [ ] Lighthouse SEO **100**, Best Practices ≥95.

### Testing strategy

Playwright assertions on `<head>` and JSON-LD parseability. External validators pre-launch. `lhci` SEO and Best Practices gated in CI. CSP violation monitoring during a full showcase traversal.

### Exit

Full PEP (§5.1).

---

## P17 — Accessibility Conformance (WCAG 2.2 AA)

**Effort:** 2–2.5 days · **Blocked by:** P11–P15 · **Parallel with:** P18

### Objective

Move from "we used semantic tags" to a documented, evidenced AA conformance claim — despite aggressive scroll choreography and a WebGL-heavy interface. **This is harder here than on a conventional site, which is exactly why it gets a dedicated phase with real time attached.**

### Deliverables

1. **Full axe sweep** — zero violations across: default, intro sequence, mobile nav open, each showcase chapter, certificates focused state, form error, form success, REDUCED, STATIC, light theme, dark theme, forced-colors.
2. **Keyboard audit** — complete traversal including the entire nine-chapter showcase and the certificates experience. No traps, logical order, visible focus, **nothing obscured by sticky header or pinned overlay (SC 2.4.11)**.
3. **Screen reader audit** — NVDA/Windows and VoiceOver/macOS + iOS. Landmarks, heading outline, link purposes, form labels and errors, live regions, and confirmation that showcase narrative content is fully conveyed without the visuals.
4. **WCAG 2.2-specific checks** — 2.4.11 Focus Not Obscured · 2.4.13 Focus Appearance · **2.5.7 Dragging Movements (the OrbitControls keyboard path — R12)** · 2.5.8 Target Size ≥24px · 3.2.6 Consistent Help · 3.3.7 Redundant Entry.
5. **Motion conformance** — 2.2.2 Pause/Stop/Hide (the in-app motion toggle is the site-wide mechanism) · 2.3.1 Three Flashes (**audit the velocity-reactive and chromatic effects specifically — brutalist high-contrast motion is the realistic flash risk on this site**) · 2.3.3 Animation from Interactions.
6. **Zoom & reflow** — 200% zoom and 400% at 320px-equivalent with no horizontal scroll and no content loss (SC 1.4.10). Pinned sections need explicit verification here; this is where they most commonly fail.
7. **Contrast re-verification against the shipped UI** — especially text over WebGL, over grain/texture, and accent-on-dark. Measured from rendered screenshots, not from tokens.
8. **`docs/accessibility.md`** — a conformance statement listing each AA criterion, its status, and its evidence.

### Files

`tests/a11y/**` · `docs/accessibility.md` · targeted fixes across `src/`

### Acceptance criteria

- [ ] Zero axe violations across every enumerated state.
- [ ] The entire site — including the full showcase — is operable by keyboard alone, and separately comprehensible by screen reader alone.
- [ ] All WCAG 2.2 AA criteria documented as met with evidence.
- [ ] Flash analysis passes on every velocity-reactive and chromatic effect.
- [ ] Reflow passes at 400%.
- [ ] Lighthouse Accessibility **100** (≥95 is the floor; automated checks are shallow enough that 100 should be routine).

### Testing strategy

`@axe-core/playwright` across the full state matrix, blocking in CI. Manual screen-reader and keyboard passes recorded in `docs/accessibility.md`. Zoom/reflow verified manually. Frame-by-frame flash analysis of the velocity effects via captured video.

### Exit

Full PEP (§5.1).

---

## P18 — Performance Engineering & Degradation Path

**Effort:** 2.5–3 days · **Blocked by:** P12, P13 · **Parallel with:** P17 · **Blocks:** P19

### Objective

Hit §20's budgets on both paths, with headroom, **without reducing desktop fidelity** (§1.4). Optimisation here means loading smarter, compiling earlier, and disposing better — never rendering less on desktop.

### Deliverables

1. **Bundle analysis** — `@next/bundle-analyzer`. Confirm: WebGL runtime split from the core route, showcase chapters split from the WebGL runtime, and **zero Three.js bytes on the STATIC path**.
2. **`size-limit` budgets in CI** — three separate budgets: core route, WebGL runtime, showcase chunk. A PR that regresses any of them fails.
3. **STATIC path optimisation** — this is the path Lighthouse mobile measures (§7). Pre-rendered stills, no WebGL, minimal JS, aggressive caching. Treat it as a first-class experience, not a fallback: for many visitors it is the only experience they will see.
4. **Shader compilation pipeline** (R5, R19) — parallel compile, intro-window warmup, proximity instantiation, shared material pool. Measure and record the compile budget.
5. **Image pipeline** — all imagery through `next/image` with explicit `sizes`; AVIF + WebP; `blurDataURL`; `priority` on the LCP poster only; project captures pre-compressed with `sharp`; video captures to WebM + AVIF poster via `ffmpeg`.
6. **Font optimisation** — latin subset, preload the display face only, `size-adjust` fallback metrics holding CLS at ~0.
7. **Re-render elimination** — React DevTools Profiler pass. Context split so pointer and scroll updates never re-render the tree. `memo` where measurement justifies it. **Measure before and after; no speculative memoization.**
8. **RAF discipline** — a single shared loop (GSAP's ticker) drives Lenis, magnetic effects, cursor, and pointer parallax. No component owns a private `requestAnimationFrame`. Pointer handlers passive and RAF-throttled.
9. **Memory profiling** — a 10-minute session traversing the full showcase repeatedly, asserting no unbounded growth (**R8**).
10. **React Compiler evaluation** (R20) — enable, run the full suite, measure, keep only if it demonstrably wins and nothing regresses.
11. **Lighthouse CI** — `lighthouserc.json` asserting §20's budgets, mobile and desktop presets, 3-run median, blocking in CI.
12. **`docs/performance.md`** — final numbers versus the P3 baseline, and the reasoning behind every trade-off.

### Files

`next.config.ts` · `vercel.ts` · `.size-limit.json` · `lighthouserc.json` · `docs/performance.md` · targeted optimisations across `src/`

### Risks addressed

R5, R8, R10, R19, R20.

### Acceptance criteria

- [ ] Lighthouse **mobile** (STATIC path): Performance ≥95, Accessibility ≥95, Best Practices ≥95, SEO ≥95.
- [ ] Lighthouse **desktop** (FULL path): all four ≥95.
- [ ] Every §20 budget line met on both paths.
- [ ] `npm run size` passes all three budgets.
- [ ] 60fps sustained across the full showcase traversal on desktop with post-processing on.
- [ ] No memory growth across a 10-minute session.
- [ ] TBT ≤150ms mobile; no long task >200ms during desktop load after warmup.
- [ ] **Zero desktop visual fidelity was reduced to achieve any of the above.** Any optimisation that reduced desktop quality is reverted and solved differently.

### Testing strategy

`lhci autorun` against a production build on both presets, blocking. `size-limit` in CI. Performance-panel traces. Memory profiling across the extended session. Real-device verification: one desktop GPU class, one mid-tier Android, one iPhone.

### Exit

Full PEP (§5.1).

---

## P19 — Testing, QA Automation, Release & Production Launch

**Effort:** 2–2.5 days · **Blocked by:** P16, P17, P18

### Objective

Lock quality behind automation, then ship to production through the gates.

### 19.1 — Test suite

1. **Vitest** — `cn`, data selectors, zod schemas, contact route handler, capability detection, magnetic math, camera-rig interpolation, UI primitive behaviour.
2. **Playwright projects** — `chromium-desktop`, `chromium-mobile`, `webkit`, `firefox`, `reduced-motion`, `no-js`, `no-webgl`, `forced-static`.
3. **E2E specs** — full-page smoke (console clean), keyboard journey including the full showcase, mobile nav lifecycle, contact form paths, theme toggle, anchor navigation into pinned sections, WebGL graceful degradation, **single-context assertion**, **memory-leak traversal**, showcase deep links, certificate verification links.
4. **Visual regression** — kitchen sink plus every section at 5 breakpoints × 2 themes, captured with animations disabled to avoid flake.
5. **Accessibility specs** from P17, promoted to blocking.
6. **Console-cleanliness fixture** — a shared fixture failing any spec that produces a console error or React warning. This is how "zero console errors" becomes enforced rather than claimed.
7. **`docs/testing.md`** — what is covered, what deliberately is not, and why.

### 19.2 — Release engineering

8. `semantic-release` verified end to end: conventional commits → version → `CHANGELOG.md` → GitHub Release → tag.
9. `README.md` complete — architecture, the §2.7 binding rules, the one-canvas rule, experience modes, setup, scripts table, deployment, and pin rationale.
10. Repository polish — topics, description, homepage, social preview image, pinned repo on the owner's profile.

### 19.3 — Production launch

11. Final full-suite run against the production build.
12. **All quality gates green** — CI, Lighthouse both presets, axe, size-limit, secret scan.
13. **`vercel deploy --prod`** — the first production deployment, explicit, via CLI, only after 12 passes.
14. Domain configured, HTTPS and HSTS verified, `www` redirect in place.
15. `@vercel/analytics` and `@vercel/speed-insights` mounted and reporting.
16. Vercel automatic production promotion **may now be enabled** for `main`, since `main` only accepts PRs that passed every gate.
17. **Launch checklist** (`docs/launch-checklist.md`) — production Lighthouse on the real domain · OG previews on X / LinkedIn / Slack · one real contact-form send · 404 and error routes · robots and sitemap live · Search Console submission · real-device pass on iOS Safari and Android Chrome · CSP violations checked in production · analytics reporting · full showcase traversal on production hardware.

### Files

`vitest.config.ts` · `playwright.config.ts` · `tests/**` · `.releaserc.json` · `README.md` · `docs/{testing,launch-checklist}.md`

### Acceptance criteria

- [ ] `npm run test` and `npm run test:e2e` pass locally and in CI.
- [ ] Zero flaky specs across 3 consecutive full runs.
- [ ] Every Playwright project passes, including `no-js`, `no-webgl`, and `forced-static`.
- [ ] Console-cleanliness fixture active in every E2E spec.
- [ ] Visual baselines committed and reviewed.
- [ ] `semantic-release` produces a correct version, changelog, and GitHub Release.
- [ ] Production deploys successfully; domain serves over HTTPS with HSTS.
- [ ] Production Lighthouse meets all four targets on both presets.
- [ ] Every launch-checklist item ticked.
- [ ] Speed Insights reports real-user Core Web Vitals within 24h.

### Testing strategy

The suite validates itself; its acceptance is the 3-consecutive-clean-runs stability bar. Post-deploy smoke run against the production URL. Full Chrome review of production per the PEP. Manual launch checklist.

### Exit

Full PEP (§5.1), concluding with the production deployment.

---

## 20. Performance Budget

Two paths, two budgets. The desktop budget governs frame rate and GPU cost; the mobile budget governs bytes and blocking time. **Desktop visual fidelity is never traded for a budget line** (§1.4) — desktop budgets are hit by loading and compiling smarter.

### 20.1 — STATIC path (what Lighthouse mobile measures)

| Metric                        | Budget                                 | Gate                             |
| ----------------------------- | -------------------------------------- | -------------------------------- |
| Initial route JS (gzip)       | ≤ 170 KB                               | `size-limit`                     |
| **Three.js bytes loaded**     | **0**                                  | `size-limit` + network assertion |
| Total transferred, first load | ≤ 900 KB                               | Lighthouse                       |
| LCP (simulated slow 4G)       | ≤ 1.8 s                                | `lhci`                           |
| CLS                           | ≤ 0.02                                 | `lhci`                           |
| TBT                           | ≤ 150 ms                               | `lhci`                           |
| Lighthouse mobile             | Perf ≥95 · A11y ≥95 · BP ≥95 · SEO ≥95 | `lhci` (blocking)                |

### 20.2 — FULL path (desktop)

| Metric                            | Budget                                      | Gate                |
| --------------------------------- | ------------------------------------------- | ------------------- |
| Core route JS (gzip, excl. WebGL) | ≤ 190 KB                                    | `size-limit`        |
| WebGL runtime chunk (post-LCP)    | ≤ 260 KB                                    | `size-limit`        |
| Showcase chunk (proximity-loaded) | ≤ 320 KB                                    | `size-limit`        |
| LCP (poster)                      | ≤ 1.5 s                                     | `lhci`              |
| CLS                               | ≤ 0.02                                      | `lhci`              |
| TBT after warmup                  | ≤ 200 ms                                    | `lhci`              |
| Sustained frame rate, hero        | 60 fps @ 1440p, post-processing on          | Manual + `r3f-perf` |
| Sustained frame rate, showcase    | 60 fps through every chapter and transition | Manual + `r3f-perf` |
| Shader stall, post-warmup         | ≤ 100 ms                                    | Instrumented        |
| WebGL contexts                    | **exactly 1**                               | E2E assertion       |
| Memory after full traversal       | Returns to baseline                         | E2E assertion       |
| Lighthouse desktop                | All four ≥95                                | `lhci` (blocking)   |

### 20.3 — Both paths

Fonts ≤2 families / 3 weights, latin subset · Largest single image ≤150 KB AVIF · INP (field) ≤150 ms via Speed Insights

---

## 21. Target Folder Structure

```
Personel-web-site/
├─ .github/
│  ├─ workflows/{ci,release,codeql,lighthouse-scheduled,stale}.yml
│  ├─ ISSUE_TEMPLATE/{bug_report,feature_request,phase_task,config}.yml
│  ├─ PULL_REQUEST_TEMPLATE.md          ← embeds the §5.1 PEP checklist
│  └─ dependabot.yml                     ← security + Actions only
├─ .husky/{commit-msg,pre-commit}
├─ docs/
│  ├─ kb/founder/{founder-knowledge-base,cv,founder-story,
│  │              engineering-profile,voice-guide,evidence-index}.md
│  ├─ kb/projects/{<slug>.md × 9, project-knowledge-base.md, assets/**}
│  ├─ direction/{content-spec,art-direction,motion-language,
│  │              webgl-direction,showcase-narrative,sitemap,asset-manifest}.md
│  ├─ adr/{0001-stack-and-pins,0002-one-webgl-context,0003-experience-modes}.md
│  ├─ phase-evidence/P03..P19/            ← screenshots, GIFs, Lighthouse JSON
│  ├─ {design-system,motion-guidelines,accessibility,performance,testing}.md
│  └─ {perf-baseline,launch-checklist}.md
├─ public/
│  ├─ images/{projects/**,hero-poster.avif,certificates/**,og/**}
│  ├─ icons/{icon-192,icon-512,icon-maskable}.png
│  └─ resume.pdf
├─ scripts/{verify-toolchain,validate-content}.mjs
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx · page.tsx · globals.css
│  │  ├─ error.tsx · global-error.tsx · not-found.tsx · loading.tsx
│  │  ├─ sitemap.ts · robots.ts · manifest.ts
│  │  ├─ opengraph-image.tsx · twitter-image.tsx · icon.svg · apple-icon.png
│  │  ├─ api/contact/route.ts
│  │  └─ dev/kitchen-sink/page.tsx        (noindex, dev only)
│  ├─ components/
│  │  ├─ ui/            Button, AnimatedButton, MagneticButton, CustomCursor, Card,
│  │  │                 GlassCard, GradientBorder, Badge, SectionTitle, Tooltip,
│  │  │                 Marquee, ScrambleText, SkipLink, VisuallyHidden, Icon
│  │  ├─ motion/        Reveal, TextReveal, ImageReveal, Stagger, Parallax,
│  │  │                 ScrollProgress, PinnedSection, HorizontalScroll,
│  │  │                 ScrollVelocity, SectionTakeover, PageTransition
│  │  ├─ layout/        Header, DesktopNav, MobileNav, Footer, Container, Section,
│  │  │                 Grid, Bleed, ThemeToggle, MotionToggle
│  │  ├─ webgl/         provider, canvas-root (THE single context), hero-scene,
│  │  │                 poster, lights, particles, warmup,
│  │  │                 materials/**, effects/**, scenes/{certificates,showcase}/**
│  │  ├─ showcase/      chapter-framework, camera-rig, narrative-track, chapter-nav,
│  │  │                 transitions/**, chapters/<slug>/** × 9
│  │  ├─ experience/    intro, takeover, continuity, ambient
│  │  └─ sections/      hero/ story/ experience/ skills/ certificates/ contact/
│  ├─ providers/        theme, experience-mode, motion-preference, lenis, webgl, index
│  ├─ hooks/            use-lenis, use-media-query, use-reduced-motion,
│  │                    use-webgl-capability, use-mouse-parallax, use-magnetic,
│  │                    use-cursor, use-scroll-progress, use-scroll-velocity,
│  │                    use-active-section, use-scroll-direction, use-focus-trap,
│  │                    use-scroll-lock, use-idle-mount, use-page-visibility, use-mounted
│  ├─ lib/              cn, gsap, seo, jsonld, schemas, env, rate-limit, mailer, fonts
│  ├─ data/             projects, experience, skills, tech-stack, socials,
│  │                    certificates, founder, index
│  ├─ types/            index, content
│  ├─ config/           site.config, navigation, motion.config, webgl.config,
│  │                    showcase.config
│  └─ styles/           theme.css, typography.css, grid.css, texture.css
├─ tests/{unit,e2e,a11y,visual}/
├─ CLAUDE.md · README.md · ROADMAP.md · LICENSE
├─ SECURITY.md · CONTRIBUTING.md · CODE_OF_CONDUCT.md
├─ eslint.config.mjs · prettier.config.mjs · commitlint.config.mjs
├─ next.config.ts · postcss.config.mjs · vercel.ts · renovate.json
├─ tsconfig.json · vitest.config.ts · playwright.config.ts
├─ lighthouserc.json · .size-limit.json · .releaserc.json
└─ package.json · package-lock.json
```

---

## 22. Global Definition of Done

A phase is complete only when **all** of the following hold. No exceptions, no deferral to a later phase.

1. `npm run verify` passes — typecheck, lint, unit tests, size budgets.
2. `npm run build` succeeds with zero TypeScript errors and zero ESLint errors or warnings.
3. Zero console errors, React warnings, or hydration warnings — in dev **and** in a production build **and** on the deployed preview.
4. Zero axe violations in every state the phase introduces.
5. Renders correctly at 390 / 768 / 1280 / 1728 / 2560 px, in both themes.
6. Fully functional in **all three experience modes** — FULL, REDUCED, STATIC.
7. Fully keyboard operable.
8. Performance budgets (§20) still met on both paths.
9. Every phase-specific acceptance criterion individually ticked.
10. Phase documentation deliverables written.
11. **The Phase Exit Protocol (§5) has run to a clean result, with evidence committed to `docs/phase-evidence/PNN/`.**
12. PR merged to protected `main` with every required check green.

---

## 23. Effort Summary

| Phase                             | Days                       | Track          | Critical path                  |
| --------------------------------- | -------------------------- | -------------- | ------------------------------ |
| P0 Founder Intelligence           | 1.5–2                      | Discovery      | ✅                             |
| P1 Project Intelligence           | 3–4                        | Discovery ∥ P0 | ✅                             |
| P2 Narrative & Creative Direction | 1.5–2                      | Discovery      | ✅                             |
| P3 Foundation & Delivery Infra    | 1.5–2                      | Foundation     | ✅                             |
| P4 Brutalist Design System        | 2–2.5                      | Foundation     | ✅                             |
| P5 App Shell & Providers          | 1                          | Foundation     | ✅                             |
| P6 Data Layer                     | 1                          | B              |                                |
| P7 UI Primitives                  | 2–2.5                      | A              |                                |
| P8 Motion & Scroll Infra          | 2.5–3                      | A              | ✅                             |
| P9 Navigation & Footer            | 1–1.5                      | A              |                                |
| P10 WebGL Foundation & Hero       | 3–4                        | C              | ✅                             |
| P11 Founder Sections              | 2.5–3                      | A              |                                |
| **P12 Immersive Showcase**        | **6–8**                    | A              | ✅                             |
| P13 Interstitials & Choreography  | 1.5–2                      | A              |                                |
| P14 Immersive Certificates        | 1.5–2                      | A              |                                |
| P15 Contact & API                 | 1–1.5                      | A              |                                |
| P16 SEO / PWA / Structured Data   | 1–1.5                      | D              |                                |
| P17 Accessibility                 | 2–2.5                      | —              |                                |
| P18 Performance Engineering       | 2.5–3                      | —              | ✅                             |
| P19 Testing, Release & Launch     | 2–2.5                      | —              | ✅                             |
| **Total**                         | **~41–52 sequential days** |                | **~30–38 with tracks staffed** |

The increase over Revision 1 (~18–24 days) is accounted for by: two research phases and a synthesis phase (~6–8 days), the Immersive Project Showcase replacing a card grid (+5 days), the immersive certificates experience, the interstitial choreography pass, delivery infrastructure built up front rather than at the end, and the Phase Exit Protocol's review-and-fix loop on every phase. This is what the locked decisions in §1 cost — and it is the correct estimate to plan against.

---

## 24. Open Items

Everything else is decided. These remain:

1. **Production domain** — blocks P16/P19 only. A placeholder unblocks all earlier work.
2. **GitHub account confirmation** — `gh auth status` will resolve it at P3.
3. **Contact email destination** — blocks P15 only.
4. **Owner review of the Founder KB** before it is merged to a public repository — a P0 exit criterion.
5. **Owner confidentiality flags** on the nine projects — a P1 exit criterion.
6. **Email provider** — resolved at P15 via Vercel Marketplace discovery, not before.

No further decisions are required to begin P0 and P1.
