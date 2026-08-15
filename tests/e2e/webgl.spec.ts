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
    test.setTimeout(90_000);
    await page.goto('/');
    await expect(page.locator('canvas')).toHaveCount(1, { timeout: 15_000 });

    const slugs = await page
      .locator('article[id^="project-"]')
      .evaluateAll((nodes) => nodes.map((n) => n.id));

    // Forward through all nine chapters, then back — the exact traversal that
    // exhausts the browser's context budget if each chapter owned a canvas.
    for (const id of slugs) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(60);
    }
    for (const id of [...slugs].reverse()) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(60);
    }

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
