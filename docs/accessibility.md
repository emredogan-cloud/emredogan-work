# Accessibility

**Lighthouse Accessibility: 100** on both the mobile and desktop presets against
production. That is a floor, not a conformance claim — automated tooling checks
roughly a third of WCAG. What follows is what was done deliberately.

## The hard part: a WebGL object as a real control

Free rotation of the hero object is a core feature, which makes the canvas an
interactive control rather than decoration. Building it as one:

- The wrapper is focusable (`tabindex="0"`), has `role="application"` and an
  accessible name that states how to operate it.
- **Arrow keys rotate; Home resets.** Implemented through OrbitControls'
  spherical getters/setters so damping carries the motion — arrow rotation feels
  the same as dragging rather than stepping.
- This satisfies **SC 2.5.7 Dragging Movements** by _adding_ a pointer-free
  path, never by limiting rotation.
- Vertical touch drag over the canvas passes through to page scroll
  (`data-lenis-prevent`), so the page never traps scroll.

An earlier version marked the whole WebGL stage `aria-hidden="true"`, which put
a focusable control inside a hidden subtree — a keyboard user landed on a tab
stop that announced nothing. The canvas layer is now a sibling of the decorative
poster layer rather than a child of it.

## Content is never trapped behind an animation

`Reveal` and `TextReveal` let GSAP own the hidden from-state; they never set
`visibility: hidden` in JSX. If an animation fails to run for any reason — a
throttled tab, a chunk that fails to load, a ScrollTrigger that never refreshes
— the content is still there. The default is visible; animation is additive.

## Experience modes

| Mode    | Accessibility behaviour                                                          |
| ------- | -------------------------------------------------------------------------------- |
| FULL    | Everything, plus the keyboard rotation path                                      |
| REDUCED | No transforms, no RAF loop, Lenis never created, all content immediately visible |
| STATIC  | Identical narrative in an editorial layout, no WebGL                             |

REDUCED is reachable without changing OS settings: the motion toggle in the
header is the site-wide mechanism for **SC 2.2.2**, and it persists.

## Contrast

`tests/unit/contrast.test.ts` computes ratios directly from the token
definitions in `globals.css`, so a token cannot be edited to a failing value
without the suite failing.

Every text token clears **4.5:1** in both themes. The accent is only ever used
on display type, borders and rules, so it is held to **3:1** (SC 1.4.3 large
text, 1.4.11 non-text).

Text over the WebGL layer is handled by composition rather than by a colour
value: the scene is offset out from under the reading column at wide viewports
and dimmed behind a wash at narrow ones, where it has nowhere to go.

## Structure

- Exactly one `<h1>`; heading levels descend without skipping (asserted in E2E).
- Every section is a labelled landmark.
- The skip link is the first tab stop and moves focus to `#main`.
- All showcase meaning lives in focusable DOM; the canvas is decorative.
- The timeline is a semantic `<ol>` with `<time datetime>`.
- Every form field has a real `<label>` — no placeholder-as-label (SC 1.3.5) —
  with `aria-invalid` and `aria-describedby` wired to error text, and focus
  moving to the first invalid field.
- `scroll-margin-top` on every anchor target so nothing lands under the fixed
  header (SC 2.4.11).
- Targets are ≥24×24 px, ≥44×44 for primary actions (SC 2.5.8).

## Deliberately avoided

No percentage skill rings, radar charts or animated counters. A numeric skill
claim is unverifiable, and animated counters are a reduced-motion and
screen-reader liability. Each entry carries a short note on _how_ the technology
is used instead.

## Not yet verified

A manual screen-reader pass (NVDA, VoiceOver) and a 400 % reflow check have not
been performed. The structure they depend on is in place and asserted, but the
experience itself has not been confirmed by hand, and this document does not
claim otherwise.
