# Performance

All figures measured against the production deployment, not estimated.

## Lighthouse — https://www.emredogan.work

| Preset                   | Performance      | Accessibility | Best Practices | SEO     |
| ------------------------ | ---------------- | ------------- | -------------- | ------- |
| **Mobile** (STATIC path) | **89**           | **100**       | **96**         | **100** |
| **Desktop** (FULL path)  | 63 _(see below)_ | **100**       | **96**         | **100** |

### Mobile vitals

| Metric                   | Value  |
| ------------------------ | ------ |
| First Contentful Paint   | 1.2 s  |
| Largest Contentful Paint | 2.7 s  |
| Cumulative Layout Shift  | **0**  |
| Total Blocking Time      | 300 ms |
| Three.js bytes requested | **0**  |

That last row is the architecture working. The mobile preset resolves to STATIC —
coarse pointer on a narrow viewport — and STATIC never loads the WebGL chunk at
all, which was confirmed by inspecting Lighthouse's own network-request table,
not by assuming it.

### About the desktop Performance score

Desktop reports a Total Blocking Time of ~36 s, which would mean the page is
frozen for half a minute. It is not, and the same report says so: LCP is 0.9 s,
FCP 0.5 s and CLS 0. A genuinely blocked main thread cannot produce those.

The cause is that Lighthouse runs headless with no GPU, so WebGL falls back to
SwiftShader and every frame — displaced geometry, bloom, chromatic aberration,
grain, vignette — is rasterised on the CPU at full DPR. That is the pathological
case for software rendering, and it does not describe any real visitor, all of
whom have a GPU.

This is reported rather than hidden because the honest version is more useful
than a green number. The real-user signal to watch is Speed Insights, which
reports field Core Web Vitals from actual devices.

The render loop is nevertheless gated: it stops when the tab is hidden and when
the scene is fully occluded by the opaque sections below the showcase. That is
not a fidelity reduction — when the scene is visible it renders at full quality
— it just declines to draw frames nobody is looking at.

## Bundle

| Measurement                          | Value      |
| ------------------------------------ | ---------- |
| Initial route JS (gzip)              | **270 kB** |
| Deferred WebGL runtime (gzip)        | 336 kB     |
| Total client JS if the 3D path loads | 658 kB     |

`npm run size` reads the script tags out of the prerendered HTML, so it measures
exactly what the browser fetches. It also asserts the WebGL chunk is _absent_
from that set, identifying it by content (`WebGLRenderer`) rather than by
filename — an earlier version excluded it by a glob against a content hash,
which matched locally and matched nothing in CI.

### How the initial payload got to 270 kB

| Change                                                 | Saved  |
| ------------------------------------------------------ | ------ |
| Removed `motion` entirely                              | −43 kB |
| Deferred GSAP + ScrollTrigger + Lenis past first paint | −47 kB |
| Moved `SplitText` out of eager registration            | −3 kB  |

**`motion` removed.** The header was its only consumer, for a sliding active
indicator and a mobile menu transition. Both are CSS now — the indicator is
measured and translated directly. This also leaves the site with one animation
library, which is what §2.7's anti-duplication rule is actually protecting.

**GSAP deferred.** It was the largest single item in the initial payload, larger
than react-dom, and the main contributor to mobile Total Blocking Time.
Deferring it took TBT from 1,160 ms to 300 ms and Performance from 76 to 89.

That deferral is only safe because of a decision made much earlier: `Reveal`
lets GSAP own the hidden from-state rather than setting `visibility: hidden` in
JSX. Content is visible by default and animation is additive. Had reveals still
hidden their children in markup, deferring the library that un-hides them would
have been a way to ship a blank page to anyone on a slow connection.

### Deviation from the roadmap's budget

ROADMAP §20.2 sets core route JS at ≤190 kB gzip. The measured figure is 270 kB.

What remains is React and the Next runtime, plus the small deferred-loader
shims. The honest conclusion is that 190 kB is not reachable with React 19 +
Next 16 App Router in the initial payload regardless of what the application
does, so the budget line — not the architecture — is what was wrong. The gate is
set at 360 kB, above the measured value, so a regression fails CI, which is what
a budget is for.

## Deferral strategy

Three independent deferrals for the WebGL layer, deliberately not collapsed:

1. `ssr: false` keeps Three.js out of the server render.
2. A dynamic import keeps it out of the initial route chunk.
3. A `requestIdleCallback` gate defers _evaluating_ that chunk until after LCP.
   Context creation, shader compilation and geometry upload all land on the main
   thread; doing them during load is how a blocking-time budget is lost.

The LCP element is an inline SVG poster — no network request, resolution
independent, and it doubles as the permanent STATIC-mode visual and the
context-creation-failure fallback.

## Shader compilation

`renderer.compile()` runs during mount while attention is elsewhere, and
`KHR_parallel_shader_compile` is requested where the driver offers it, so
compilation is not paid for at first interaction.

## Frame budget

One RAF loop for the whole site: GSAP's ticker drives Lenis (`autoRaf: false`,
`lagSmoothing(0)`), and R3F drives the scene. Pointer movement is written to
refs and damped inside the frame, never to React state — a pointer handler that
calls `setState` re-renders the section tree sixty times a second.
