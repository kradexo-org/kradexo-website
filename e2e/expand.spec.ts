import { expect, test } from '@playwright/test';

// Where the button lives: next to Share in the tool bar; games without a bar keep it in the header
const BTN = (path: string) => (path.startsWith('/games/bagh-chal') ? '#game .controls .tb-expand' : path.startsWith('/games/') ? '.tool-header .th-expand' : '.tool-bar .tb-expand');
const PAGES = ['/career/typing-master', '/image/passport-photo-a4-sheet', '/games/tambola-ticket-generator', '/business/qr-code-generator', '/travel/long-weekend-planner-2027', '/farming/mandi-bhav'];

for (const path of PAGES) {
  test(`Expand: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto(path);
    const btn = page.locator(BTN(path));
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(btn).toHaveAttribute('aria-label', 'Expand to full width');
    if (!path.startsWith('/games/tambola')) expect(await btn.evaluate(e => e.nextElementSibling?.getAttribute('aria-label') ?? e.nextElementSibling?.textContent)).toMatch(/Share/); // icon sits just before Share
    const tool = page.locator('.tool, .game-body').first();
    const before = (await tool.boundingBox())!.width;
    const faqBefore = await page.locator('.faq').innerText();
    await btn.focus(); await page.keyboard.press('Enter'); // keyboard works
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(btn).toHaveAttribute('aria-label', 'Exit full width');
    const after = (await tool.boundingBox())!.width;
    expect(after).toBeGreaterThan(before + 200);
    expect(after).toBeGreaterThan(1920 - 120);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator('.faq').innerText()).toBe(faqBefore);
    // remembered after a reload, with the right state straight away
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.dataset.wide)).toBe('1');
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    // Esc exits
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect((await tool.boundingBox())!.width).toBeLessThanOrEqual(before + 2);
    expect(await page.evaluate(() => localStorage.getItem('kx-wide'))).toBe('0');
  });
}

test('Expand keeps what you typed, and is hidden on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto('/career/typing-master');
  await page.getByRole('button', { name: 'My own text' }).click();
  await page.locator('.fields.wide textarea').fill('hello there');
  await page.locator('.tm-text').click();
  await page.keyboard.type('hello');
  await page.locator('.tool-bar .tb-expand').click();
  await expect(page.locator('.tm-stats')).not.toContainText('01:00 time left'); // the test is still running
  await expect(page.locator('.fields.wide textarea')).toHaveValue('hello there');
  await page.setViewportSize({ width: 800, height: 800 });
  await expect(page.locator('.tool-bar .tb-expand')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const path of ['/home/concrete-calculator', '/home/fence-calculator', '/games/bagh-chal']) {
  test(`Expand on the static pages: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto(path);
    const btn = page.locator(BTN(path));
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    const main = page.locator('main');
    const before = (await main.boundingBox())!.width;
    const faq = await page.locator('main').innerText();
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(btn).toHaveAttribute('aria-label', 'Exit full width');
    expect((await main.boundingBox())!.width).toBeGreaterThan(1920 - 100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await page.locator('main').innerText()).replace(/Expand|Exit/g, '').length).toBeGreaterThan(faq.length - 40);
    await page.reload();
    await expect(btn).toHaveAttribute('aria-pressed', 'true'); // remembered (same key as the other tool pages)
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect((await main.boundingBox())!.width).toBeLessThanOrEqual(before + 2);
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(btn).toBeHidden();
  });
}

test('Expand keeps the calculator numbers', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto('/home/concrete-calculator');
  await page.locator('#f-length').fill('12');
  const res = page.locator('main .result, main [data-result]').first();
  const out = (await res.count()) ? await res.innerText() : '';
  await page.locator('.tool-bar .tb-expand').click();
  await expect(page.locator('#f-length')).toHaveValue('12');
  if (out) expect(await res.innerText()).toBe(out);
});
