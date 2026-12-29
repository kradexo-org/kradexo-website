import { expect, test } from '@playwright/test';
import { CITIES, choghadiya, hinduMonth, MONTHS, nakshatraAt, panchang, tithiAt, tithiName } from '../lib/panchang';
import { FESTIVALS } from '../lib/festivals';

const delhi = CITIES[0];
const hm = (ms: number) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
const near = (got: string, want: string, slack = 1) => {
  const m = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  expect(Math.abs(m(got) - m(want)), `${got} vs ${want}`).toBeLessThanOrEqual(slack);
};

// Tithi aur nakshatra (sunrise par, Delhi): GrahaGuru ka Dec 2026 panchang. Dec 9 aur 10 dono Pratipada hain.
const REF: [number, string, string][] = [
  [1, 'Krishna Ashtami', 'Magha'], [4, 'Krishna Ekadashi', 'Hasta'], [8, 'Krishna Amavasya', 'Anuradha'], [9, 'Shukla Pratipada', 'Jyeshtha'],
  [10, 'Shukla Pratipada', 'Mula'], [13, 'Shukla Chaturthi', 'Shravana'], [14, 'Shukla Panchami', 'Shravana'], [20, 'Shukla Ekadashi', 'Ashwini'],
  [22, 'Shukla Trayodashi', 'Krittika'], [23, 'Shukla Chaturdashi', 'Rohini'], [24, 'Krishna Pratipada', 'Ardra'], [31, 'Krishna Ashtami', 'Hasta'],
];
test('tithi and nakshatra at sunrise match a published December 2026 panchang', () => {
  for (const [d, tithi, nak] of REF) {
    const r = panchang(delhi, 2026, 12, d);
    expect(`${r.tithi.paksha} ${r.tithi.name}`, `Dec ${d} tithi`).toBe(tithi);
    expect(r.nakshatra.name, `Dec ${d} nakshatra`).toBe(nak);
  }
});

test('Delhi 22 Dec 2026: sunrise, sunset, Rahu Kaal and Choghadiya match Drik Panchang', () => {
  const r = panchang(delhi, 2026, 12, 22);
  near(hm(r.sunrise), '07:10');
  near(hm(r.sunset), '17:29');
  near(hm(r.rahu.start), '14:54');
  near(hm(r.rahu.end), '16:12');
  expect(r.choghadiya.day.map(c => c.name)).toEqual(['Rog', 'Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog']);
  expect(r.choghadiya.night.map(c => c.name)).toEqual(['Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Chal', 'Rog', 'Kaal']);
  near(hm(r.choghadiya.night[3].start), '22:37');
});

test('Rahu Kaal falls in the usual part of the day for every weekday', () => {
  // 6am-6pm ke hisaab se purana jaana-pehchana saarini: Sun 4:30-6, Mon 7:30-9, Tue 3-4:30, Wed 12-1:30, Thu 1:30-3, Fri 10:30-12, Sat 9-10:30
  const part = [8, 2, 7, 5, 6, 4, 3];
  for (let i = 0; i < 7; i++) {
    const r = panchang(delhi, 2026, 12, 20 + i); // 20 Dec 2026 Sunday hai
    expect(r.weekday).toBe(i);
    const seg = (r.sunset - r.sunrise) / 8;
    expect(r.rahu.start).toBeCloseTo(r.sunrise + seg * (part[i] - 1), -2);
    expect(r.rahu.end - r.rahu.start).toBeCloseTo(seg, -2);
  }
});

test('tithi names and boundaries are consistent', () => {
  expect(tithiName(15)).toMatchObject({ name: 'Purnima', paksha: 'Shukla' });
  expect(tithiName(30)).toMatchObject({ name: 'Amavasya', paksha: 'Krishna' });
  expect(tithiName(11)).toMatchObject({ name: 'Ekadashi', paksha: 'Shukla' });
  expect(tithiName(26)).toMatchObject({ name: 'Ekadashi', paksha: 'Krishna' });
  const t = tithiAt(panchang(delhi, 2026, 12, 23).sunrise);
  expect(t.start).toBeLessThan(t.end);
  expect(t.end - t.start).toBeGreaterThan(18 * 3600e3);
  expect(t.end - t.start).toBeLessThan(27 * 3600e3);
  const n = nakshatraAt(panchang(delhi, 2026, 12, 23).sunrise);
  expect(n.end).toBeGreaterThan(panchang(delhi, 2026, 12, 23).sunrise);
});

