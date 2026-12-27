import { expect, test, type Page } from '@playwright/test';
import { PUZZLES, countSolutions } from '../lib/nonogram';
import { ITEMS, LIVE_TOPICS, TOPICS } from '../lib/site';
import { ARTICLES } from '../lib/tools/content';

const TOPIC_NAMES = LIVE_TOPICS.map(t => TOPICS[t].name);
const SOURCES = Object.values(ARTICLES).flatMap(a => (a.sources ?? []).map(s => s[1])); // tool pages ke sarkari/official source

const FORMATTER = '/developer/json-formatter';
const TOOL = '/home/concrete-calculator';

async function sitemapPaths(page: Page) {
  const xml = await (await page.request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
}

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', m => m.type() === 'error' && errors.push(`${page.url()} ${m.text()}`));
  page.on('pageerror', e => errors.push(`${page.url()} ${e.message}`));
  return errors;
}

for (const [device, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', { width: 375, height: 780 }]] as const) {
  test.describe(device, () => {
    test.use({ viewport });

    test('every sitemap page loads with one H1, a canonical, no overflow and no console errors', async ({ page }) => {
      test.setTimeout(300_000); // sitemap badi hai
      const errors = watchErrors(page);
      const paths = await sitemapPaths(page);
      expect(paths.length).toBeGreaterThanOrEqual(18);
      const links = new Set<string>();
      for (const path of paths) {
        const res = await page.goto(path);
        expect(res!.status(), path).toBe(200);
        await expect(page.locator('h1'), path).toHaveCount(1);
        const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
        expect(new URL(canonical!).pathname, path).toBe(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} overflow`).toBeLessThanOrEqual(0);
        for (const l of await page.locator('a[href^="/"]').evaluateAll(a => a.map(x => x.getAttribute('href')!.split(/[?#]/)[0]))) links.add(l);
      }
      for (const l of links) expect((await page.request.get(l)).status(), `broken link ${l}`).toBe(200);
      expect(errors).toEqual([]);
    });

    test('every page except home has a visible back link that works', async ({ page }) => {
      test.setTimeout(300_000); // har sitemap page kholta hai, pages badhne par 30s kam padta hai
      for (const path of (await sitemapPaths(page)).filter(p => p !== '/')) {
        await page.goto(path);
        const back = page.locator('a.back');
        await expect(back, path).toBeVisible();
        const target = await back.getAttribute('href');
        await back.click();
        await expect(page, path).toHaveURL(target!);
      }
    });

    test('home switches between a topic view and a type view', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.view-type')).toBeHidden();
      await page.locator('.view-switch label', { hasText: 'By type' }).click();
      await expect(page.locator('.view-type h2')).toHaveText(['Tools', 'Games', 'Blogs']);
      await expect(page.locator('.view-topic')).toBeHidden();
    });

    test('games and blogs jump to a section from the same kind of dropdown as tools', async ({ page }) => {
      await page.goto('/games');
      await page.locator('.top select').selectOption({ label: 'Board' });
      await expect(page).toHaveURL(/#board$/);
      await page.goto('/blogs');
      await page.locator('.top select').selectOption({ label: 'Kitchen & recipes' });
      await expect(page).toHaveURL(/#kitchen$/);
    });

    test('home shows topics right away, and the header menus all work the same way', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.topics-grid b')).toHaveText(['Games', ...TOPIC_NAMES]);
      await expect(page.locator('#newest .tile')).toHaveCount(8);
      const menus = page.locator('.site-header .nav-menu');
      await expect(menus.locator('> summary')).toHaveText(['Tools', 'Games', 'Blogs']);
      for (const [name, every, url] of [['Games', 'All games', '/games'], ['Blogs', 'All blogs', '/blogs']]) {
        await page.goto('/');
        await menus.locator('> summary', { hasText: name }).click();
        await page.locator('.site-header .nav-menu[open] a', { hasText: every }).click();
        await expect(page).toHaveURL(url);
      }
      await page.goto('/');
      await page.locator('.topics-grid a', { hasText: 'Developer tools' }).click();
      await expect(page).toHaveURL('/developer');
      await page.goto('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });

    test('home has one search, and Games/Blogs pages search their own type', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.site-header .site-search')).toBeHidden();
      await expect(page.locator('[data-search]:visible')).toHaveCount(1);
      await page.locator('.hero-search').click();
      await page.locator('dialog.finder [data-kind=game]').click();
      await expect(page.locator('dialog.finder li a')).toHaveCount(4);
      await page.locator('dialog.finder [data-kind=tool]').click();
      await page.locator('dialog.finder input').fill('jaap');
      await expect(page.locator('dialog.finder li a')).toHaveCount(1);
      for (const [path, kind] of [['/games', 'game'], ['/blogs', 'guide']]) {
        await page.goto(path);
        await page.locator('.site-header [data-search]').click();
        await expect(page.locator(`dialog.finder [data-kind=${kind}]`)).toHaveAttribute('aria-pressed', 'true');
      }
    });

    test('Tools menu lists every live topic and opens one', async ({ page }) => {
      await page.goto('/about');
      await page.locator('.tools-menu > summary').click();
      await expect(page.locator('.mega a.mega-link')).toHaveText(TOPIC_NAMES);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await page.locator('.mega a.mega-link', { hasText: 'Developer tools' }).click();
      await expect(page).toHaveURL('/developer');
    });

    test('outside links are only our own subdomain tools, and cards say so', async ({ page }) => {
      test.setTimeout(300_000); // har sitemap page kholta hai, pages badhne par 30s kam padta hai
      for (const path of await sitemapPaths(page)) {
        await page.goto(path);
        const outside = await page.locator('a[href^="http"]').evaluateAll(a => a.map(x => x.getAttribute('href')));
        // Apne subdomain wale tools aur Privacy page ka Google ad settings link hi bahar ja sakte hain
        expect(outside.filter(h => !/^https:\/\/[a-z0-9-]+\.kradexo\.com\//.test(h!) && h !== 'https://adssettings.google.com' && !SOURCES.includes(h!)), path).toEqual([]);
      }
      await page.goto('/developer');
      await expect(page.locator(`a.card[href="${FORMATTER}"]`)).toContainText('JSON Formatter');
    });

    test('header search finds a calculator and opens it', async ({ page }) => {
      await page.goto('/about');
      await page.locator('.site-header [data-search]').click();
      await page.locator('dialog.finder input').fill('concrete');
      await page.locator('dialog.finder li a', { hasText: 'Concrete Calculator' }).click();
      await expect(page).toHaveURL(TOOL);
    });

    test('Ctrl+K opens search on a tool page, Enter opens the result, Back returns', async ({ page }) => {
      await page.goto(TOOL);
      await page.keyboard.press('Control+k');
      await page.locator('dialog.finder input').fill('paint');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/home/paint-calculator');
      await page.goBack();
      await expect(page).toHaveURL(TOOL);
    });

    test('tool page has the tool header and the tool above the fold', async ({ page }) => {
      await page.goto(TOOL);
      await expect(page.locator('.tool-header')).toBeVisible();
      await expect(page.locator('.site-header')).toBeHidden();
      await expect(page.locator('form[data-calc]')).toBeInViewport();
      const schema = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(schema.join()).toContain('BreadcrumbList');
    });

    test('theme choice changes the page, stays after reload and reaches tool pages', async ({ page }) => {
      const errors = watchErrors(page);
      await page.emulateMedia({ colorScheme: 'light' });
      const html = page.locator('html');
      const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const pick = async (name: string) => {
        await page.locator('.theme summary').click();
        await page.locator('.theme button', { hasText: name }).click();
      };
      await page.goto('/');
      await expect(html).toHaveAttribute('data-theme', 'light');
      const light = await background();
      await pick('Dark');
      await expect(html).toHaveAttribute('data-theme', 'dark');
      await expect.poll(background).not.toBe(light);
      await page.reload();
      await expect(html).toHaveAttribute('data-theme', 'dark');
      await page.goto(TOOL);
      await expect(html).toHaveAttribute('data-theme', 'dark');
      await expect.poll(background).not.toBe(light);
      await pick('System');
      await expect(html).toHaveAttribute('data-theme', 'light');
      await page.emulateMedia({ colorScheme: 'dark' });
      await expect(html).toHaveAttribute('data-theme', 'dark');
      expect(errors).toEqual([]);
    });

    test('a tool page reads as that tool: name in header, other tools at the side', async ({ page }) => {
      await page.goto(TOOL);
      await expect(page.locator('.tool-header h1')).toHaveText('Concrete Calculator');
      const more = page.locator('nav.more');
      await expect(more.locator('a[aria-current=page]')).toHaveText('Concrete calculator');
      await expect(more.locator('.more-group p')).toHaveText(['Outdoor', 'Indoor']);
      await expect(more.locator('li a')).toHaveCount(10);
      const side = (await more.boundingBox())!;
      const tool = (await page.locator('.shell > .tool').boundingBox())!;
      if (viewport.width >= 1080) expect(side.x).toBeGreaterThanOrEqual(tool.x + tool.width);
      else expect(side.y).toBeGreaterThanOrEqual(tool.y + tool.height);
      await more.locator('a', { hasText: 'Paint calculator' }).click();
      await expect(page).toHaveURL('/home/paint-calculator');
    });

    test('all tools page filters by topic first, then by that topic\'s group', async ({ page }) => {
      await page.goto('/tools');
      await expect(page.locator('.directory .group h2')).toHaveText(TOPIC_NAMES);
      await expect(page.locator('a.card')).toHaveCount(ITEMS.length);
      await expect(page.locator('.directory-top select option')).toHaveText(['All topics', ...TOPIC_NAMES]);
      await page.locator('.directory-top select').selectOption({ label: 'Home projects' });
      await expect(page.locator('.directory-top select').nth(1).locator('option')).toHaveText(['All home projects', 'Outdoor', 'Indoor']);
      await page.locator('.directory-top select').nth(1).selectOption('Outdoor');
      await expect(page.locator('a.card')).toHaveCount(6);
      await page.locator('.directory-top select').first().selectOption('');
      await expect(page.locator('a.card')).toHaveCount(ITEMS.length);
    });

    test('a tool is reached topic first, then group', async ({ page }) => {
      await page.goto('/about');
      await page.locator('.tools-menu > summary').click();
      await page.locator('.mega a.mega-link', { hasText: 'Home projects' }).click();
      await expect(page.locator('#tools .group h2')).toHaveText(['Outdoor', 'Indoor']);
      await page.locator('a.card', { hasText: 'Paint Calculator' }).click();
      await expect(page).toHaveURL('/home/paint-calculator');
      await expect(page.locator('.crumbs')).toContainText('Home projects / Indoor / Paint');
    });

    test('nonogram: solving the first puzzle shows the picture', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto('/games');
      await page.locator('a.card', { hasText: 'Nonogram' }).click();
      await expect(page).toHaveURL('/games/nonogram');
      const cells = page.locator('.nono-grid button');
      await expect(cells).toHaveCount(25);
      const wanted = PUZZLES[0].rows.join('');
      for (let i = 0; i < wanted.length; i++) if (wanted[i] === '#') await cells.nth(i).click();
      await expect(page.locator('.nono-status')).toContainText('Solved! It is a picture of: Heart.');
      await page.locator('.nono-status button').click();
      await page.locator('.nono select').selectOption('4');
      await expect(cells).toHaveCount(100);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test('Bagh Chal loads, takes a move and carries the site header and theme', async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto('/games');
      expect(res!.status()).toBe(200);
      await page.locator('a.card', { hasText: 'Bagh Chal' }).click();
      await expect(page).toHaveURL('/games/bagh-chal');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('.site-header .tool-name')).toContainText('Bagh Chal');
      await expect(page.locator('#board')).toBeVisible();
      await expect(page.locator('#to-place')).toHaveText('20');
      await page.locator('#board .spot.can').first().click();
      await expect(page.locator('#to-place')).toHaveText('19');
      await page.locator('.theme summary').click();
      await page.locator('.theme button', { hasText: 'Dark' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test('concrete calculator result changes with the input', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(TOOL);
      await expect(page.locator('#headline')).toHaveText('1.36 cubic yards');
      await page.locator('#f-length').fill('20');
      await expect(page.locator('#headline')).toHaveText('2.72 cubic yards');
      expect(errors).toEqual([]);
    });
  });
}

test.describe('SEO, without JavaScript (what a crawler reads)', () => {
  test.use({ javaScriptEnabled: false });

  test('every page has its text, one H1, unique title and description, canonical and real links', async ({ page }) => {
    test.setTimeout(300_000); // loops over every sitemap page
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const paths = await sitemapPaths(page);
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator('h1'), path).toHaveCount(1);
      await expect(page.locator('h1'), path).toBeVisible();
      titles.add(await page.title());
      descriptions.add((await page.locator('meta[name=description]').getAttribute('content'))!);
      await expect(page.locator('link[rel=canonical]'), path).toHaveCount(1);
      if (path.split('/').length > 2) {
        expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join(), path).toContain('BreadcrumbList');
      }
    }
    expect(titles.size).toBe(paths.length);
    expect(descriptions.size).toBe(paths.length);
  });

  test('home page text and tool links are all in the HTML', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('Free online tools that just work');
    for (const name of ['Concrete Calculator', 'Board and Batten Calculator', 'JSON Formatter']) {
      await expect(page.getByRole('link', { name }).first()).toBeVisible();
    }
    await page.goto('/tools');
    await expect(page.locator('a.card')).toHaveCount(ITEMS.length);
  });
});

test('layout does not shift while the home page and a tool page load', async ({ page }) => {
  for (const path of ['/', '/devotional', '/games', TOOL]) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const shift = await page.evaluate(() => new Promise<number>(done => {
      let total = 0;
      new PerformanceObserver(list => { for (const e of list.getEntries() as any[]) if (!e.hadRecentInput) total += e.value; })
        .observe({ type: 'layout-shift', buffered: true });
      setTimeout(() => done(total), 1500);
    }));
    expect(shift, path).toBeLessThan(0.1);
  }
});

test('every nonogram has exactly one solution', () => {
  for (const p of PUZZLES) expect(countSolutions(p.rows), p.name).toBe(1);
});

test('thin pages stay out of Google, and the home page shows no small counts', async ({ page }) => {
  const paths = await sitemapPaths(page);
  expect(paths).not.toContain('/text');
  expect(paths).toEqual(expect.arrayContaining(['/games', '/games/bagh-chal', '/games/nonogram', '/home', '/developer', '/files', '/design']));
  await page.goto('/text');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await page.goto('/games/nonogram');
  await expect(page.locator('meta[name=robots][content*=noindex]')).toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('.stats')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/\d+ (free )?tools/);
});
