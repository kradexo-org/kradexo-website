import { expect, test } from '@playwright/test';
import { ITEMS } from '../lib/site';

// Har tool aur game page par "Tips & tricks" hona chahiye.
const pages = [...ITEMS.filter(i => i.href.startsWith('/')).map(i => i.href), '/games/nonogram', '/games/bagh-chal', '/games/tambola-ticket-generator', '/games/dumb-charades-generator'];

test('every tool and game page has a Tips section', async ({ page }) => {
  test.setTimeout(180_000);
  for (const path of pages) {
    await page.goto(path);
    const tips = page.locator('#tips');
    await expect(tips, path).toHaveCount(1);
    await expect(tips.locator('h2'), path).toHaveText('Tips & tricks');
    expect(await tips.locator('li').count(), path).toBeGreaterThanOrEqual(3);
  }
});
