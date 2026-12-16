import { expect, test } from '@playwright/test';
import { contrast } from '../lib/tools/calc';
import { GROUP_THEMES, SECTION_THEMES, TOPIC_THEMES, TOOL_THEMES, resolveTheme } from '../lib/themes';
import { GUIDES, guidePath } from '../lib/guides';
import { ITEMS } from '../lib/site';
import { TOOL_META } from '../lib/tools/meta';
import { ILLUS } from '../lib/illus';

test('every theme colour stays readable in light and dark', () => {
  for (const th of [...Object.values(SECTION_THEMES), ...Object.values(TOPIC_THEMES), ...Object.values(GROUP_THEMES), ...Object.values(TOOL_THEMES)]) {
    if (th.light) {
      expect(contrast(th.light, '#ffffff')!, `${th.light} with white`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(th.light, '#f5f7fc')!, `${th.light} on page`).toBeGreaterThanOrEqual(4.5);
    }
    for (const c of [th.from, th.to]) if (c) expect(contrast(c, '#ffffff')!, `banner ${c}`).toBeGreaterThanOrEqual(4.5);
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
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  expect(await accent()).toBe(TOPIC_THEMES.devotional.light);
  await expect(page.locator('.backdrop[data-topic=devotional] span svg').first()).toBeAttached();
  await page.goto('/money/sip-calculator');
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
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  await page.locator('.guides-list a').click();
  await expect(page).toHaveURL('/devotional/om-jai-jagdish-hare-aarti');
});

test('the full site, a category and a single tool are each installable as their own app', async ({ page }) => {
  test.setTimeout(90_000);
  const session = await page.context().newCDPSession(page);
  for (const [path, id, name] of [['/', '/', 'Kradexo'], ['/devotional', '/devotional', 'Kradexo Devotional & festivals'], ['/devotional/jaap-counter', '/devotional/jaap-counter', 'Jaap Counter'], ['/home/concrete-calculator', '/home/concrete-calculator', 'Concrete Calculator'], ['/games', '/games', 'Kradexo Games'], ['/games/bagh-chal', '/games/bagh-chal', 'Bagh Chal'], ['/games/nonogram', '/games/nonogram', 'Nonogram'], ['/developer/json-formatter', '/developer/json-formatter', 'JSON Formatter']]) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('link[rel=manifest]'), path).toHaveCount(1);
    // Chrome khud manifest padhkar kya samajhta hai
    const seen = await session.send('Page.getAppManifest') as { data: string; errors: unknown[] };
    expect(seen.errors, path).toEqual([]);
    const manifest = JSON.parse(seen.data);
    expect([manifest.id, manifest.scope, manifest.start_url, manifest.name], path).toEqual([id, id, `${id}?from=app`, name]);
    for (const icon of manifest.icons) expect((await page.request.get(icon.src)).status()).toBe(200);
    for (const s of manifest.shortcuts ?? []) expect((await page.request.get(s.url)).status()).toBe(200);
  }
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors') as { installabilityErrors: { errorId: string }[] };
  expect(installabilityErrors.map(e => e.errorId).filter(e => e !== 'in-incognito')).toEqual([]);
  await page.locator('.tool-bar [data-install]').click();
  await expect(page.locator('dialog.install button')).toHaveText(['Only Jaap Counter', 'All Devotional & festivals (category app)', 'Full Kradexo (everything)', 'Close']);
  await page.locator('dialog.install button', { hasText: 'category app' }).click();
  await expect(page).toHaveURL('/devotional?install=1');
  await expect(page.locator('dialog.install button').first()).toHaveText('Install Kradexo Devotional & festivals');
  for (const path of ['/devotional/jaap-counter', '/home/concrete-calculator']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('.tool-bar .tb-end > *').last(), path).toHaveAttribute('data-install', '');
    await expect(page.locator('.tool-header [data-install]')).toHaveCount(0);
  }
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  await page.locator('.tool-bar [data-install]').click();
  await page.locator('dialog.install button', { hasText: 'Full Kradexo' }).click();
  await expect(page).toHaveURL('/?install=1');
  await expect(page.locator('dialog.install button').first()).toHaveText('Install Kradexo');
});

test('if the app opens on home anyway, it goes to the installed topic once', async ({ page }) => {
  await page.goto('/devotional', { waitUntil: 'networkidle' });
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  expect(await page.evaluate(() => localStorage.getItem('kx-app-topic'))).toBe('devotional');
  await page.goto('/?from=app');
  await expect(page).toHaveURL('/devotional');
  await page.goto('/?from=app');
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveURL('/?from=app');
});

