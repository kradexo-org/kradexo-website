import { expect, test, type Page } from '@playwright/test';

const FORMATTER = 'https://jsonformatter.kradexo.com/';
const TOOL = '/tools/home/concrete-calculator';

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
      for (const path of (await sitemapPaths(page)).filter(p => p !== '/')) {
        await page.goto(path);
        const back = page.locator('a.back');
        await expect(back, path).toBeVisible();
        const target = await back.getAttribute('href');
        await back.click();
        await expect(page, path).toHaveURL(target!);
      }
    });

    test('topic cards open their own hub page on this site', async ({ page }) => {
      await page.goto('/');
      const hrefs = await page.locator('.topics a').evaluateAll(a => a.map(x => x.getAttribute('href')));
      expect(hrefs).toEqual(['/tools/home', '/tools/developer']);
      await page.locator('.topics a', { hasText: 'Developer tools' }).click();
      await expect(page).toHaveURL('/tools/developer');
      await expect(page.locator('h1')).toHaveText('Developer tools');
    });

    test('Tools menu opens and Developer tools stays on this site', async ({ page }) => {
      await page.goto('/about');
      await page.locator('.site-header summary').click();
      await page.locator('.site-menu a', { hasText: 'Developer tools' }).click();
      await expect(page).toHaveURL('/tools/developer');
    });

    test('only the JSON Formatter links go to another site, and they say so', async ({ page }) => {
      for (const path of await sitemapPaths(page)) {
        await page.goto(path);
        const outside = await page.locator('a[href^="http"]').evaluateAll(a => a.map(x => x.getAttribute('href')));
        // Privacy page ka Google ad settings link jaan-boojhkar bahar jaata hai
        expect(outside.filter(h => h !== FORMATTER && h !== 'https://adssettings.google.com'), path).toEqual([]);
      }
      await page.goto('/tools/developer');
      await expect(page.locator(`a.card[href="${FORMATTER}"]`)).toContainText('Opens on its own site');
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
      await expect(page).toHaveURL('/tools/home/paint-calculator');
      await page.goBack();
      await expect(page).toHaveURL(TOOL);
    });

    test('tool page has the focused header and the tool above the fold', async ({ page }) => {
      await page.goto(TOOL);
      await expect(page.locator('.site-header.focus')).toBeVisible();
      await expect(page.locator('.site-header summary')).toHaveCount(0);
      await expect(page.locator('form[data-calc]')).toBeInViewport();
      // styles sach mein lage hain: back link pill, heading beech mein, icon box
      await expect(page.locator('a.back')).toHaveCSS('border-radius', '99px');
      await expect(page.locator('.hd')).toHaveCSS('justify-content', 'center');
      const schema = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(schema.join()).toContain('BreadcrumbList');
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
