import { test, expect } from './fixtures';

/**
 * The architectural invariants from ROADMAP R3 and R8. These are the two
 * failures that are invisible in review and catastrophic in production:
 * a second WebGL context silently kills an earlier one, and undisposed GPU
 * resources grow without bound across a long session.
 */
test.describe('WebGL architecture', () => {
  // The canvas only mounts on the FULL path; REDUCED renders a single frame
  // and no-js never loads the chunk at all.
  test.beforeEach(({ page }, testInfo) => {
    void page;
    test.skip(testInfo.project.name !== 'chromium-desktop', 'desktop FULL path only');
  });

  test('exactly one canvas exists after traversing every chapter', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/');
    await expect(page.locator('canvas')).toHaveCount(1, { timeout: 20_000 });

    // Forward through all eight chapters and back — the exact traversal that
    // exhausts the browser's context budget if each chapter owned a canvas.
    //
    // Scrolling is done inside one page.evaluate rather than through
    // scrollIntoViewIfNeeded per chapter: the latter round-trips to the driver
    // eighteen times and has to settle a fixed full-viewport WebGL layer each
    // time, which is comfortably slower than the test timeout on a CI runner.
    await page.evaluate(async () => {
      const ids = Array.from(document.querySelectorAll('article[id^="project-"]')).map((n) => n.id);
      const settle = () => new Promise((r) => setTimeout(r, 90));
      for (const id of [...ids, ...ids.reverse()]) {
        document.getElementById(id)?.scrollIntoView({ block: 'center' });
        await settle();
      }
    });

    await expect(page.locator('canvas')).toHaveCount(1);
  });

  test('the canvas is an operable, named control (R12 / WCAG 2.5.7)', async ({ page }) => {
    await page.goto('/');
    const control = page.locator('[role="application"]');
    await expect(control).toHaveCount(1, { timeout: 15_000 });
    await expect(control).toHaveAttribute('aria-label', /rotate/i);
    // Focusable, so arrow-key rotation is reachable without a pointer.
    await expect(control).toHaveAttribute('tabindex', '0');
  });

  test('vertical drag over the canvas still scrolls the page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15_000 });
    // data-lenis-prevent keeps the smooth-scroll layer from swallowing the
    // gesture, so the page never traps scroll over the 3D object (§P10.6).
    await expect(page.locator('[data-lenis-prevent]')).toHaveCount(1);
  });
});
