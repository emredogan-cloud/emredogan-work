# Design system

The token contract lives in `src/app/globals.css`, in the `@theme` block.
**Tailwind v4 is CSS-first — there is no `tailwind.config.ts`, and adding one
does nothing** (it is silently ignored, which reads as "my tokens are broken for
no reason").

## The direction, stated so it can be checked against

The subject builds deterministic systems that constrain probabilistic ones —
"Models hallucinate. Types and tests don't." So the visual language is
**instrumentation**: schematic, measured, exposed. Hairlines, tick marks,
indices, coordinates and monospace metadata sit under a compressed grotesque
display face. The grid is visible because a blueprint shows its own
construction.

The hero object is that thesis rendered literally: a turbulent noise-displaced
mass (probabilistic, never still) held inside a rigid geodesic cage
(deterministic, exactly repeatable). The cage does not deform. The mass never
escapes it.

### What this deliberately is not

Black background, huge white Helvetica, one lime accent. That combination is
itself a template now. Three departures:

- **The accent is industrial signal orange** (`#ff3b00`), not acid lime. The
  subject's domain is infrastructure and alerting, and lime-on-black is the
  single most recognisable brutalist-template signature.
- **The poles are warm.** `#0a0a0b` and `#f4f1ea` rather than `#000`/`#fff`.
  Pure black on pure white vibrates at these type sizes and reads as cheap; warm
  near-black on warm concrete reads as printed matter.
- **The monospace layer carries structural weight.** Every label, index and
  piece of metadata is `label-mono`. It is the counterweight that stops the
  display type reading as a poster instead of a system.

## Type

Two families, both self-hosted by `next/font/google` at build time — the browser
never contacts Google, so there is no third-party origin in the CSP.

| Role            | Face           | Notes                                                                                              |
| --------------- | -------------- | -------------------------------------------------------------------------------------------------- |
| Display & body  | Archivo        | Variable 400–900. `latin-ext` is required: without it "Doğan" renders with a fallback glyph for ğ. |
| Instrumentation | JetBrains Mono | Labels, indices, metadata                                                                          |

The display scale runs to `clamp(3.5rem, 20vw, 22rem)` with tracking down to
`-0.07em`. Negative tracking at display sizes is the compression that makes the
type read as one mass rather than a row of letters.

## Themes

Designed, not inverted. The dark theme is ink-on-void — a terminal. The light
theme is ink-on-concrete — a printed spec sheet. They share the accent and the
structure but not the mood, which is why the muted values in the light block are
warm greys rather than the dark theme's values flipped.

Both are contrast-audited by `tests/unit/contrast.test.ts`, which computes the
ratios from this file.

## Motion tokens

`--ease-*` and `--dur-*` are read by GSAP and by CSS transitions alike, so the
two cannot drift apart on feel. Durations are the scale; `--ease-brutal` is the
default and `--ease-cinematic` is reserved for section-scale transitions.

## Rules

- Radius is `0`. Brutalism uses border weight where other systems reach for
  shadow and radius.
- No component hardcodes a colour, duration or easing curve.
- The focus ring is 3px and unmissable — on a high-contrast surface a 1px
  outline disappears, and the direction wants hard, visible state.
- Grain and scanlines carry `data-grain` / `data-texture` so `forced-colors`
  can strip them; they become noise over a UA palette.
