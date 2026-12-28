import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { INSCRIPT, QWERTY, charFor, lessonText, nextKey, score, liveSpeed, untypeable, wrongWords, clusters, buildText, EN_PASSAGES, HI_PASSAGES } from '../lib/typing';

// xkeyboard-config "deva" section, key names to physical key codes
const XKB: Record<string, string> = { TLDE: 'Backquote', AE11: 'Minus', AE12: 'Equal', AD11: 'BracketLeft', AD12: 'BracketRight', BKSL: 'Backslash', AC10: 'Semicolon', AC11: 'Quote', AB08: 'Comma', AB09: 'Period', AB10: 'Slash' };
'1234567890'.split('').forEach((d, i) => (XKB[`AE${String(i + 1).padStart(2, '0')}`] = `Digit${d}`));
'QWERTYUIOP'.split('').forEach((l, i) => (XKB[`AD${String(i + 1).padStart(2, '0')}`] = `Key${l}`));
'ASDFGHJKL'.split('').forEach((l, i) => (XKB[`AC${String(i + 1).padStart(2, '0')}`] = `Key${l}`));
'ZXCVBNM'.split('').forEach((l, i) => (XKB[`AB${String(i + 1).padStart(2, '0')}`] = `Key${l}`));
const NAMED: Record<string, string> = { comma: ',', period: '.', minus: '-', slash: '/', question: '?', backslash: '\\', bar: '|' };
const sym = (s: string) => (/^U[0-9A-Fa-f]{4}$/.test(s) ? String.fromCodePoint(parseInt(s.slice(1), 16)) : NAMED[s] ?? s);

test('InScript letter keys match the published XKB Devanagari map', () => {
  const text = readFileSync('e2e/fixtures/xkb-in-deva.txt', 'utf8');
  let checked = 0;
  for (const m of text.matchAll(/key <(\w+)>\s*\{\s*\[\s*([^\]]+)\]/g)) {
    const code = XKB[m[1]];
    if (!code || code.startsWith('Digit')) continue; // digits and the Shift+3..8 conjunct keys are checked below
    const [lo, hi] = m[2].split(',').map(s => sym(s.trim()));
    expect([INSCRIPT[code][0], INSCRIPT[code][1]], code).toEqual([lo, hi]);
    checked++;
  }
  expect(checked).toBeGreaterThanOrEqual(36);
});

test('InScript digit row matches Microsoft KBDINDEV (Latin digits, conjunct keys on Shift 3 to 8)', () => {
  const cp = (...c: number[]) => String.fromCodePoint(...c);
  expect(INSCRIPT.Digit3[1]).toBe(cp(0x94d, 0x930)); // ्र
  expect(INSCRIPT.Digit4[1]).toBe(cp(0x930, 0x94d)); // र्
  expect(INSCRIPT.Digit5[1]).toBe(cp(0x91c, 0x94d, 0x91e)); // ज्ञ
  expect(INSCRIPT.Digit6[1]).toBe(cp(0x924, 0x94d, 0x930)); // त्र
  expect(INSCRIPT.Digit7[1]).toBe(cp(0x915, 0x94d, 0x937)); // क्ष
  expect(INSCRIPT.Digit8[1]).toBe(cp(0x936, 0x94d, 0x930)); // श्र
  expect(INSCRIPT.Digit1).toEqual(['1', cp(0x90d)]);
  expect(INSCRIPT.Digit2[1]).toBe(cp(0x945));
  expect(INSCRIPT.Backquote).toEqual([cp(0x94a), cp(0x912)]);
  expect(INSCRIPT.Minus[1]).toBe(cp(0x903));
});

// Words with matras, halant, conjuncts, reph, nukta. Typed from the key map, then checked by the page too.
const WORDS = ['हिन्दी', 'कि', 'क्षमा', 'ज्ञान', 'धर्म', 'प्रकाश', 'सत्य', 'कृपा', 'ड़', 'पुस्तक', 'विद्यालय', 'श्रीमान', 'त्रिशूल', 'ऑफ़िस', 'कौन', 'ऊँचा', 'गुरुः'];
const keysFor = (text: string) => {
  const out: { code: string; shift: boolean }[] = [];
  let rest = text;
  while (rest) { const k = nextKey('inscript', rest); if (!k) throw new Error(`no key for ${rest}`); out.push({ code: k.code, shift: k.shift }); rest = rest.slice(k.out.length); }
  return out;
};

test('every sample word can be typed with key presses and comes out identical', () => {
  for (const w of WORDS) {
    const typed = keysFor(w.normalize('NFC')).map(k => charFor('inscript', k.code, k.shift)).join('');
    expect(typed, w).toBe(w.normalize('NFC'));
  }
  // the short i matra comes after the consonant in InScript, and ि is the F key
  expect(keysFor('कि').map(k => k.code)).toEqual(['KeyK', 'KeyF']);
  expect(keysFor('क्ष')).toEqual([{ code: 'Digit7', shift: true }]);
  expect(keysFor('धर्म').map(k => k.code + (k.shift ? '+' : ''))).toEqual(['KeyO+', 'Digit4+', 'KeyC']);
});

test('scoring: gross, net, accuracy and wrong words', () => {
  const target = 'the quick brown fox jumps over the lazy dog today';
  const perfect = score(target, target, 60);
  expect(perfect.gross).toBe(9.8);
  expect(perfect.net).toBe(9.8);
  expect(perfect.accuracy).toBe(100);
  const typed = 'the quick brwn fox jumps ovr the lazy dog today';
  expect(wrongWords(target, typed)).toEqual([{ expected: 'brown', got: 'brwn' }, { expected: 'over', got: 'ovr' }]);
  const s = score(target, typed, 60, typed.length + 3, 5);
  expect(s.net).toBeCloseTo(s.gross - 2, 1);
  expect(s.accuracy).toBeLessThan(100);
  expect(clusters('कि').length).toBe(1);
});

