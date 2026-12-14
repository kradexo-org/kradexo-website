import { expect, test } from '@playwright/test';
import { contrast } from '../lib/tools/calc';
import { GROUP_THEMES, SECTION_THEMES, TOPIC_THEMES, TOOL_THEMES, resolveTheme } from '../lib/themes';
import { GUIDES, guidePath } from '../lib/guides';
import { ITEMS } from '../lib/site';

test('every theme colour stays readable in light and dark', () => {
  for (const th of [...Object.values(SECTION_THEMES), ...Object.values(TOPIC_THEMES), ...Object.values(GROUP_THEMES), ...Object.values(TOOL_THEMES)]) {
    if (th.light) {
      expect(contrast(th.light, '#ffffff')!, `${th.light} with white`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(th.light, '#f5f7fc')!, `${th.light} on page`).toBeGreaterThanOrEqual(4.5);
    }
    if (th.dark) expect(contrast(th.dark, '#121a2d')!, `${th.dark} dark`).toBeGreaterThanOrEqual(4.5);
  }
});

test('theme cascade: section, then topic, group and tool', () => {
  expect(resolveTheme('games').light).toBe(SECTION_THEMES.games.light);
  expect(resolveTheme('tools', 'devotional').anim).toBe('rise');
  expect(resolveTheme('tools', 'home', 'Outdoor').motifs).toEqual(GROUP_THEMES['home/Outdoor'].motifs);
  expect(resolveTheme('tools', 'devotional', 'Mantra & jaap', 'jaap-counter').motifs).toEqual(TOOL_THEMES['jaap-counter'].motifs);
});

test('each topic page carries its own colour and art', async ({ page }) => {
  const accent = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/tools/devotional/jaap-counter');
  expect(await accent()).toBe(TOPIC_THEMES.devotional.light);
  await expect(page.locator('.backdrop[data-topic=devotional] span svg').first()).toBeAttached();
  await page.goto('/tools/money/sip-calculator');
  expect(await accent()).toBe(TOPIC_THEMES.money.light);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.backdrop span').first()).toHaveCSS('animation-name', 'none');
});

test('guides link to their tool and back', async ({ page }) => {
  for (const g of GUIDES) {
    await page.goto(guidePath(g));
    await expect(page.locator('h1')).toHaveText(g.title);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join();
    expect(ld).toContain('"Article"');
    for (const slug of g.tools) await expect(page.locator(`a.card[href="${ITEMS.find(i => i.slug === slug)!.href}"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.goto('/tools/devotional/jaap-counter');
  await page.locator('.guides-list a').click();
  await expect(page).toHaveURL('/guides/devotional/om-jai-jagdish-hare-aarti');
});

test('app manifest and icons are valid, install button explains itself', async ({ page }) => {
  await page.goto('/tools/devotional/jaap-counter');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifest = await (await page.request.get(href!)).json();
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) expect((await page.request.get(icon.src)).status()).toBe(200);
  for (const s of manifest.shortcuts) expect((await page.request.get(s.url)).status()).toBe(200);
  await page.locator('.badges [data-install]').click();
  await expect(page.locator('dialog.install')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('kx-start'))).toBe('/tools/devotional/jaap-counter');
  await page.goto('/?from=app');
  await expect(page).toHaveURL('/tools/devotional/jaap-counter');
});

test('a visited tool still works with the internet off', async ({ page, context }) => {
  await page.goto('/tools/devotional/jaap-counter');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => !!(await caches.match(location.pathname)))).toBe(true);
  await page.waitForTimeout(1000);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Jaap Counter');
  await page.locator('.tap').click();
  await expect(page.locator('.jaap .big')).toContainText('1 / 108');
});
