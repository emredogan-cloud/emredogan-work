import { Archivo, JetBrains_Mono } from 'next/font/google';

/**
 * Two families, matching the design direction's two voices (ROADMAP §P4.3).
 *
 * `next/font/google` downloads and self-hosts these at build time — the
 * browser never contacts Google, so the "zero external font requests"
 * acceptance criterion holds and there is no third-party origin in the CSP.
 *
 * R13 — display type at up to 20vw means a single font-swap reflow is
 * enormous. `adjustFontFallback` generates a metric-matched local fallback so
 * the pre-swap and post-swap line boxes are the same height, which is what
 * keeps CLS at ~0. All SplitText work is additionally gated behind
 * `document.fonts.ready` in the motion layer.
 */

/** Display and body. Variable weight — the brutalist scale needs 900 for the
 *  headline masses and 400 for running text, without shipping two files. */
export const archivo = Archivo({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-archivo',
  weight: ['400', '500', '600', '700', '800', '900'],
  adjustFontFallback: true,
  // latin-ext carries the Turkish characters (ğ, ı, ş, İ) the subject's own
  // name requires. Dropping it would render "Emre Doğan" with a fallback
  // glyph for ğ, which is exactly the detail that reads as careless.
});

/** The instrumentation voice: labels, indices, coordinates, metadata. */
export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-jetbrains',
  weight: ['400', '500', '700'],
  adjustFontFallback: true,
});

export const fontVariables = `${archivo.variable} ${jetbrainsMono.variable}`;
