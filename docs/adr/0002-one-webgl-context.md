# ADR 0002 — One WebGL context for the entire site

**Status:** Accepted · **Date:** 2026-08-15

## Context

The site presents a hero scene, nine project chapters with distinct 3D scenes,
and a credentials surface. The obvious implementation gives each its own
`<Canvas>`.

Browsers cap simultaneously live WebGL contexts — commonly 8–16 — and when the
cap is exceeded they silently destroy the oldest. Eleven-plus canvases exceed it
on most machines. The failure mode is the worst kind: earlier sections render
black on scroll-back, intermittently, depending on how far the visitor scrolled
and which GPU they have. It cannot be reliably reproduced in review.

## Decision

One `<Canvas>`, mounted once at the layout level as a fixed full-viewport layer
behind the content.

Sections do not own 3D. They call `useSceneRegistration`, which observes a band
across the middle of the viewport and tells a scene director which scene should
be live. The director's state drives what the single canvas renders, and scenes
cross-fade by scaling one scene tree out and the next in — so only one scene's
geometry is resident at a time.

Two enforcement mechanisms, because a convention this important should not rely
on memory:

1. An ESLint `no-restricted-syntax` rule fails any `<Canvas>` outside
   `canvas-root.tsx`.
2. An E2E spec traverses all nine chapters forward and back and asserts the
   canvas count is still exactly one.

## Alternatives considered

**drei `<View>`** scopes viewport regions of one canvas to DOM elements and is
the roadmap's other sanctioned option. Rejected because the scenes here are
sequential rather than simultaneous — only one chapter is ever the subject — so
view scoping adds scissor-rect bookkeeping for no benefit.

## Consequences

- Camera, lighting rig and effect chain persist across chapter boundaries,
  which is what makes the page feel continuous rather than sectioned.
- A scene cannot appear in two places on screen at once. Nothing in the design
  needs that.
- The canvas is behind everything, so any section that must be readable paints
  an opaque background. Chapters use a transparent "stage" band for the scene
  and an opaque block for dense copy.
