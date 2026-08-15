'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

/**
 * Theme toggle.
 *
 * Both icons and both labels are always in the DOM; CSS picks which is visible
 * from the `data-theme` attribute that next-themes' blocking script writes on
 * <html> before first paint.
 *
 * The obvious implementation — a `mounted` flag set in an effect — needs a
 * render pass before it can show the right icon, which means a visible flip on
 * load and a cascading render on every mount. Doing it in CSS has neither
 * problem, and it also keeps the button correct with JavaScript still loading.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="border-line text-fg-muted hover:border-signal hover:text-fg flex h-11 w-11 items-center justify-center border transition-colors"
    >
      <Sun className="theme-icon-dark h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
      <Moon className="theme-icon-light h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
      <span className="theme-icon-dark sr-only">Switch to light theme</span>
      <span className="theme-icon-light sr-only">Switch to dark theme</span>
    </button>
  );
}
