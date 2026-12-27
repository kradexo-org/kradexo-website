import { expect, test } from '@playwright/test';

test('tracing worksheet: shapes conjuncts and matras, makes a PDF', async ({ page }) => {
  await page.goto('/kids/hindi-tracing-worksheet-maker');
  await expect(page.locator('h1')).toContainText('Hindi Tracing');
  await expect(page.locator('canvas.pv')).toBeVisible();
  // the browser must join क + ् + ष into one glyph: its width is less than the two parts drawn apart
  const joined = await page.evaluate(async () => {
    await document.fonts.load('400 40px "Noto Sans Devanagari"', 'क्ष');
    const g = document.createElement('canvas').getContext('2d')!; g.font = '400 100px "Noto Sans Devanagari"';
    return { whole: g.measureText('क्ष').width, parts: g.measureText('क').width + g.measureText('ष').width, withMatra: g.measureText('कि').width, plain: g.measureText('क').width };
  });
  expect(joined.whole).toBeLessThan(joined.parts);
  expect(joined.withMatra).toBeGreaterThan(joined.plain);
  // the font is the bundled one, not a system fallback
  expect(await page.evaluate(() => document.fonts.check('400 40px "Noto Sans Devanagari"', 'क'))).toBe(true);
  await page.locator('label:has(span:text-is("What to practise")) select').selectOption('vyanjan');
  await expect(page.getByText('of 5')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download PDF/ }).click()]);
  expect(dl.suggestedFilename()).toBe('hindi-tracing-worksheet.pdf');
  const fs = await import('node:fs');
  const bytes = fs.readFileSync(await dl.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(5);
  const sz = pdf.getPage(0).getSize();
  expect(Math.round(sz.width)).toBe(595); expect(Math.round(sz.height)).toBe(842); // A4 in points
  // empty own list
  await page.locator('label:has(span:text-is("What to practise")) select').selectOption('own');
  await page.locator('textarea').fill('');
  await expect(page.locator('.tool-box [role=alert]')).toBeVisible();
});

test('dumb charades: no repeats, own list, score', async ({ page }) => {
  await page.goto('/games/dumb-charades-generator');
  await page.getByText('Add your own list', { exact: true }).click();
  await page.locator('textarea').fill('Alpha\nBeta\nalpha\nGamma');
  await page.getByLabel('Use only my list').check();
  await page.getByRole('button', { name: 'Start turn' }).click();
  await page.getByRole('button', { name: /Tap to show/ }).click();
  const seen: string[] = [await page.locator('.cg-title').innerText()];
  for (let i = 0; i < 2; i++) { await page.getByRole('button', { name: /Guessed/ }).click(); await page.getByRole('button', { name: /Tap to show/ }).click(); seen.push(await page.locator('.cg-title').innerText()); }
  expect(new Set(seen.map(s => s.toLowerCase())).size).toBe(3);
  await expect(page.locator('.cg-score b').first()).toHaveText('2');
  await page.getByRole('button', { name: /Guessed/ }).click(); // list is empty now
  await expect(page.getByText('All titles have been used')).toBeVisible();
});

test('price tags: parse, save line, errors, and nothing overflows in any layout', async ({ page }) => {
  await page.goto('/business/price-tag-maker');
  await expect(page.locator('.pv-sheet .tag')).toHaveCount(6);
  await expect(page.locator('.pv-sheet')).toContainText('You save ₹51 (8%)');
  await expect(page.locator('.pv-sheet s').first()).toHaveText('₹650');
  await expect(page.locator('.pv-sheet .pr').first()).toHaveText('₹599');
  await expect(page.locator('.pv-sheet .bc svg')).toHaveCount(4); // rice x3 and steel bottle x1; the oil has no barcode
  await page.locator('textarea').fill('Sugar, 50, 60\nLong name '.concat('x'.repeat(10), ' Tata Salt Vacuum Evaporated Iodised 1 kg pack, 28, 25, 8901234567890\n,5,5\nBad, abc, 4'));
  await expect(page.locator('.tool-box [role=alert]')).toContainText('higher than the MRP');
  await expect(page.locator('.tool-box [role=alert]')).toContainText('item name is empty');
  await expect(page.locator('.tool-box [role=alert]')).toContainText('not a price');
  for (let i = 0; i < 4; i++) {
    await page.locator('label:has(span:text-is("Tags on an A4 sheet")) select').selectOption(String(i));
    const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.pv-sheet .tag')].filter(t => t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1).length);
    expect(bad, `layout ${i} overflow`).toBe(0);
  }
});

