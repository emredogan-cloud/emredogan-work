import { test as base, expect, type ConsoleMessage } from '@playwright/test';

/**
 * Console-cleanliness fixture — ROADMAP §P19.1.6.
 *
 * This is how "zero console errors" becomes enforced rather than claimed:
 * every spec that uses this fixture fails if the page logged an error or a
 * React warning, whether or not the spec thought to check.
 */
const IGNORED = [
  // three@0.185 deprecation notices emitted from inside React Three Fiber.
  // Not actionable from application code — R3F constructs the Clock itself.
  /THREE\.Clock: This module has been deprecated/,
  // Dev-only informational logs.
  /Download the React DevTools/,
  /\[Fast Refresh\]/,
  /\[HMR\]/,
  /Vercel (Web Analytics|Speed Insights)/,
  // Superseded by the response listener below, which names the failing URL.
  /Failed to load resource: the server responded with a status of/,
];

export const test = base.extend<{ consoleErrors: string[] }>({
  // Apply the reduced-motion preference for the project named after it.
  // Playwright 1.62 does not expose `reducedMotion` as a test-level `use`
  // option, so it is emulated per page instead — which is also closer to what
  // the browser actually does.
  page: async ({ page }, use, testInfo) => {
    if (testInfo.project.name === 'reduced-motion') {
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    await use(page);
  },

  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];

    const record = (message: ConsoleMessage) => {
      const type = message.type();
      if (type !== 'error' && type !== 'warning') return;
      const text = message.text();
      if (IGNORED.some((pattern) => pattern.test(text))) return;
      errors.push(`[${type}] ${text}`);
    };

    page.on('console', record);
    page.on('pageerror', (error) => errors.push(`[pageerror] ${error.message}`));

    // Chromium's console message for a failed subresource does not include the
    // URL, which makes "Failed to load resource: 404" useless to act on. Record
    // the response separately so the failure names the file.
    page.on('response', (response) => {
      const status = response.status();
      if (status >= 400) {
        errors.push(`[http ${status}] ${response.url()}`);
      }
    });

    await use(errors);

    expect(errors, `Console was not clean:\n${errors.join('\n')}`).toEqual([]);
  },
});

export { expect };
