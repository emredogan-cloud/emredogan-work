#!/usr/bin/env node
/**
 * Toolchain assertion — ROADMAP §P3.7, risks R1 / R2 / R18.
 *
 * These four checks exist because each corresponds to a failure that is
 * invisible locally and only surfaces on a clean CI checkout, days later:
 *
 *   R1  typescript >= 6.1 → typescript-eslint peer break → typed linting
 *       silently stops working, violating "zero ESLint errors".
 *   R2  react outside >=19 <19.3 → @react-three/fiber peer break. A caret
 *       range resolves to 19.3 the day it publishes: green today, broken
 *       on a fresh `npm ci` next week.
 *   R18 both `motion` and `framer-motion` installed → the same library
 *       twice under two names, shipped to users.
 *   Node major must be 24 to match .nvmrc, CI, and the Vercel runtime.
 *
 * Exits non-zero with an actionable message. Wired into `npm run verify`
 * and the CI gate, so drift fails the build rather than the site.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

/** Resolve a dependency's *installed* version, not its declared range. */
function installedVersion(pkg) {
  try {
    return JSON.parse(readFileSync(join(root, 'node_modules', pkg, 'package.json'), 'utf8'))
      .version;
  } catch {
    return null;
  }
}

const parse = (v) => (v ?? '').split('.').map((n) => Number.parseInt(n, 10));

// ── R1 · TypeScript must stay below the typescript-eslint ceiling ──────────
const ts = installedVersion('typescript');
if (!ts) {
  failures.push('typescript is not installed.');
} else {
  const [major, minor] = parse(ts);
  if (major > 6 || (major === 6 && minor >= 1)) {
    failures.push(
      `R1 · typescript ${ts} is >= 6.1. typescript-eslint@8 peers ">=4.8.4 <6.1.0", ` +
        `so typed linting will fail. Pin "typescript": "5.9.3" exactly.`,
    );
  }
}

// ── R2 · React must stay inside the React Three Fiber peer window ──────────
for (const pkg of ['react', 'react-dom']) {
  const v = installedVersion(pkg);
  if (!v) {
    failures.push(`${pkg} is not installed.`);
    continue;
  }
  const [major, minor] = parse(v);
  const inRange = major === 19 && minor < 3;
  if (!inRange) {
    failures.push(
      `R2 · ${pkg} ${v} is outside ">=19 <19.3". @react-three/fiber@9 peers that range; ` +
        `the WebGL layer will break. Pin "${pkg}": "19.2.8" exactly.`,
    );
  }
}

// ── R18 · One animation library, one name ─────────────────────────────────
// `motion` depends on `framer-motion` internally (it is a thin re-export
// wrapper), so the package's mere presence in node_modules is expected and
// deduped to a single copy. What R18 actually forbids is *declaring both as
// direct dependencies*, which is what produces two resolved copies. The
// matching import-site ban lives in eslint.config.mjs (no-restricted-imports).
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const declared = { ...manifest.dependencies, ...manifest.devDependencies };
if (declared['motion'] && declared['framer-motion']) {
  failures.push(
    'R18 · both `motion` and `framer-motion` are declared as direct dependencies. ' +
      'They are the same library under two names — keep `motion`, remove `framer-motion`.',
  );
}

// ── Node major must match .nvmrc / CI / Vercel ────────────────────────────
const nodeMajor = Number.parseInt(process.versions.node.split('.')[0], 10);
if (nodeMajor !== 24) {
  failures.push(`Node ${process.versions.node} — this project targets Node 24 (see .nvmrc).`);
}

// ── three / @types/three minors must track each other ─────────────────────
const three = installedVersion('three');
const typesThree = installedVersion('@types/three');
if (three && typesThree) {
  const [, threeMinor] = parse(three);
  const [, typesMinor] = parse(typesThree);
  if (threeMinor !== typesMinor) {
    failures.push(
      `three ${three} and @types/three ${typesThree} disagree on the minor version. ` +
        `@types/three must track three's minor exactly or the types describe a different API.`,
    );
  }
}

if (failures.length > 0) {
  console.error('\n✖ Toolchain assertion failed:\n');
  for (const f of failures) console.error(`  • ${f}\n`);
  process.exit(1);
}

console.log(
  `✔ Toolchain OK — node ${process.versions.node} · typescript ${ts} · react ${installedVersion('react')} · three ${three}`,
);