import { omrCss, omrHtml, paginate, type OmrOpts } from '../lib/omr';
test('OMR sheet: rows never split, numbering continuous, roll grid complete', async ({ page }) => {
  for (const o of [
    { questions: 200, options: 5, cols: 1, title: 'T', fields: true, rollDigits: 10, setCode: true, numbering: 'abc' },
    { questions: 100, options: 4, cols: 3, title: '', fields: false, rollDigits: 0, setCode: false, numbering: '1234' },
    { questions: 7, options: 4, cols: 5, title: 'x', fields: true, rollDigits: 6, setCode: false, numbering: 'abc' },
  ] as OmrOpts[]) {
    await page.setContent(`<style>*{box-sizing:border-box}body{margin:0}${omrCss()}</style>${omrHtml(o).join('')}`);
    const r = await page.evaluate(() => {
      const mm = (n: number) => n * 96 / 25.4;
      const pages = [...document.querySelectorAll<HTMLElement>('.page')];
      let outside = 0; const nums: number[] = [];
      pages.forEach(p => {
        const pb = p.getBoundingClientRect();
        p.querySelectorAll<HTMLElement>('.q, .rc, .rg, .flds, .top').forEach(q => {
          const b = q.getBoundingClientRect();
          if (b.bottom > pb.bottom - mm(12) + 1 || b.top < pb.top + mm(12) - 1 || b.right > pb.right - mm(12) + 1) outside++;
        });
        p.querySelectorAll('.q em').forEach(e => nums.push(Number(e.textContent)));
      });
      const bubbles = document.querySelectorAll('.q:first-child .b, .q .b').length;
      return { pages: pages.length, outside, nums, bubbles, roll: document.querySelectorAll('.rc').length, rollBubbles: document.querySelectorAll('.rc .b').length, pageH: pages[0].getBoundingClientRect().height };
    });
    expect(r.outside, JSON.stringify(o)).toBe(0);
    expect(r.nums).toEqual(Array.from({ length: o.questions }, (_, i) => i + 1));
    expect(r.pages).toBe(paginate(o).length);
    expect(r.bubbles).toBe(o.questions * o.options);
    expect(r.roll).toBe(o.rollDigits); expect(r.rollBubbles).toBe(o.rollDigits * 10);
    expect(Math.round(r.pageH)).toBe(Math.round(297 * 96 / 25.4));
  }
});

test('tanpura: silent until clicked; plays Sa and Pa at the right pitch; retunes; stops', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __ctx: AudioContext[]; __an: AnalyserNode[] };
    w.__ctx = []; w.__an = [];
    const Orig = window.AudioContext;
    // @ts-expect-error test hook
    window.AudioContext = function (...a: unknown[]) { const c = new Orig(...(a as [])); w.__ctx.push(c); const an = c.createAnalyser(); an.fftSize = 32768; an.smoothingTimeConstant = 0; w.__an.push(an); return c; };
    window.AudioContext.prototype = Orig.prototype;
    const conn = AudioNode.prototype.connect;
    // @ts-expect-error test hook
    AudioNode.prototype.connect = function (d: AudioNode, ...r: unknown[]) { if (d instanceof AudioDestinationNode) { const i = w.__ctx.indexOf(d.context as AudioContext); if (i >= 0) conn.call(this, w.__an[i]); } return conn.call(this, d, ...r); };
  });
  await page.goto('/devotional/online-tanpura');
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as unknown as { __ctx: unknown[] }).__ctx.length)).toBe(0); // nothing before the click
  await page.getByRole('button', { name: 'Play tanpura' }).click();
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  const peaks = async () => page.evaluate(async () => {
    const w = window as unknown as { __ctx: AudioContext[]; __an: AnalyserNode[] };
    const an = w.__an[w.__an.length - 1], c = w.__ctx[w.__ctx.length - 1];
    const FR = [130.81, 98.0, 116, 146.83, 110.0];
    const best = FR.map(() => -Infinity); let floor = 0;
    for (let k = 0; k < 24; k++) { // watch for 6 seconds: every string is plucked in that time, so keep the loudest reading of each pitch
      await new Promise(r => setTimeout(r, 250));
      const d = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(d);
      FR.forEach((f, i) => { const i0 = Math.round(f / (c.sampleRate / an.fftSize)); for (let j = i0 - 3; j <= i0 + 3; j++) best[i] = Math.max(best[i], d[j]); });
      floor = [...d].sort((x, y) => x - y)[Math.floor(d.length / 2)];
    }
    return { state: c.state, floor, sa: best[0], pa: best[1], off: best[2], d: best[3], dpa: best[4] };
  });
  const p = await peaks();
  expect(p.state).toBe('running');
  expect(p.sa).toBeGreaterThan(p.floor + 30); expect(p.pa).toBeGreaterThan(p.floor + 30);
  expect(p.sa).toBeGreaterThan(p.off + 20); expect(p.pa).toBeGreaterThan(p.off + 20); // energy sits on Sa and Pa, not between them
  // change the key to D: Sa 146.83, Pa 110.0
  await page.getByRole('button', { name: 'D', exact: true }).click();
  const q = await peaks();
  expect(q.d).toBeGreaterThan(q.floor + 30); expect(q.dpa).toBeGreaterThan(q.floor + 30);
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByRole('button', { name: 'Play tanpura' })).toBeVisible();
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => (window as unknown as { __ctx: AudioContext[] }).__ctx[0].state)).toBe('closed');
});