test('a whole year in every city gives sane, ordered times', () => {
  for (const c of CITIES) {
    for (let m = 1; m <= 12; m++) {
      const r = panchang(c, 2027, m, 15);
      expect(r.sunrise, c.name).toBeLessThan(r.sunset);
      expect(r.sunset, c.name).toBeLessThan(r.nextSunrise);
      const day = r.choghadiya.day, night = r.choghadiya.night;
      expect(day).toHaveLength(8);
      expect(night).toHaveLength(8);
      expect(day[0].start).toBe(r.sunrise);
      expect(night[7].end).toBe(r.nextSunrise);
      expect(r.rahu.start).toBeGreaterThanOrEqual(r.sunrise);
      expect(r.rahu.end).toBeLessThanOrEqual(r.sunset);
    }
  }
  expect(choghadiya(0, 0, 8, 16).day[0].name).toBe('Udveg');
});

for (const [slug, text] of [['aaj-ka-panchang', 'Rahu Kaal'], ['rahu-kaal-today', 'Gulika'], ['choghadiya-today', 'Amrit']] as const) {
  test(`${slug} shows times for another city and date`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`/devotional/${slug}`);
    await page.locator('#t-date').fill('2026-12-22');
    await page.locator('#t-city').selectOption('mumbai');
    await expect(page.locator('.pn .result')).toContainText('मुंबई');
    await expect(page.locator('.pn .result')).toContainText(text);
    await expect(page.locator('.pn .result')).toContainText(/\d{2}:\d{2} (AM|PM)/);
    await page.reload();
    await expect(page.locator('#t-city')).toHaveValue('mumbai'); // shehar yaad rakha
    expect(errors).toEqual([]);
  });
}

// Hindu mahina (purnimanta, Drik Panchang ke mutabik): Dec 2026 Shukla paksha Margashirsha, Krishna paksha Pausha
test('Hindu month names, including the adhika Jyeshtha of 2026', () => {
  const m = (y: number, mo: number, d: number) => { const r = panchang(delhi, y, mo, d); return hinduMonth(r.sunrise, r.tithi.paksha === 'Krishna'); };
  expect(MONTHS[m(2026, 12, 15).purnimanta]).toBe('Margashirsha');
  expect(MONTHS[m(2026, 12, 28).purnimanta]).toBe('Pausha');
  expect(MONTHS[m(2026, 3, 19).purnimanta]).toBe('Chaitra');
  expect(MONTHS[m(2026, 11, 8).purnimanta]).toBe('Kartika'); // Diwali: Krishna Amavasya, purnimanta mein Kartika
  const adh = m(2026, 5, 25);
  expect(adh.adhika).toBe(true);
  expect(MONTHS[adh.amanta]).toBe('Jyeshtha');
  expect(m(2026, 6, 25).adhika).toBe(false);
  expect(m(2027, 5, 25).adhika).toBe(false);
});

test('major festival dates match the published 2026 and 2027 lists', () => {
  const on = (d: string) => (FESTIVALS[d] ?? []).map(x => x[0]);
  expect(on('2026-11-08')).toContain('Diwali');
  expect(on('2026-03-04')).toContain('Holi');
  expect(on('2026-10-20')).toContain('Dussehra');
  expect(on('2026-02-15')).toContain('Maha Shivaratri');
  expect(on('2026-09-14')).toContain('Ganesh Chaturthi');
  expect(on('2026-12-20')).toContain('Mokshada Ekadashi');
  expect(on('2027-03-22')).toContain('Holi');
  expect(on('2027-10-09')).toContain('Dussehra');
});

test('every listed festival falls on a day when its tithi is actually running', () => {
  const names = (d: string) => { const [y, m, dd] = d.split('-').map(Number); const p = panchang(delhi, y, m, dd); const set: string[] = []; let t = tithiAt(p.sunrise); set.push(`${t.paksha} ${t.name}`); for (let i = 0; i < 2 && t.end < p.nextSunrise; i++) { t = tithiAt(t.end + 60000); set.push(`${t.paksha} ${t.name}`); } return set; };
  const want: Record<string, string> = { Purnima: 'Shukla Purnima', Amavasya: 'Krishna Amavasya' };
  let n = 0;
  for (const [d, list] of Object.entries(FESTIVALS)) for (const [en, , kind] of list) {
    if (want[en]) { n++; expect(names(d), `${d} ${en}`).toContain(want[en]); }
    else if (/Ekadashi$/.test(en) && kind === 'v') { n++; expect(names(d).some(x => x.endsWith('Ekadashi')), `${d} ${en}`).toBe(true); }
  }
  expect(n).toBeGreaterThan(80);
});

