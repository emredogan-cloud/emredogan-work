#!/usr/bin/env node
/**
 * Generates the PWA / favicon set from one SVG source.
 *
 * Committed as a script rather than as hand-exported binaries so the icons can
 * be regenerated when the mark changes, and so the mark itself stays the single
 * source of truth. Run with `node scripts/generate-icons.mjs`.
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const iconsDir = join(root, 'public', 'icons');
mkdirSync(iconsDir, { recursive: true });

const INK = '#0a0a0b';
const PAPER = '#f4f1ea';
const SIGNAL = '#ff3b00';

/** The mark: an "E" drawn as three bars, with the signal square closing it. */
function markSvg({ size, padding }) {
  const inner = size - padding * 2;
  const s = (n) => padding + (n / 64) * inner;
  const w = (n) => (n / 64) * inner;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${INK}"/>
  <path d="M${s(14)} ${s(14)}h${w(36)}v${w(9)}H${s(23)}v${w(9)}h${w(22)}v${w(9)}H${s(23)}v${w(9)}h${w(27)}v${w(9)}H${s(14)}z" fill="${PAPER}"/>
  <rect x="${s(50)}" y="${s(41)}" width="${w(9)}" height="${w(9)}" fill="${SIGNAL}"/>
</svg>`;
}

async function render(size, file, padding = 0) {
  const svg = Buffer.from(markSvg({ size, padding }));
  await sharp(svg).png({ compressionLevel: 9 }).toFile(join(iconsDir, file));
  return file;
}

const written = [];
written.push(await render(192, 'icon-192.png'));
written.push(await render(512, 'icon-512.png'));
// Maskable icons are cropped to a safe zone by the launcher, so the mark needs
// generous padding or Android will clip the bars off.
written.push(await render(512, 'icon-maskable.png', 96));

// apple-touch-icon lives at the app root, not under /icons.
await sharp(Buffer.from(markSvg({ size: 180, padding: 0 })))
  .png({ compressionLevel: 9 })
  .toFile(join(root, 'src', 'app', 'apple-icon.png'));
written.push('src/app/apple-icon.png');

// favicon.ico — 32px is what browsers actually render in a tab.
await sharp(Buffer.from(markSvg({ size: 32, padding: 0 })))
  .png({ compressionLevel: 9 })
  .toFile(join(root, 'src', 'app', 'favicon.ico'));
written.push('src/app/favicon.ico');

console.log(`✔ Generated ${written.length} icons:\n  ${written.join('\n  ')}`);
