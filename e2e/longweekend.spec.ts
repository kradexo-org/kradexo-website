import { expect, test } from '@playwright/test';
import { CENTRAL, DOW, YEAR, buildPlan, dn, groupDays, isWeeklyOff, iso, label, toIcs, weekday } from '../lib/longweekend';

const hols = CENTRAL.map(h => ({ date: h.date, name: h.name }));

test('the 17 dates and weekdays match the DoPT office memorandum', () => {
  expect(CENTRAL).toHaveLength(17);
  for (const h of CENTRAL) {
    expect(h.date.startsWith(`${YEAR}-`), h.id).toBe(true);
    expect(DOW[weekday(dn(h.date))], `${h.id} ${h.date}`).toBe(h.day);
  }
  // 14 holidays are compulsory outside Delhi; Holi, Ram Navami and Janmashtami are the 3 that are chosen
  expect(CENTRAL.filter(h => h.optional).map(h => h.id)).toEqual(['holi', 'ramnavami', 'janmashtami']);
  // only these four can move with moon sighting (OM para 5.1)
  expect(CENTRAL.filter(h => h.moon).map(h => h.id)).toEqual(['fitr', 'zuha', 'muharram', 'milad']);
});

test('weekly off rules and date helpers', () => {
  expect(iso(dn('2027-02-28'))).toBe('2027-02-28');
  expect(iso(dn('2027-03-01')) ).toBe('2027-03-01');
  expect(label(dn('2027-01-26'))).toBe('Tue 26 Jan');
  // 2027: Sundays always; Saturdays 9 and 23 Jan are 2nd and 4th; 2 Jan is the 1st
  expect(isWeeklyOff(dn('2027-01-03'), 'sun')).toBe(true);
  expect(isWeeklyOff(dn('2027-01-02'), 'sat-sun')).toBe(true);
  expect(isWeeklyOff(dn('2027-01-02'), 'sun')).toBe(false);
  expect(isWeeklyOff(dn('2027-01-02'), 'alt-sat')).toBe(false);
  expect(isWeeklyOff(dn('2027-01-09'), 'alt-sat')).toBe(true);
  expect(isWeeklyOff(dn('2027-01-16'), 'alt-sat')).toBe(false);
  expect(isWeeklyOff(dn('2027-01-23'), 'alt-sat')).toBe(true);
  expect(isWeeklyOff(dn('2027-01-30'), 'alt-sat')).toBe(false);
});

test('breaks with no leave: Saturday + Sunday off', () => {
  const p = buildPlan('sat-sun', hols, 0);
  expect(p.baseline.map(b => `${iso(b.start)}..${iso(b.end)}`)).toEqual([
    '2027-03-26..2027-03-28', '2027-04-17..2027-04-19', '2027-05-15..2027-05-17', '2027-10-29..2027-10-31',
  ]);
  expect(p.planned).toEqual([]);
  expect(p.leaveDays).toEqual([]);
});

test('a holiday on a weekly off adds no day, and an added holiday makes a long weekend', () => {
  const p = buildPlan('sat-sun', [...hols, { date: '2027-07-09', name: 'Test day' }], 0);
  expect(p.baseline.some(b => iso(b.start) === '2027-07-09' && iso(b.end) === '2027-07-11')).toBe(true);
  // 15 Aug (Independence Day and Id-e-Milad) is a Sunday: no extra long weekend appears there
  expect(p.baseline.some(b => iso(b.start) <= '2027-08-15' && iso(b.end) >= '2027-08-15')).toBe(false);
});

test('leaves are used only on working days, never more than asked, and every planned break needs a leave', () => {
  for (const style of ['value', 'longest'] as const) for (const w of ['sat-sun', 'sun', 'alt-sat'] as const) for (const L of [1, 3, 5, 12]) {
    const p = buildPlan(w, hols, L, style);
    expect(p.leaveDays.length).toBeLessThanOrEqual(L);
    const holSet = new Set(hols.map(h => dn(h.date)));
    for (const d of p.leaveDays) {
      expect(isWeeklyOff(d, w), `${w} ${iso(d)}`).toBe(false);
      expect(holSet.has(d), iso(d)).toBe(false);
      expect(iso(d) >= `${YEAR}-01-01` && iso(d) <= `${YEAR}-12-31`).toBe(true);
    }
    for (const b of p.planned) { expect(b.leave.length).toBeGreaterThan(0); expect(b.length).toBeGreaterThanOrEqual(3); }
  }
});

