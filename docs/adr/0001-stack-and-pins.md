# ADR 0001 — Stack and exact version pins

**Status:** Accepted · **Date:** 2026-08-15

## Context

The dependency graph contains three pairs that break each other at versions
that `npm install <pkg>@latest` would happily select. Each failure is invisible
locally and only appears on a clean CI checkout days later.

## Decision

Pin exactly, and assert the pins in `scripts/verify-toolchain.mjs`:

| Package                  | Pin                   | Constraint                                                                                                        |
| ------------------------ | --------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `react`, `react-dom`     | `19.2.8`              | `@react-three/fiber@9.7.0` peers `react: ">=19 <19.3"`. Verified against the live registry.                       |
| `typescript`             | `5.9.3`               | `typescript-eslint@8.65.0` peers `typescript: ">=4.8.4 <6.1.0"`. `latest` is `7.0.2`.                             |
| `eslint`                 | `9.39.5`              | `eslint-plugin-react@7.37.5` peers `eslint: "^3 … ^9.7"`, and it is a hard dependency of `eslint-config-next@16`. |
| `three` / `@types/three` | `0.185.1` / `0.185.3` | The types must track the runtime's minor exactly.                                                                 |

## Deviations from the roadmap's baseline

Two, both deliberate and both verified against the registry:

**`next` 16.2.12 → 16.3.1.** `npm audit` reported a high-severity advisory
affecting `next` at `<= 16.3.0-preview.10`, plus transitive PostCSS path
traversal and arbitrary `.map` file disclosure (GHSA-6g55-p6wh-862q,
GHSA-r28c-9q8g-f849, CVSS 7.5). 16.3.1 is a semver-minor fix whose React peer
range still admits the exact 19.2.8 pin, so the R2 constraint is untouched.
A security fix in the production framework outranks a compatibility pin.
Production dependencies now audit clean.

**`eslint` 10.8.0 → 9.39.5.** The roadmap's pin exists on the registry, but the
_combination_ does not work: `eslint-plugin-react` has no ESLint 10 release and
is not optional, because `eslint-config-next` depends on it. ESLint 10 fails at
rule-load time with `contextOrFilename.getFilename is not a function`. This is
the same class of problem as R1 — a latest-version pin that breaks the lint
toolchain — so it is handled the same way and asserted by the toolchain script.

## Consequences

Renovate must hold all of the above for manual review. `npm ci` in CI, never
`npm install`, so the committed lockfile is authoritative.