import { DEFAULT, paperCss, paperHtml, parseQuestions, totals } from '../lib/paper';
test('question paper: marks total, attempt-any, answer key, no split questions, drafts', async ({ page }) => {
  const t = totals(DEFAULT);
  expect(t.per.map(x => x.marks)).toEqual([2, 4, 5]); expect(t.total).toBe(11); // 2x1, 2x2, attempt 1 of 2 x5
  const q = parseQuestions(DEFAULT.sections[0]);
  expect(q[0].options).toEqual(['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen']); expect(q[0].answer).toBe('b');
  expect(parseQuestions(DEFAULT.sections[1])[0].answer).toBe('Sun and a lamp');
  const html = paperHtml({ ...DEFAULT, lang: 'hi' });
  expect(html).toContain('खंड A'); expect(html).toContain('उत्तर कुंजी'); expect(html).toContain('पूर्णांक: 11');
  // long paper: no question is cut by a page boundary
  const long = { ...DEFAULT, sections: [{ ...DEFAULT.sections[0], text: Array.from({ length: 60 }, (_, i) => `Question ${i + 1}? | a | b | c | d`).join('\n') }] };
  await page.setContent(`<style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0}${paperCss()}</style>${paperHtml(long)}`);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf), useSystemFonts: true }).promise;
  expect(doc.numPages).toBeGreaterThan(2);
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) pages.push((await (await doc.getPage(i)).getTextContent()).items.map(x => ('str' in x ? x.str : '')).join(' '));
  // every question must have its question text and its (d) option on the same page
  for (let n = 1; n <= 60; n++) {
    const withQ = pages.filter(t => t.includes(`Question ${n}?`));
    expect(withQ.length, `question ${n} appears once`).toBe(1);
  }
  const starts = pages.map(t => [...t.matchAll(/Question (\d+)\?/g)].length);
  for (const t of pages) { const q = [...t.matchAll(/Question (\d+)\?/g)].length, d = [...t.matchAll(/\(d\) d/g)].length; expect(d).toBe(q); }
  expect(starts.reduce((x, y) => x + y, 0)).toBe(60);
  // UI: mismatch warning and drafts
  await page.goto('/career/question-paper-maker');
  await expect(page.getByText('Total marks: 11')).toBeVisible();
  await page.locator('label:has(span:has-text("Maximum marks")) input').fill('50');
  await expect(page.locator('.tool-box [role=alert]')).toContainText('add up to 11, but Maximum marks says 50');
  await page.locator('label:has(span:has-text("Attempt any")) input').nth(2).fill('0');
  await expect(page.getByText('Total marks: 16')).toBeVisible();
  await page.getByText('Saved drafts').click();
  await page.getByLabel('Draft name').fill('Term 1');
  await page.getByRole('button', { name: 'Save this paper' }).click();
  await expect(page.getByText('Saved "Term 1"')).toBeVisible();
  await page.reload();
  await page.getByText('Saved drafts').click();
  await expect(page.getByText('Term 1')).toBeVisible();
  await expect(page.getByText('Total marks: 16')).toBeVisible(); // the paper itself is restored too
});