test('more leaves never give a shorter longest break; the longest style beats value on the longest break', () => {
  let prev = 0;
  for (const L of [0, 1, 2, 4, 6, 10]) { const p = buildPlan('sat-sun', hols, L, 'longest'); expect(p.longest).toBeGreaterThanOrEqual(prev); prev = p.longest; }
  expect(buildPlan('sat-sun', hols, 4, 'longest').longest).toBeGreaterThan(buildPlan('sat-sun', hols, 4, 'value').longest);
  // 4 leaves make ten days off: 19 to 28 Mar (Holi, Good Friday) ties with 15 to 24 May (Zuha, Buddha Purnima); the earlier one is shown
  expect(buildPlan('sat-sun', hols, 4, 'longest').longest).toBe(10);
});

test('value style spreads leaves into several breaks and bridges a Thursday holiday', () => {
  const p = buildPlan('sat-sun', hols, 4, 'value');
  expect(p.planned.length).toBeGreaterThanOrEqual(3);
  const buddha = p.planned.find(b => b.holidays.some(h => h.name === 'Buddha Purnima'))!;
  expect(iso(buddha.start)).toBe('2027-05-20');
  expect(iso(buddha.end)).toBe('2027-05-23');
  expect(buddha.leave.map(iso)).toEqual(['2027-05-21']);
});

test('ics: valid structure, escaping, all-day dates and long lines are folded', () => {
  const text = toIcs([
    { start: dn('2027-01-26'), end: dn('2027-01-26'), summary: 'Republic Day, India; test', description: 'a\nb' },
    { start: dn('2027-05-20'), end: dn('2027-05-22'), summary: 'Apply for leave ' + 'x'.repeat(120) },
  ], new Date(Date.UTC(2026, 11, 29, 10, 0, 0)));
  expect(text.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  expect(text.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  expect(text).toContain('DTSTART;VALUE=DATE:20270126\r\nDTEND;VALUE=DATE:20270127');
  expect(text).toContain('DTSTART;VALUE=DATE:20270520\r\nDTEND;VALUE=DATE:20270523');
  expect(text).toContain('SUMMARY:Republic Day\\, India\\; test');
  expect(text).toContain('DESCRIPTION:a\\nb');
  expect(text).toContain('DTSTAMP:20261229T100000Z');
  for (const line of text.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  expect(groupDays([dn('2027-05-21'), dn('2027-05-20'), dn('2027-05-24')]).map(([a, b]) => `${iso(a)}..${iso(b)}`)).toEqual(['2027-05-20..2027-05-21', '2027-05-24..2027-05-24']);
});

const URL = '/travel/long-weekend-planner-2027';

test('page: default plan, source link and the Expand icon before Share', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('h1')).toHaveText('Long Weekend & Leave Planner 2027');
  const res = page.locator('.result');
  await expect(res).toContainText('4 long weekends of 3 or more days with no leave');
  await expect(res).toContainText('Fri 26 Mar to Sun 28 Mar');
  await expect(res).toContainText('Good Friday');
  await expect(res).toContainText('Best use of 4 leaves');
  await expect(res).toContainText('Take leave: Fri 21 May');
  const src = page.locator('.lw-src a');
  await expect(src).toHaveAttribute('href', /dopt\.gov\.in\/static\/uploads\/2026\/08\/.+\.pdf$/);
  await expect(page.locator('.lw-src')).toContainText('may differ');
  await expect(page.locator('.tool-bar .tb-expand')).toHaveAttribute('aria-label', 'Expand to full width');
});

test('page: changing weekly off, leaves and style changes the plan', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#t-weekly').selectOption('sun');
  await expect(page.locator('.result')).toContainText('0 long weekends');
  await expect(page.locator('.result')).toContainText('None with this weekly off');
  await page.locator('#t-weekly').selectOption('sat-sun');
  await page.locator('#t-leaves').fill('0');
  await expect(page.locator('.result')).not.toContainText('Best use of');
  await page.locator('#t-leaves').fill('4');
  await page.locator('#t-style').selectOption('longest');
  await expect(page.locator('.result')).toContainText('Fri 19 Mar to Sun 28 Mar');
  await expect(page.locator('.result')).toContainText('10 days off');
});

