# Testing

What is covered, what deliberately is not, and why.

## Layers

| Layer     | Tool                            | What it proves                                                    |
| --------- | ------------------------------- | ----------------------------------------------------------------- |
| Unit      | Vitest                          | Pure logic: selectors, schemas, rate limiting, the contrast audit |
| Content   | `scripts/validate-content.mjs`  | Nothing on the site claims more than the evidence supports        |
| Toolchain | `scripts/verify-toolchain.mjs`  | The pins that only break on a clean CI checkout                   |
| Bundle    | `scripts/check-bundle-size.mjs` | The initial payload, and that WebGL stays out of it               |
| E2E       | Playwright × 4 projects         | The architecture holds in a real browser                          |

`npm run verify` runs the first three. CI runs all five.

## The tests that exist because something actually broke

These are worth knowing about, because each encodes a bug that was shipped and
caught rather than a hypothetical:

- **`h1` contains `DOĞAN`.** The headline reveal masks lines with
  `overflow: hidden`, which clipped the breve off the ğ — silently rendering the
  owner's own name wrong. The split now reverts on completion, and the spec
  asserts the character survives.
- **Exactly one canvas after traversing all eight chapters, forward and back.**
  Per-chapter canvases exceed the browser's WebGL context cap, and the failure
  is earlier sections turning black on scroll-back — intermittent and nearly
  impossible to catch in review.
- **Contrast computed from `globals.css`.** `--color-fg-faint` measured 3.55:1
  and carries every 11px label on the site. Nobody would have noticed by looking.
- **The console-cleanliness fixture records failing response URLs.** Chromium's
  console message for a failed subresource omits the URL, so "Failed to load
  resource: 404" was unactionable. It now names the file.

## Playwright projects

| Project            | Why it exists separately                                                                |
| ------------------ | --------------------------------------------------------------------------------------- |
| `chromium-desktop` | The FULL path — the only one where the canvas mounts                                    |
| `chromium-mobile`  | Pixel 7 viewport; catches layout failures the desktop run cannot                        |
| `reduced-motion`   | A visitor who opted out of motion must still get the whole site                         |
| `no-js`            | Proves the narrative survives with no client bundle — which is also what a crawler sees |

The `no-js` project is the important one. It asserts all eight projects render
with their full four-beat narrative, that the credentials section still
distinguishes held from planned, and that **zero** Three.js requests occur.

## What is deliberately not tested

- **Visual regression snapshots.** The site is animated and WebGL-heavy; pixel
  diffing it would produce flake that trains people to ignore failures. The
  breakpoint × theme sweep (`scripts/capture-evidence.mjs`) reports overflow,
  canvas count and console errors instead — assertions that do not flake.
- **The contact provider's own delivery.** The route handler's branches are
  covered; whether Resend delivers is Resend's test suite, not this one.
- **Screen-reader output.** Automated tools cannot verify it. The structure it
  depends on — landmarks, heading order, focusable chapter content, an
  accessible name on the 3D control — is asserted; the experience itself needs
  a manual pass.

## Running

```bash
npm run verify        # toolchain, types, lint, content, unit
npm run test:e2e      # all four Playwright projects
npm run size          # bundle budgets
BASE=https://www.emredogan.work node scripts/capture-evidence.mjs
```