test('OMR sheet printed to PDF: page count matches and every bubble row is on one page', async ({ page }) => {
  const o: OmrOpts = { questions: 120, options: 4, cols: 2, title: 'Mock', fields: true, rollDigits: 8, setCode: true, numbering: 'abc' };
  await page.setContent(`<style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0}${omrCss()}</style>${omrHtml(o).join('')}`);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf), useSystemFonts: true }).promise;
  expect(doc.numPages).toBe(paginate(o).length);
  const seen: number[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const items = (await (await doc.getPage(i)).getTextContent()).items.map(x => ('str' in x ? x.str : ''));
    // on each page, count the "A" bubbles and "D" bubbles: they must be equal (a row is never cut)
    const a = items.filter(s => s === 'A').length, d = items.filter(s => s === 'D').length;
    expect(a - (i === 1 ? 1 : 0)).toBe(d - (i === 1 ? 1 : 0)); // the set row on page 1 adds one A and one D
    seen.push(d);
  }
  expect(seen.reduce((x, y) => x + y, 0)).toBe(120 + 1);
});

import { SAMPLE as TREE, children as kids, importJson, layout as treeLayout, treeSvg, type Person } from '../lib/familytree';
test('family tree: layout has no overlaps, children centred; JSON round trip and bad files', () => {
  const big: Person[] = [{ ...TREE[0], id: 'r', parent: '' }];
  for (let i = 0; i < 40; i++) big.push({ ...TREE[1], id: 'k' + i, name: 'Kid ' + i, parent: i < 8 ? 'r' : 'k' + (i % 8), spouse: i % 3 ? 'Sp' + i : '' });
  const L = treeLayout(big);
  for (const gen of new Set(L.boxes.map(b => b.gen))) {
    const row = L.boxes.filter(b => b.gen === gen).sort((a, b) => a.x - b.x);
    for (let i = 1; i < row.length; i++) expect(row[i].x, `gen ${gen}`).toBeGreaterThanOrEqual(row[i - 1].x + row[i - 1].w);
  }
  expect(Math.min(...L.boxes.map(b => b.x))).toBeGreaterThanOrEqual(0);
  expect(Math.max(...L.boxes.map(b => b.x + b.w))).toBeLessThanOrEqual(L.width);
  expect(L.generations).toBe(3);
  // a single child sits centred under its parent couple
  const one = treeLayout([{ ...TREE[0] }, { ...TREE[3], parent: 'a' }]);
  const couple = one.boxes.filter(b => b.id === 'a'), child = one.boxes.find(b => b.id === 'd')!;
  expect(Math.round(child.x + child.w / 2)).toBe(Math.round((couple[0].x + couple[1].x + couple[1].w) / 2));
  const svg = treeSvg([{ ...TREE[0], name: 'दादा जी', spouse: 'दादी जी' }], 'hi', 'हमारा परिवार').svg;
  expect(svg).toContain('दादा जी'); expect(svg).toContain('पीढ़ी 1'); expect(svg).toContain('वंशावली');
  // export, import
  const back = importJson(JSON.stringify({ people: TREE }));
  expect(back).toEqual(TREE);
  expect(typeof importJson('nope')).toBe('string'); expect(typeof importJson('{"people":[]}')).toBe('string'); expect(typeof importJson('[{"x":1}]')).toBe('string');
  const loop = importJson(JSON.stringify([{ ...TREE[0], id: 'x', parent: 'y' }, { ...TREE[1], id: 'y', parent: 'x' }])) as Person[];
  expect(loop.filter(p => !p.parent).length).toBe(1); // the loop is cut so that the tree can be drawn
  expect(kids(TREE, 'a').length).toBe(2);
});

test('family tree page: add a child, edit, remove with confirmation, save and reload', async ({ page }) => {
  await page.goto('/events/family-tree-maker');
  await expect(page.locator('.ft-pv svg')).toBeVisible();
  const before = await page.locator('.ft-pv svg rect').count();
  await page.getByRole('button', { name: 'Add a child' }).click(); // Papa is selected in the example
  await page.locator('label:has(span:text-is("Name")) input').fill('नया बच्चा');
  await expect(page.locator('.ft-pv svg')).toContainText('नया बच्चा');
  expect(await page.locator('.ft-pv svg rect').count()).toBe(before + 2 - 1); // the page background rect is not counted twice: one more box
  await page.reload();
  await expect(page.locator('.ft-pv svg')).toContainText('नया बच्चा'); // saved in the browser
  await page.getByRole('button', { name: /^Dada ji/ }).click();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByRole('button', { name: /Yes, remove 6 people/ })).toBeVisible();
  await page.getByRole('button', { name: /Yes, remove 6 people/ }).click();
  await expect(page.getByText('Removed 6 people.')).toBeVisible();
});