test('passages and lessons are typeable and repeatable', () => {
  for (const p of HI_PASSAGES) expect(untypeable('inscript', p.normalize('NFC')), p.slice(0, 20)).toEqual([]);
  for (const p of EN_PASSAGES) expect(untypeable('en', p), p.slice(0, 20)).toEqual([]);
  for (const id of ['home-left', 'home', 'top', 'bottom', 'all']) {
    expect(untypeable('inscript', lessonText('inscript', id))).toEqual([]);
    expect(untypeable('en', lessonText('en', id))).toEqual([]);
  }
  expect(lessonText('en', 'home', 3)).toBe(lessonText('en', 'home', 3));
  expect(lessonText('en', 'home-left').replace(/ /g, '')).toMatch(/^[asdf]+$/);
  expect(buildText(EN_PASSAGES, 1, 2)).toBe(buildText(EN_PASSAGES, 1, 2));
  expect(QWERTY.KeyA[1]).toBe('A');
});

test('typing Hindi from a normal keyboard in the browser gives 100% on every sample word', async ({ page }) => {
  await page.goto('/career/typing-master');
  await page.getByRole('button', { name: 'हिन्दी (Hindi)' }).click();
  await page.getByRole('button', { name: 'My own text' }).click();
  const text = WORDS.map(w => w.normalize('NFC')).join(' ');
  await page.locator('.fields.wide textarea').fill(text);
  await page.locator('.tm-text').click();
  for (const k of keysFor(text)) {
    if (k.shift) await page.keyboard.down('Shift');
    await page.keyboard.press(k.code);
    if (k.shift) await page.keyboard.up('Shift');
  }
  const res = page.locator('.tm-result');
  await expect(res).toContainText('Accuracy100%');
  await expect(res).toContainText('Wrong words0');
});

test('English test: mistakes are counted, Backspace rules work, history is saved', async ({ page }) => {
  await page.goto('/career/typing-master');
  await page.getByRole('button', { name: 'My own text' }).click();
  await page.locator('.fields.wide textarea').fill('cat sat');
  await page.locator('.tm-text').click();
  await page.keyboard.type('cax');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('t sat');
  const res = page.locator('.tm-result');
  await expect(res).toContainText('Wrong words0');
  await expect(res).toContainText('Accuracy87.5%'); // 7 of 8 key presses were right
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kradexo-typing-history')!).length)).toBe(1);
  // Backspace off: the wrong letter stays
  await page.locator('label:has(span:text-is("Backspace")) select').selectOption('off');
  await page.locator('.tm-text').click();
  await page.keyboard.type('cax');
  await page.keyboard.press('Backspace');
  await page.keyboard.type('t sat');
  await expect(res).toContainText('Wrong words1');
});

test('the keyboard shows the next key and finger, and timed tests offer 1, 2, 5, 10, 15 minutes', async ({ page }) => {
  await page.goto('/career/typing-master');
  expect(await page.locator('.tm-key.next').count()).toBeGreaterThanOrEqual(1);
  await expect(page.locator('.tm-hint')).toContainText('finger');
  await expect(page.locator('label:has(span:text-is("Time")) select')).toHaveText(/1 minute2 minutes5 minutes10 minutes15 minutes/);
  await page.getByRole('button', { name: 'CPCT style' }).click();
  await expect(page.locator('.tm .hint').first()).toContainText('not use the official CPCT scoring');
  await expect(page.locator('.tm-stats')).toContainText('15:00');
});

test('live speed: zero until typing starts, correct keys only, falls on a pause', async ({ page }) => {
  expect(liveSpeed('hello world', '', 30)).toEqual({ net: 0, gross: 0 });
  expect(liveSpeed('hello world', 'xxxxx', 60)).toEqual({ net: 0, gross: 1 }); // all wrong: no net speed
  expect(liveSpeed('hello world', 'hello', 60).net).toBe(1);
  expect(liveSpeed('hello world', 'hello', 120).net).toBeLessThan(liveSpeed('hello world', 'hello', 60).net);

  await page.goto('/career/typing-master');
  const stats = page.locator('.tm-stats');
  await page.locator('.tm-text').click();
  await page.waitForTimeout(2500); // focused but nothing typed
  await expect(stats).toContainText('01:00 time left');
  await expect(stats).toContainText('0 WPM');
  await page.keyboard.press('Shift'); await page.keyboard.press('Control');
  await page.waitForTimeout(500);
  await expect(stats).toContainText('01:00 time left'); // modifier keys do not start the clock
  const num = async () => Number(((await stats.innerText()).match(/(\d+)\s*WPM/) || [])[1]);
  await page.keyboard.type('qqqqqqqqqqqq'); // all wrong
  await expect(stats).toContainText('0 WPM');
  await expect(stats).toContainText('gross');
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.locator('.tm-text').click();
  const first = (await page.locator('.tm-text').innerText()).replace(/\s+/g, ' ').trim().slice(0, 30);
  await page.keyboard.type(first.slice(0, 20), { delay: 20 });
  const fast = await num();
  await page.waitForTimeout(4000); // pause
  expect(await num()).toBeLessThan(fast);
  // changing a setting resets the live numbers
  await page.locator('label:has(span:text-is("Backspace")) select').selectOption('off');
  await expect(stats).toContainText('0 WPM');
  await expect(stats).toContainText('01:00 time left');
});
