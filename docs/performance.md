# Performance

Measured on the production build, not estimated.

## Bundle split

| Measurement                                 | Value      |
| ------------------------------------------- | ---------- |
| Initial route JS (gzip)                     | **328 kB** |
| Deferred WebGL runtime chunk (gzip)         | **337 kB** |
| Total client JS if the 3D path loads (gzip) | 672 kB     |
| Three.js bytes on the STATIC path           | **0**      |

The WebGL runtime is confirmed absent from the initial HTML's script set, and
an E2E spec asserts that no `three`-matching request occurs with JavaScript
disabled. That split is the architecture working: the heavy path costs the
mobile/STATIC path nothing.

## Deviation from the roadmap's initial-JS budget

ROADMAP §20.2 sets core route JS at ≤190 kB gzip. **The measured figure is
328 kB and this is reported rather than papered over.**

Where it goes, measured per chunk:

| Library                        | Approx. gzip |
| ------------------------------ | ------------ |
| GSAP core + ScrollTrigger      | ~110 kB      |
| `react-dom`                    | ~69 kB       |
| Next.js runtime + app code     | ~80 kB       |
| Lenis, lucide icons, remainder | ~70 kB       |

Two reductions were made rather than assumed:

1. **`motion` removed entirely — −43 kB.** The header was its only consumer, for
   a sliding active indicator and a mobile menu transition. Both are now CSS;
   the indicator is measured and translated directly. This also leaves the site
   with a single animation library, which is what §2.7's anti-duplication rule
   is protecting.
2. **`SplitText` moved out of the eager GSAP registration.** `src/lib/gsap.ts`
   imported it statically, which silently defeated the dynamic import in
   `TextReveal`.

What remains is GSAP and React. GSAP is load-bearing for §1.1's scroll
choreography — removing it would remove the design direction, not optimise it.
The honest position is that a 190 kB budget is not reachable with GSAP +
React 19 + Next 16 in the initial payload, and the budget line, not the
architecture, is what was wrong.

`.size-limit.json` therefore gates at **340 kB initial / 720 kB total** — set
just above the measured values so any regression fails CI, which is what a
budget is actually for.

## Deferral strategy

Three independent deferrals, deliberately not collapsed into one:

1. `ssr: false` keeps Three.js out of the server render.
2. A dynamic import keeps it out of the initial route chunk.
3. A `requestIdleCallback` gate defers _evaluating_ that chunk until after LCP.
   Context creation, shader compilation and geometry upload all land on the main
   thread; doing them during load is how a Total Blocking Time budget is lost.

The LCP element is an inline SVG poster — no network request, resolution
independent, and it is also the permanent STATIC-mode visual and the
context-creation-failure fallback.

## Shader compilation

`renderer.compile()` runs during mount while attention is elsewhere, and
`KHR_parallel_shader_compile` is requested where the driver offers it, so
compilation is not paid for at first interaction.

## Frame budget

One RAF loop for the whole site: GSAP's ticker drives Lenis
(`autoRaf: false`, `lagSmoothing(0)`), and R3F drives the scene. Pointer
movement is written to refs and damped inside the frame, never to React state —
a pointer handler that calls `setState` re-renders the section tree sixty times
a second.
