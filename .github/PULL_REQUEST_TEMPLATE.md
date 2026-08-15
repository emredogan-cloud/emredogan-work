## What changed

<!-- One or two sentences. What does this PR do, and why now? -->

## Phase exit checklist

Every box must be genuinely ticked — not aspirationally.

- [ ] `npm run verify` passes with zero errors and zero warnings
- [ ] `npm run build` succeeds
- [ ] `npm run test:e2e` passes (desktop · mobile · reduced-motion · no-js)
- [ ] `npm run size` within budget
- [ ] Browser-reviewed: layout, typography, spacing, contrast at 390 / 768 / 1280 / 1728 px
- [ ] Console clean — zero errors, zero React warnings, zero hydration warnings
- [ ] Keyboard-operable; visible focus on everything interactive
- [ ] Works in all three experience modes (FULL / REDUCED / STATIC)
- [ ] No new WebGL context — still exactly one `<Canvas>`

## Content accuracy

Tick only if this PR touches `src/data/**`:

- [ ] Every claim traces to code, a commit, a manifest or a live URL
- [ ] Nothing is marked `live` without a link that resolves
- [ ] No certification is claimed that is not actually held
- [ ] `statusNote` says plainly when something is not publicly reachable
