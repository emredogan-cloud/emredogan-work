# Motion guidelines

## Ownership

| Concern                                                   | Owner                                                |
| --------------------------------------------------------- | ---------------------------------------------------- |
| Scroll timelines, reveals, scrubbing, camera choreography | GSAP + ScrollTrigger                                 |
| Scroll position and easing                                | Lenis — one global instance, driven by `gsap.ticker` |
| Per-frame 3D objects and uniforms                         | R3F `useFrame`                                       |
| Component state, hover, menu transitions                  | CSS                                                  |

There is no Motion / framer-motion dependency; a lint rule blocks re-adding it.
GSAP may tween a plain uniform object that `useFrame` reads. GSAP must never
drive the render loop.

## Rules

1. **No bare `gsap.to` in a component.** Every animation lives inside a
   `gsap.context()` that is reverted on unmount. Without that, unmounting leaves
   ScrollTriggers alive and the count grows for the life of the session.
2. **Never hide content in JSX and animate it visible.** Let GSAP set the
   from-state. If the animation does not run, the content must still be
   readable. This is also what makes lazy-loading GSAP safe.
3. **`ScrollTrigger.refresh()` after anything that moves layout** — fonts
   resolving, the canvas mounting, a resize. Trigger positions are measured from
   layout, and display type at 20vw shifts enormously when the webfont swaps in.
4. **One scroll authority.** Lenis drives ScrollTrigger explicitly via
   `lenis.on('scroll', ScrollTrigger.update)`. Two independent listeners produce
   pins that start late and scrubs that jitter.
5. **`lagSmoothing(0)`.** Otherwise GSAP "catches up" after a long frame and
   teleports a scrubbed timeline away from the reader's actual scroll position.
6. **Pointer state goes to refs, never to React state.** A pointer handler that
   calls `setState` re-renders the section tree sixty times a second.

## Reduced motion

REDUCED is a full stop, not a slowdown: Lenis is never created, no transforms
run, the 3D renders a single frame with no RAF loop, and every reveal renders
its children immediately. The header's hide-on-scroll is disabled too — a header
that moves on its own is exactly the motion the visitor opted out of.

The in-app toggle is the site-wide mechanism for WCAG 2.2.2 and persists across
visits, so a visitor does not have to change OS settings to get a still page.