test('page: untick a holiday, add one, calendar and .ics download', async ({ page }) => {
  await page.goto(URL);
  await page.getByRole('tab', { name: /Holidays/ }).click();
  await expect(page.locator('.lw-hlist input[type=checkbox]')).toHaveCount(17);
  await expect(page.getByRole('tab', { name: 'Holidays (17)' })).toBeVisible();
  await page.locator('.lw-hlist li', { hasText: 'Good Friday' }).locator('input').uncheck();
  await expect(page.getByRole('tab', { name: 'Holidays (16)' })).toBeVisible();
  await page.locator('.lw-add input[type=date]').fill('2027-07-09');
  await page.locator('.lw-add input:not([type=date])').fill('Office foundation day');
  await page.getByRole('button', { name: 'Add holiday' }).click();
  await expect(page.getByRole('tab', { name: 'Holidays (17)' })).toBeVisible();
  await page.getByRole('tab', { name: 'Plan' }).click();
  await expect(page.locator('.result')).toContainText('Fri 9 Jul to Sun 11 Jul');
  await expect(page.locator('.result')).not.toContainText('Fri 26 Mar to Sun 28 Mar');

  // my choices stay after a reload
  await page.reload();
  await page.getByRole('tab', { name: /Holidays/ }).click();
  await expect(page.getByRole('tab', { name: 'Holidays (17)' })).toBeVisible();
  await expect(page.locator('.lw-hlist li', { hasText: 'Good Friday' }).locator('input')).not.toBeChecked();

  await page.getByRole('tab', { name: 'Calendar' }).click();
  await expect(page.locator('.lw-month')).toHaveCount(12);
  await expect(page.locator('.lw-month').first().locator('.lw-d')).toHaveCount(31);
  await expect(page.locator('.lw-d[title^="Tue 26 Jan 2027"]')).toHaveClass(/lw-holiday/);
  await expect(page.locator('.lw-d[title^="Fri 9 Jul 2027"]')).toHaveClass(/lw-holiday/);

  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download .ics' }).click()]);
  expect(dl.suggestedFilename()).toBe('holidays-and-leave-2027.ics');
  const text = (await (await import('node:fs/promises')).readFile(await dl.path()!, 'utf8'));
  expect(text).toContain('SUMMARY:Republic Day');
  expect(text).toContain('SUMMARY:Office foundation day');
  expect(text).not.toContain('SUMMARY:Good Friday');
  expect(text).toContain('SUMMARY:Apply for leave');
});

test('page: offices outside Delhi start with 14 holidays and mark the three optional ones', async ({ page }) => {
  await page.goto(URL);
  await page.getByLabel('Holiday list').selectOption('outside');
  await page.getByRole('tab', { name: /Holidays/ }).click();
  await expect(page.getByRole('tab', { name: 'Holidays (14)' })).toBeVisible();
  for (const n of ['Holi', 'Ram Navami', 'Janmashtami']) await expect(page.locator('.lw-hlist li', { hasText: n }).locator('input')).not.toBeChecked();
  await expect(page.locator('.lw-tag', { hasText: 'optional' })).toHaveCount(3);
  await expect(page.locator('.lw-tag', { hasText: 'moon-sighting' })).toHaveCount(4);
  await page.locator('.lw-hlist li', { hasText: 'Holi' }).locator('input').check();
  await expect(page.getByRole('tab', { name: 'Holidays (15)' })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Holiday list')).toHaveValue('outside');
  await expect(page.getByRole('tab', { name: 'Holidays (15)' })).toBeVisible();
});

test('page: phone width has no sideways scroll in any tab', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto(URL);
  for (const t of ['Plan', 'Calendar', 'Holidays']) {
    await page.getByRole('tab', { name: new RegExp(t) }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), t).toBeLessThanOrEqual(0);
  }
});