test('hindu calendar: click a day, see festival and the Rahu Kaal and Choghadiya tabs', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/devotional/hindu-calendar');
  await expect(page.locator('.hc-day').first()).toBeVisible();
  await page.locator('#t-year').selectOption('2027');
  await page.locator('#t-month').selectOption('3');
  await page.locator('.hc-day', { hasText: /^22/ }).first().click();
  await expect(page.locator('.hc .result')).toContainText('होली');
  await page.locator('#t-year').selectOption('2026');
  await page.locator('#t-month').selectOption('11');
  await page.locator('.hc-day', { hasText: /^8/ }).first().click();
  await expect(page.locator('.hc .result')).toContainText('दिवाली');
  await page.getByRole('tab', { name: 'राहु काल' }).click();
  await expect(page.locator('.hc .result')).toContainText('Gulika');
  await page.getByRole('tab', { name: 'चौघड़िया' }).click();
  await expect(page.locator('.hc .result')).toContainText('Amrit');
  await expect(page.locator('.hc-list')).toContainText('धनतेरस');
  expect(errors).toEqual([]);
});

test.describe('vrat pages and rashi calculator', () => {
  test('Ekadashi list has the known dates', async ({ page }) => {
    await page.goto('/devotional/ekadashi-dates');
    const t = await page.locator('.vr').innerText();
    for (const s of ['25 जून 2026', '20 दिसंबर 2026', '14 जून 2027', '10 नवंबर 2027']) expect(t).toContain(s);
    expect(await page.locator('.vr tbody tr').count()).toBe(49);
  });
  test('Purnima and Amavasya lists', async ({ page }) => {
    await page.goto('/devotional/purnima-amavasya-dates');
    const t = await page.locator('.vr').innerText();
    for (const s of ['29 जुलाई 2026', '10 अक्टूबर 2026', '18 जुलाई 2027']) expect(t).toContain(s);
  });
  test('Pradosh and Sankashti lists', async ({ page }) => {
    await page.goto('/devotional/pradosh-sankashti-dates');
    const t = await page.locator('.vr').innerText();
    expect(t).toContain('प्रदोष');
    expect(t).toContain('संकष्टी');
    expect(await page.locator('.vr tbody tr').count()).toBeGreaterThan(60);
  });
  test('rashi: known birth gives the right Moon sign', async ({ page }) => {
    await page.goto('/devotional/rashi-calculator');
    await page.locator('#t-date').fill('2026-12-22');
    await page.locator('#t-time').fill('07:10');
    await expect(page.locator('.rs .result')).toContainText('वृषभ राशि');
    await expect(page.locator('.rs .result')).toContainText('कृत्तिका');
    await page.locator('#t-date').fill('2027-02-14');
    await page.locator('#t-time').fill('12:00');
    await expect(page.locator('.rs .result')).toContainText('वृषभ राशि');
    await page.locator('#t-time').fill('10:00');
    await expect(page.locator('.rs .result')).toContainText('मेष राशि');
  });
});

test('naam rashi: Ram is Tula, Hindi and English names work', async ({ page }) => {
  await page.goto('/devotional/naam-rashi');
  await page.locator('#t-name').fill('Ram');
  await expect(page.locator('.nr .result')).toContainText('तुला राशि');
  await expect(page.locator('.nr .result')).toContainText('चित्रा');
  await page.locator('#t-name').fill('राहुल');
  await expect(page.locator('.nr .result')).toContainText('तुला राशि');
  await page.locator('#t-name').fill('Meera');
  await expect(page.locator('.nr .result')).toContainText('सिंह राशि');
  await page.locator('#t-name').fill('Arjun');
  await expect(page.locator('.nr .result')).toContainText('कृत्तिका');
});

test('hindu calendar: notes that the 2027 government Holi holiday (23 Mar) differs from the panchang date (22 Mar)', async ({ page }) => {
  await page.goto('/devotional/hindu-calendar');
  const note = page.locator('.hc-gov');
  await expect(note).toContainText('23 March');
  await expect(note).toContainText('22 March');
  await expect(note.locator('a[href^="https://dopt.gov.in/static/uploads/2026/08/"]')).toHaveCount(1);
});
