import { expect, test } from '@playwright/test';

const PAGES = ['/career/typing-master', '/image/passport-photo-a4-sheet', '/games/tambola-ticket-generator', '/business/qr-code-generator'];

for (const path of PAGES) {
  test(`Expand: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto(path);
    const btn = page.locator('.tool-header .th-expand');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    const tool = page.locator('.tool, .game-body').first();
    const before = (await tool.boundingBox())!.width;
    const faqBefore = await page.locator('.faq').innerText();
    await btn.focus(); await page.keyboard.press('Enter'); // keyboard works
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(btn).toContainText('Exit');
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
  await page.locator('.tool-header .th-expand').click();
  await expect(page.locator('.tm-stats')).not.toContainText('01:00 time left'); // the test is still running
  await expect(page.locator('.fields.wide textarea')).toHaveValue('hello there');
  await page.setViewportSize({ width: 800, height: 800 });
  await expect(page.locator('.tool-header .th-expand')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
