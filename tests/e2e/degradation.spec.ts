import { test, expect } from './fixtures';

/**
 * The site has to carry its whole argument without the heavy path — for
 * crawlers, for reduced-motion visitors, and for anyone whose JavaScript
 * fails. ROADMAP §7 and §22.6.
 */
test.describe('graceful degradation', () => {
  // Only meaningful in the project that actually disables JavaScript.
  test.beforeEach(({ page }, testInfo) => {
    void page;
    test.skip(testInfo.project.name !== 'no-js', 'no-js project only');
  });

  test('the complete narrative is present without JavaScript', async ({ page }) => {
    await page.goto('/');

    // Every project, with its real content — not a "enable JS" placeholder.
    await expect(page.locator('article[id^="project-"]')).toHaveCount(9);
    // Scoped to the chapter itself — each project name also appears in the
    // timeline and the credentials list, so an unscoped text match is
    // ambiguous by design rather than by accident.
    await expect(page.locator('#project-pawdoc').getByText('PawDoc').first()).toBeVisible();
    await expect(
      page.locator('#project-cloud-waste-hunter').getByText('Cloud Waste Hunter').first(),
    ).toBeVisible();

    // The four beats are server-rendered, so the argument survives.
    await expect(page.getByText(/Emergency override runs before the AI/i).first()).toBeVisible();

    // Credentials are honest with no client code running.
    await expect(page.getByText(/Planned, not yet held/i)).toBeVisible();
  });

  test('no Three.js is loaded when JavaScript is disabled', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto('/');
    await page.waitForTimeout(1500);
    expect(requests.filter((u) => /three|canvas-root/i.test(u))).toEqual([]);
  });
});
