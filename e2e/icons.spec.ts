import { expect, test } from '@playwright/test';
import { ITEMS } from '../lib/site';
import { TOOL_ICONS } from '../lib/tools/icons';
import { TOOL_META } from '../lib/tools/meta';

test('tools in the same category never share an icon', () => {
  const tools = ITEMS.filter(i => i.type === 'tool');
  for (const topic of new Set(tools.map(t => t.topic))) {
    const icons = tools.filter(t => t.topic === topic).map(t => t.icon);
    expect(new Set(icons).size, `${topic}: ${icons.join(', ')}`).toBe(icons.length);
  }
  const slugs = new Set(TOOL_META.map(t => t[1]));
  // Only tools still waiting to merge may be listed without being live
  expect(Object.keys(TOOL_ICONS).filter(s => !slugs.has(s) && s !== 'regex-tester')).toEqual([]);
});

test('every tool card draws its icon', async ({ page }) => {
  await page.goto('/tools');
  const empty = await page.locator('.tool-card .icon svg path').evaluateAll(ps => ps.filter(p => !p.getAttribute('d')).length);
  expect(empty).toBe(0);
  expect(await page.locator('.tool-card .icon svg path').count()).toBeGreaterThan(20);
});
