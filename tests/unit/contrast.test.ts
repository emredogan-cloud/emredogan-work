import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Contrast audit over the token map — ROADMAP §P4.6.
 *
 * This exists because the failure it catches is invisible in review. Every
 * monospace label on the site uses `--color-fg-faint` at 11px, and 11px is
 * normal-size text under WCAG, so it needs 4.5:1 — not the 3:1 that a quick
 * glance at a dark UI suggests is fine. The original value measured 3.55:1 in
 * the dark theme and 3.54:1 in the light one, and nobody would have noticed by
 * looking.
 *
 * The ratios are computed from `globals.css` itself, so a token cannot be
 * edited to a failing value without this failing first.
 */

// A plain path from the project root: under the jsdom environment
// `import.meta.url` is not a file: URL, so new URL(...) throws.
const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

/** Read a custom property's literal hex value out of a given block. */
function token(name: string, scope: 'root' | 'light'): string {
  const block =
    scope === 'root'
      ? css.slice(css.indexOf('@theme'), css.indexOf("[data-theme='light']"))
      : css.slice(css.indexOf("[data-theme='light']"));
  const match = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{3,8})`).exec(block);
  if (!match?.[1])
    throw new Error(`Token ${name} not found as a literal hex in the ${scope} block`);
  return match[1];
}

function channelLuminance(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function contrast(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [lighter, darker] = a > b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}

const DARK_BG = () => token('--color-ink', 'root');
const LIGHT_BG = () => token('--color-paper', 'root');

describe('dark theme contrast', () => {
  const bg = DARK_BG();

  it.each([
    ['--color-paper', 4.5, 'body text'],
    ['--color-fg-muted', 4.5, 'secondary copy'],
    // Every `label-mono` on the site. 11px is normal-size text, so 4.5:1.
    ['--color-fg-faint', 4.5, 'monospace labels at 11px'],
  ])('%s meets %s:1 (%s)', (name, minimum) => {
    const ratio = contrast(token(name, 'root'), bg);
    expect(ratio, `${name} measured ${ratio.toFixed(2)}:1 on ${bg}`).toBeGreaterThanOrEqual(
      minimum,
    );
  });

  it('the signal accent is legible as large text and as a UI boundary', () => {
    // The accent is only ever used on display type, borders and 2px rules —
    // never for body copy — so 3:1 is the correct bar (WCAG 1.4.3 large text,
    // 1.4.11 non-text contrast).
    const ratio = contrast(token('--color-signal', 'root'), bg);
    expect(ratio, `signal measured ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
  });
});

describe('light theme contrast', () => {
  const bg = LIGHT_BG();

  it.each([
    ['--color-ink', 4.5, 'body text'],
    ['--color-fg-muted', 4.5, 'secondary copy'],
    ['--color-fg-faint', 4.5, 'monospace labels at 11px'],
  ])('%s meets %s:1 (%s)', (name, minimum) => {
    const scope = name === '--color-ink' ? 'root' : 'light';
    const ratio = contrast(token(name, scope), bg);
    expect(ratio, `${name} measured ${ratio.toFixed(2)}:1 on ${bg}`).toBeGreaterThanOrEqual(
      minimum,
    );
  });

  it('the signal accent clears the non-text bar on paper', () => {
    const ratio = contrast(token('--color-signal', 'root'), bg);
    expect(ratio, `signal measured ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
  });
});

describe('the audit itself', () => {
  it('computes known reference ratios correctly', () => {
    // Black on white is exactly 21:1; a mid grey on white is a known value.
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrast('#767676', '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});
