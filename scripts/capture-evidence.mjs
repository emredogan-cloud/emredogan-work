#!/usr/bin/env node
/**
 * Capture the breakpoint × theme matrix, and assert the things a screenshot
 * cannot show you on its own.
 *
 * Screenshots alone are a weak check — you look at four of them, they seem
 * fine, and the 390px light-theme one that actually broke never gets opened.
 * So this also returns, per combination: horizontal overflow (the classic
 * failure of a layout with 20vw type and full-bleed elements), the live canvas
 * count (R3), the chapter count, and the console error count.
 *
 *   BASE=https://www.emredogan.work node scripts/capture-evidence.mjs
 *   BASE=http://localhost:3000       node scripts/capture-evidence.mjs
 */
import { chromium } from '@playwright/test';

const BASE = process.env.BASE ?? 'https://www.emredogan.work';
const WIDTHS = [390, 768, 1280, 1728];
const THEMES = ['dark', 'light'];
const out = 'docs/evidence';

const browser = await chromium.launch();
const findings = [];

for (const theme of THEMES) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));

    await page.addInitScript((t) => {
      try {
        localStorage.setItem('ed.theme', t);
      } catch {}
    }, theme);

    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);

    await page.screenshot({ path: `${out}/hero-${theme}-${width}.png` });

    // Horizontal overflow is the classic brutalist-layout failure at 390px.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    // Contrast-critical: body copy over the WebGL layer.
    const canvasCount = await page.locator('canvas').count();
    const chapters = await page.locator('article[id^="project-"]').count();

    findings.push({ theme, width, overflow, canvasCount, chapters, errors: errors.length });

    // A mid-showcase capture at the widest breakpoint only.
    if (width === 1728) {
      await page.locator('#project-cloud-waste-hunter').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1800);
      await page.screenshot({ path: `${out}/chapter-${theme}.png` });
      await page.locator('#credentials').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${out}/credentials-${theme}.png` });
    }
    await ctx.close();
  }
}

await browser.close();
console.log(JSON.stringify(findings, null, 1));
