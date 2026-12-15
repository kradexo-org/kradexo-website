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

test('each topic installs the one Kradexo app, opening on that topic', async ({ page }) => {
  test.setTimeout(90_000);
  const session = await page.context().newCDPSession(page);
  for (const [path, start, name] of [['/', '/?from=app', 'Kradexo'], ['/devotional', '/devotional?from=app', 'Kradexo Devotional & festivals'], ['/devotional/jaap-counter', '/devotional?from=app', 'Kradexo Devotional & festivals'], ['/home/concrete-calculator', '/home?from=app', 'Kradexo Home projects'], ['/games/bagh-chal', '/games?from=app', 'Kradexo Games'], ['/games/nonogram', '/games?from=app', 'Kradexo Games']]) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('link[rel=manifest]'), path).toHaveCount(1);
    // Chrome khud manifest padhkar kya samajhta hai
    const seen = await session.send('Page.getAppManifest') as { data: string; errors: unknown[] };
    expect(seen.errors, path).toEqual([]);
    const manifest = JSON.parse(seen.data);
    expect([manifest.id, manifest.scope, manifest.start_url, manifest.name], path).toEqual(['/', '/', start, name]);
    for (const icon of manifest.icons) expect((await page.request.get(icon.src)).status()).toBe(200);
    for (const s of manifest.shortcuts) expect((await page.request.get(s.url)).status()).toBe(200);
  }
  await page.goto('/devotional');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors') as { installabilityErrors: { errorId: string }[] };
  expect(installabilityErrors.map(e => e.errorId).filter(e => e !== 'in-incognito')).toEqual([]);
  await page.locator('.banner [data-install]').click();
  await expect(page.locator('dialog.install')).toBeVisible();
});

test('if the app opens on home anyway, it goes to the installed topic once', async ({ page }) => {
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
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
    for (const path of ['/tools', '/devotional', '/guides', '/games']) {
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

test('topics, groups and tools look different from each other, and move', async ({ page }) => {
  const paths = ['/money', '/devotional/jaap-counter', '/kitchen/recipe-scaler', '/home/concrete-calculator', '/home/paint-calculator', '/home/fence-calculator', '/games/bagh-chal', '/games/nonogram'];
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
    if (path !== '/' && path !== '/money') await expect(page.locator('.banner .tool-art')).toBeVisible();
  }
});

test('tool sits right under the hero; guides come after it', async ({ page }) => {
  await page.goto('/devotional/jaap-counter', { waitUntil: 'networkidle' });
  const top = (s: string) => page.locator(s).first().evaluate(e => e.getBoundingClientRect().top);
  expect(await top('.guides-list')).toBeGreaterThan(await top('.shell'));
  expect(await page.locator('.banner').evaluate(b => b.nextElementSibling?.className)).toBe('shell');
});

test('white text is readable on every topic hero', async ({ page }) => {
  test.setTimeout(90000);
  for (const topic of Object.keys(TOPIC_THEMES)) {
    await page.goto(topic === 'home' ? '/home' : `/${topic}`);
    const colours = await page.locator('.banner').evaluate(b => [...getComputedStyle(b).backgroundImage.matchAll(/rgb\((\d+), (\d+), (\d+)\)/g)].map(m => '#' + m.slice(1).map(n => Number(n).toString(16).padStart(2, '0')).join('')));
    expect(colours.length, topic).toBeGreaterThanOrEqual(2);
    for (const c of colours) expect(contrast(c, '#ffffff')!, `${topic} ${c}`).toBeGreaterThanOrEqual(4.5);
    await expect(page.locator('.banner .lead')).toHaveCSS('color', 'rgb(255, 255, 255)');
  }
});

test('drawings fit inside their banner at every width', async ({ page }) => {
  test.setTimeout(150000);
  const paths = [...TOOL_META.map(m => `/${m[0]}/${m[1]}`), ...ITEMS.filter(i => i.topic === 'home').map(i => i.href), '/games/bagh-chal', '/games/nonogram'];
  for (const path of paths) {
    await page.goto(path);
    for (const width of [320, 768, 901, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const out = await page.locator('.banner').evaluate(b => {
        const box = b.getBoundingClientRect(), i = b.querySelector('.tool-art')!.getBoundingClientRect();
        const words = [...b.querySelectorAll('h1, .lead')].map(e => { const range = document.createRange(); range.selectNodeContents(e); return range.getBoundingClientRect(); });
        return {
          outside: i.left < box.left || i.right > box.right || i.top < box.top || i.bottom > box.bottom,
          onText: innerWidth > 900 && words.some(w => w.left < i.right && w.right > i.left && w.top < i.bottom && w.bottom > i.top),
        };
      });
      expect(out, `${path} at ${width}`).toEqual({ outside: false, onText: false });
    }
  }
});
