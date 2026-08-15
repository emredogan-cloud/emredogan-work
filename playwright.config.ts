import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env['PLAYWRIGHT_PORT'] ?? 3210);
const baseURL = process.env['PLAYWRIGHT_BASE_URL'] ?? `http://localhost:${PORT}`;

/**
 * Playwright projects mirror the three experience modes plus the degradation
 * paths (ROADMAP §P19.2). Each one exists because it can fail independently:
 * a change that is fine in FULL can still strand a keyboard user in REDUCED or
 * blank the page when WebGL is unavailable.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  // Two workers in CI; locally Playwright's own default (half the cores) is
  // better than anything hardcoded here. Same exactOptionalPropertyTypes
  // reason as webServer below — the key is omitted rather than set undefined.
  ...(process.env['CI'] ? { workers: 2 } : {}),
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : [['list']],
  timeout: 45_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'chromium-mobile',
      use: { ...devices['Pixel 7'] },
    },
    {
      // A visitor who asked for less motion must still get the whole site.
      // The preference itself is applied by the shared fixture via
      // page.emulateMedia(), keyed off this project name.
      name: 'reduced-motion',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Proves the narrative survives without any client JavaScript, which is
      // also what a crawler and a failed-hydration visitor see.
      name: 'no-js',
      use: { ...devices['Desktop Chrome'], javaScriptEnabled: false },
    },
  ],

  // When PLAYWRIGHT_BASE_URL is set the suite runs against an already-deployed
  // preview, so no local server is started. The key is spread in conditionally
  // rather than set to undefined — `exactOptionalPropertyTypes` treats an
  // explicit undefined as a different thing from an absent key.
  ...(process.env['PLAYWRIGHT_BASE_URL']
    ? {}
    : {
        webServer: {
          command: `npx next start --port ${PORT}`,
          url: baseURL,
          reuseExistingServer: !process.env['CI'],
          timeout: 120_000,
        },
      }),
});
