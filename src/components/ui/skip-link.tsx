/**
 * The first focusable element on every page (WCAG 2.4.1).
 *
 * Visually hidden until focused, then rendered at full brutalist weight —
 * a skip link that appears as a faint grey pill is a compliance gesture; this
 * one is impossible to miss, which is the point.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="focus-visible:border-signal focus-visible:bg-bg focus-visible:text-fg sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-6 focus-visible:left-6 focus-visible:z-[100] focus-visible:border-[3px] focus-visible:px-6 focus-visible:py-4 focus-visible:font-mono focus-visible:text-sm focus-visible:tracking-[0.14em] focus-visible:uppercase"
    >
      Skip to content
    </a>
  );
}