test('a visited tool still works with the internet off', async ({ page, context }) => {
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => !!(await caches.match(location.pathname)))).toBe(true);
  await page.waitForTimeout(1000);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Jaap Counter');
  await page.locator('.tap').click();
  await expect(page.locator('.jaap .big')).toContainText('1 / 108');
});

test('home fits every width without sideways scroll, with no console errors', async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(e.message));
  for (const width of [320, 360, 414, 600, 700, 768, 800, 900, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const bad = await page.evaluate(() => {
      const wide = document.documentElement.clientWidth;
      const tiles = [...document.querySelectorAll('.tile, .card')].filter(t => t.getBoundingClientRect().right > wide + 1).length;
      return { overflow: document.documentElement.scrollWidth - wide, tiles };
    });
    expect(bad, `width ${width}`).toEqual({ overflow: 0, tiles: 0 });
    for (const path of ['/tools', '/devotional', '/blogs', '/games']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} at ${width}`).toBe(0);
    }
  }
  await page.evaluate(() => navigator.serviceWorker.ready);
  expect(errors).toEqual([]);
});

test('calculator and Bagh Chal pages carry their theme too', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const accent = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
  for (const [path, colour] of [['/home/concrete-calculator', resolveTheme('tools', 'home', 'Outdoor', 'concrete').light], ['/home/paint-calculator', resolveTheme('tools', 'home', 'Indoor', 'paint').light], ['/games/bagh-chal', resolveTheme('games', undefined, 'Board').light]]) {
    await page.goto(path);
    expect(await accent(), path).toBe(colour);
    await expect(page.locator('.backdrop')).toHaveCount(1);
    await expect(page.locator('.backdrop span').first()).toHaveCSS('position', 'absolute');
    await expect(page.locator('.backdrop svg path').first()).toHaveAttribute('d', /\S/);
  }
});

test('topic pages look different from each other, and move', async ({ page }) => {
  const paths = ['/money', '/devotional', '/kitchen', '/home'];
  const seen = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const banner = page.locator('.banner');
    await expect(banner, path).toHaveCount(1);
    seen.add(await banner.evaluate(b => `${getComputedStyle(b).backgroundImage}|${b.querySelector('.fx-art')!.innerHTML.length}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBe(0);
  }
  expect(seen.size).toBe(paths.length);
  await expect(page.locator('.banner .fx-art b').first()).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.banner .fx-art b').first()).toHaveCSS('animation-name', 'none');
});

test('every tool has its own drawing', () => {
  const calculators = ITEMS.filter(i => i.topic === 'home').map(i => i.slug);
  const slugs = [...TOOL_META.map(m => m[1]), ...calculators, 'bagh-chal', 'nonogram'];
  expect(slugs.filter(s => !ILLUS[s])).toEqual([]);
  expect(new Set(slugs.map(s => ILLUS[s])).size).toBe(slugs.length);
});

test('heading and banner are fully visible as soon as the page paints', async ({ page }) => {
  for (const path of ['/money', '/devotional/jaap-counter', '/home/concrete-calculator', '/']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const faded = await page.locator('h1').evaluate(h => {
      for (let e: Element | null = h; e; e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 1) return e.className || e.tagName;
      return '';
    });
    expect(faded, path).toBe('');
    if (path !== '/' && path !== '/money') await expect(page.locator('h1')).toBeVisible();
  }
});

test('tool sits right under the header; guides come after it', async ({ page }) => {
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  const top = (s: string) => page.locator(s).first().evaluate(e => e.getBoundingClientRect().top);
  expect(await top('.guides-list')).toBeGreaterThan(await top('.shell'));
  expect(await top('.shell')).toBeLessThan(140);
});

test('every list page has the same one-row header', async ({ page }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1366, height: 700 });
  const paths = ['/tools', '/blogs', '/games', ...Object.keys(TOPIC_THEMES).map(t => `/${t}`)];
  for (const path of paths) {
    const res = await page.goto(path);
    if (res!.status() === 404) continue;
    expect((await page.locator('.top').boundingBox())!.height, path).toBeLessThanOrEqual(70);
  }
});

test('tool and game pages have the one-line tool header, so the tool gets the screen', async ({ page }) => {
  test.setTimeout(150000);
  const paths = [...TOOL_META.map(m => `/${m[0]}/${m[1]}`), ...ITEMS.filter(i => i.topic === 'home').map(i => i.href), '/games/bagh-chal', '/games/nonogram'];
  await page.setViewportSize({ width: 1366, height: 700 });
  for (const path of paths) {
    await page.goto(path);
    const head = page.locator('.tool-header');
    await expect(head, path).toBeVisible();
    await expect(head.locator('h1'), path).toHaveCount(1);
    await expect(page.locator('.site-header'), path).toBeHidden();
    expect((await head.boundingBox())!.height, path).toBeLessThanOrEqual(60);
  }
});
