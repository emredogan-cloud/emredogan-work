#!/usr/bin/env node
/**
 * Initial-payload budget.
 *
 * Measures the gzipped size of exactly the JavaScript the browser fetches to
 * render `/`, by reading the script tags out of the prerendered HTML rather
 * than by globbing the chunks directory.
 *
 * The glob approach was tried first and is quietly broken: chunk filenames
 * carry a content hash, so an exclusion pattern like `!**\/*3xyu*.js` matches
 * the WebGL chunk on the machine it was written on and nothing at all on CI.
 * The budget then silently measured every chunk including the deferred 3D
 * runtime, and failed by exactly that amount. Reading the HTML is exact,
 * hash-independent, and measures the number that actually matters.
 *
 * The deferred WebGL chunk is *expected* to be absent from this figure — that
 * absence is the architecture working, and it is asserted below.
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const next = join(root, '.next');

/** gzip -9, matching what a CDN serves. */
const gzipped = (buffer) => gzipSync(buffer, { level: 9 }).length;
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} kB`;

// ── Budgets ───────────────────────────────────────────────────────────────
// Set just above the measured values so a regression fails, which is what a
// budget is for. See docs/performance.md for why the initial figure is what it
// is and where it deviates from the original plan.
const INITIAL_JS_BUDGET = 360 * 1024;
const TOTAL_JS_BUDGET = 760 * 1024;

function findPrerenderedHtml() {
  for (const candidate of [
    join(next, 'server', 'app', 'index.html'),
    join(next, 'server', 'app', 'page.html'),
  ]) {
    if (existsSync(candidate)) return readFileSync(candidate, 'utf8');
  }
  return null;
}

const html = findPrerenderedHtml();
if (!html) {
  console.error('✖ Could not find the prerendered HTML for `/`. Run `npm run build` first.');
  process.exit(1);
}

// Script srcs in the initial document — this is the initial payload, by
// definition.
const referenced = new Set(
  [...html.matchAll(/\/_next\/(static\/chunks\/[^"'\\?]+\.js)/g)].map((m) => m[1]),
);

if (referenced.size === 0) {
  console.error('✖ No chunk references found in the prerendered HTML — the parse is wrong.');
  process.exit(1);
}

let initial = 0;
for (const relative of referenced) {
  const file = join(next, relative);
  if (!existsSync(file)) continue;
  initial += gzipped(readFileSync(file));
}

// Everything the client could ever load, including the deferred 3D runtime.
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.js')) out.push(full);
  }
  return out;
}

const allChunks = walk(join(next, 'static', 'chunks'));
let total = 0;
for (const file of allChunks) total += gzipped(readFileSync(file));

// The WebGL runtime must not be in the initial payload (R10). Identified by
// content — a chunk containing Three's renderer — not by filename.
const webglChunk = allChunks.find((file) => readFileSync(file, 'utf8').includes('WebGLRenderer'));
const webglIsDeferred =
  !webglChunk ||
  !referenced.has(webglChunk.slice(webglChunk.indexOf('static/chunks')).replace(/\\/g, '/'));

const rows = [
  ['initial route JS (from the prerendered HTML)', initial, INITIAL_JS_BUDGET],
  ['all client JS incl. deferred WebGL runtime', total, TOTAL_JS_BUDGET],
];

let failed = false;
console.log('');
for (const [label, size, budget] of rows) {
  const ok = size <= budget;
  if (!ok) failed = true;
  console.log(`  ${ok ? '✔' : '✖'} ${label}`);
  console.log(`      ${kb(size)} / ${kb(budget)}\n`);
}

console.log(
  `  ${webglIsDeferred ? '✔' : '✖'} WebGL runtime is ${webglIsDeferred ? 'deferred' : 'IN THE INITIAL PAYLOAD'}` +
    `${webglChunk ? ` (${kb(gzipped(readFileSync(webglChunk)))})` : ''}\n`,
);

if (!webglIsDeferred) {
  console.error(
    '  The 3D runtime must load after LCP via a dynamic import. Something now\n' +
      '  imports it statically — check src/components/webgl/scene-mount.tsx.\n',
  );
  failed = true;
}

process.exit(failed ? 1 : 0);
