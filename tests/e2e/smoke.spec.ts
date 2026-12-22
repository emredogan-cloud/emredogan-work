import { test, expect } from './fixtures';

test.describe('page structure', () => {
  test('renders the full narrative with a clean console', async ({ page, consoleErrors }) => {
    void consoleErrors;
    await page.goto('/');

    await expect(page).toHaveTitle(/Emre Doğan/);

    // Exactly one <h1>, and it carries the Turkish ğ. The headline reveal
    // masks lines with overflow:hidden, which once clipped the breve off the
    // owner's own name — so this asserts the character survives.
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toContainText('DOĞAN');

    // Every section is a labelled landmark.
    for (const id of [
      'index',
      'work',
      'approach',
      'trajectory',
      'stack',
      'credentials',
      'contact',
    ]) {
      await expect(page.locator(`section#${id}`)).toHaveAttribute('aria-labelledby', /.+/);
    }

    // All eight chapters are real DOM, not canvas-only (§P12.4).
    await expect(page.locator('article[id^="project-"]')).toHaveCount(8);
  });

  test('heading levels descend without skipping', async ({ page }) => {
    await page.goto('/');
    const levels = await page
      .locator('h1, h2, h3, h4')
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      const jump = (levels[i] ?? 0) - (levels[i - 1] ?? 0);
      expect(
        jump,
        `heading level jumped from h${levels[i - 1]} to h${levels[i]}`,
      ).toBeLessThanOrEqual(1);
    }
  });

  test('the skip link is the first Tab stop and moves focus to main', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'the focus handler needs JavaScript');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toHaveText(/skip to content/i);
    await focused.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });
});
