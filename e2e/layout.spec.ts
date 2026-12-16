import { expect, test } from '@playwright/test';

// Phone aur desktop par: koi text kata hua nahi, aur dabane wali cheezein ek doosre par nahi.
for (const width of [390, 1280]) {
  test(`nothing is clipped or overlapping at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [path, view] of [['/', ''], ['/', 'By type'], ['/devotional', ''], ['/games', ''], ['/home/concrete-calculator', '']]) {
      await page.goto(path, { waitUntil: 'networkidle' });
      if (view) await page.locator('.view-switch label', { hasText: view }).click();
      const found = await page.evaluate(() => {
        const name = (e: Element) => `${e.tagName}.${e.getAttribute('class') ?? ''} "${(e.textContent ?? '').trim().slice(0, 30)}"`;
        const shown = (e: Element) => e.checkVisibility() && !e.closest('[aria-hidden=true], .vh, details:not([open]) > :not(summary)') && e.getBoundingClientRect().width > 1;
        const clipped = [...document.querySelectorAll<HTMLElement>('h1, h2, h3, p, b, small:not(.pv), a, button, label, li, td, th, span')]
          .filter(e => shown(e) && e.childElementCount === 0 && getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1).map(name);
        const hit = [...document.querySelectorAll('a, button, label, input, select')].filter(e => shown(e) && getComputedStyle(e).opacity !== '0');
        const overlaps: string[] = [];
        for (let i = 0; i < hit.length; i++) for (let j = i + 1; j < hit.length; j++) {
          const [a, b] = [hit[i], hit[j]];
          if (a.contains(b) || b.contains(a)) continue;
          // sticky header ke neeche scroll hua content normal hai
          if (!!a.closest('.site-header') !== !!b.closest('.site-header')) continue;
          const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
          if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) overlaps.push(`${name(a)} <> ${name(b)}`);
        }
        return { clipped, overlaps: overlaps.slice(0, 8), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect.soft(found, `${path} ${view} at ${width}`).toEqual({ clipped: [], overlaps: [], sideways: 0 });
    }
  });
}

// Tools, Games, Guides pehli screen par hi dikhne chahiye (scroll ke bina).
for (const [width, height] of [[390, 844], [1280, 720]]) {
  test(`type cards are in the first screen at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });
    for (const name of ['Tools', 'Games', 'Blogs']) {
      const card = page.locator('.type-cards a', { hasText: new RegExp(`^${name}`) });
      await expect(card, name).toBeVisible();
      const box = await card.boundingBox();
      expect(box!.y + box!.height, `${name} bottom`).toBeLessThanOrEqual(height);
    }
  });
}
