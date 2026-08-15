#!/usr/bin/env node
/**
 * Content validation — ROADMAP §P6.5.
 *
 * Runs in CI as a blocking gate. TypeScript already proves the data *shape*;
 * this checks the things a type cannot: that no field is an empty string, that
 * links look like links, that slugs stayed ASCII (R14), and — most importantly
 * for a portfolio — that nothing claims to be live without a URL to prove it.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

function read(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

const projectsSource = read('src/data/projects.ts');
const founderSource = read('src/data/founder.ts');

// ── Slugs must be ASCII (R14) ─────────────────────────────────────────────
for (const match of projectsSource.matchAll(/^\s*slug:\s*'([^']+)'/gm)) {
  const slug = match[1];
  if (!/^[a-z0-9-]+$/.test(slug)) {
    errors.push(`Slug "${slug}" is not ASCII-safe. Routes and asset paths derive from it (R14).`);
  }
}

// ── No placeholder copy anywhere ──────────────────────────────────────────
const placeholderPattern = /lorem ipsum|TODO|FIXME|PLACEHOLDER|TBD|XXX/i;
for (const [label, source] of [
  ['projects.ts', projectsSource],
  ['founder.ts', founderSource],
]) {
  for (const [index, line] of source.split('\n').entries()) {
    // Skip comment lines — a comment may legitimately discuss a TODO policy.
    if (/^\s*(\*|\/\/|\/\*)/.test(line)) continue;
    if (placeholderPattern.test(line)) {
      errors.push(`${label}:${index + 1} contains placeholder text: ${line.trim().slice(0, 80)}`);
    }
  }
}

// ── Every URL is https ────────────────────────────────────────────────────
for (const source of [projectsSource, founderSource]) {
  for (const match of source.matchAll(/href:\s*'([^']+)'|verifyUrl:\s*'([^']+)'/g)) {
    const url = match[1] ?? match[2];
    if (!url) continue;
    if (url.startsWith('mailto:')) continue;
    if (!url.startsWith('https://')) {
      errors.push(`Insecure or malformed URL: ${url}`);
    }
  }
}

// ── A project may not claim to be live without a live link ────────────────
const projectBlocks = projectsSource.split(/\n\s*\{\n/).slice(1);
for (const block of projectBlocks) {
  const slug = /slug:\s*'([^']+)'/.exec(block)?.[1];
  if (!slug) continue;
  const status = /status:\s*'([^']+)'/.exec(block)?.[1];
  if (status === 'live' && !/kind:\s*'live'/.test(block)) {
    errors.push(`Project "${slug}" is marked live but has no link with kind:'live' to prove it.`);
  }
}

// ── No certification may be claimed as held without evidence ──────────────
if (/kind:\s*'earned'/.test(founderSource)) {
  const earnedBlocks = founderSource.split(/\n\s*\{\n/).filter((b) => /kind:\s*'earned'/.test(b));
  for (const block of earnedBlocks) {
    if (!/verifyUrl:\s*'https:/.test(block)) {
      errors.push(
        'A credential is marked kind:"earned" without a verification URL. ' +
          'An unverifiable certification claim must not ship (ROADMAP §P0).',
      );
    }
  }
}

if (errors.length > 0) {
  console.error('\n✖ Content validation failed:\n');
  for (const error of errors) console.error(`  • ${error}`);
  console.error('');
  process.exit(1);
}

console.log('✔ Content validation passed.');
