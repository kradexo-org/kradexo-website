import { expect, test } from '@playwright/test';
import { colRange, key, makeStrip, makeTicket, makeTickets, seeded, validTicket, callOut } from '../lib/tambola';

test('every ticket is valid: 15 numbers, 5 per row, 1-3 per column, ranges, sorted', () => {
  const r = seeded(42);
  for (let i = 0; i < 3000; i++) expect(validTicket(makeTicket(r)), `ticket ${i}`).toBeNull();
  // a deliberately broken ticket is rejected
  const t = makeTicket(r); t[0][0] = null; t[1][0] = null; t[2][0] = null;
  expect(validTicket(t)).not.toBeNull();
});

test('tickets in a set are all different', () => {
  const list = makeTickets(500, seeded(7));
  expect(new Set(list.map(key)).size).toBe(500);
});

test('a strip of 6 uses every number from 1 to 90 exactly once', () => {
  const r = seeded(99);
  for (let i = 0; i < 100; i++) {
    const strip = makeStrip(r);
    expect(strip).toHaveLength(6);
    strip.forEach(t => expect(validTicket(t)).toBeNull());
    const all = strip.flatMap(t => t.flat()).filter((x): x is number => x !== null).sort((a, b) => a - b);
    expect(all).toEqual(Array.from({ length: 90 }, (_, k) => k + 1));
  }
  expect(colRange(0)).toEqual([1, 9]); expect(colRange(8)).toEqual([80, 90]);
});

test('numbers are spoken the way the game is called', () => {
  expect(callOut(47)).toBe('four, seven. forty-seven');
  expect(callOut(5)).toBe('Number five');
  expect(callOut(90)).toBe('nine, zero. ninety');
});

test('tambola page: tickets, print area and a caller that never repeats a number', async ({ page }) => {
  await page.goto('/games/tambola-ticket-generator');
  await expect(page.locator('.tb-ticket')).toHaveCount(6);
  expect(await page.locator('.tb-ticket').first().locator('td:not(.blank)').count()).toBe(15);
  await page.getByLabel('How many tickets').fill('12');
  await page.getByRole('button', { name: 'Make tickets' }).click();
  await expect(page.locator('.tb-ticket')).toHaveCount(12);
  await page.getByRole('button', { name: 'Number caller (1 to 90)' }).click();
  await page.locator('label:has(span:text-is("Speak each number")) input').uncheck();
  for (let i = 0; i < 90; i++) await page.getByRole('button', { name: 'Next number' }).click();
  await expect(page.getByRole('button', { name: 'Next number' })).toBeDisabled();
  const called = await page.locator('.tb-board span.on').count();
  expect(called).toBe(90);
  await expect(page.getByText('All 90 numbers have been called')).toBeVisible();
});
