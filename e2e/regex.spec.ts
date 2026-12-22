import { expect, test } from '@playwright/test';
import { code, explain, pieces, PRESETS, translate } from '../lib/regex';

test('explanation covers groups, classes, escapes and quantifiers', () => {
  const t = explain('(?<y>\\d{4})-[^a-z]+?\\b|x*');
  expect(t.map(x => x.text)).toEqual(['(?<y>', '\\d', '{4}', ')', '-', '[^a-z]', '+?', '\\b', '|', 'x', '*']);
  expect(t[0].note).toBe('Start of named group "y"');
  expect(t[1].depth).toBe(1);
  expect(t[2].note).toBe('Repeat the previous part exactly 4 times');
  expect(t[6].note).toBe('Repeat the previous part one or more times, as few as possible');
  expect(explain('abc+').map(x => x.text)).toEqual(['ab', 'c', '+']);
});

test('code export converts named groups and flags per language', () => {
  expect(code('js', 'a/b', 'gi', 'match', '')).toContain('/a\\/b/gi');
  expect(code('python', '(?<y>\\d+)', 'im', 'replace', '$<y>-$1')).toBe("import re\n\nresult = re.sub(r'(?P<y>\\d+)', r'\\g<y>-\\g<1>', text, flags=re.IGNORECASE | re.MULTILINE)");
  expect(code('java', '\\d', 'i', 'split', '')).toBe('Pattern p = Pattern.compile("\\\\d", Pattern.CASE_INSENSITIVE);\nString[] parts = p.split(text);');
});

test('Java and PCRE syntax is converted, and differences are reported', () => {
  const j = translate('(?i)\\A\\p{Alpha}+\\z', 'g', '${y}-$1', 'java');
  expect(j).toMatchObject({ pattern: '(?<![\\s\\S])[a-zA-Z]+(?![\\s\\S])', flags: 'gi', replace: '$<y>-$1', warnings: [] });
  expect(new RegExp(j.pattern, j.flags).test('Hello')).toBe(true);
  const p = translate('(?P<w>[[:digit:]]+)(?P=w) a++ (?>x)', '', '\\1', 'pcre');
  expect(p.pattern).toBe('(?<w>[0-9]+)\\k<w> a+ (?:x)');
  expect(p.replace).toBe('$1');
  expect(p.warnings.join(' ')).toMatch(/Possessive.*Atomic|Atomic.*Possessive/s);
  expect(translate('a # comment\n b', 'x', '', 'java').pattern).toBe('ab');
  expect(translate('(?<=a+)b', '', '', 'pcre').warnings[0]).toMatch(/lookbehind/);
  expect(translate('(?i)x', '', '', 'js').pattern).toBe('(?i)x');
});

test('Kotlin and PHP code use their own escaping and references', () => {
  expect(code('kotlin', '(?<y>\\d+)\\$', 'gi', 'replace', '$<y>', 'js')).toBe('val re = Regex("(?<y>\\\\d+)\\\\\\$", RegexOption.IGNORE_CASE)\nval result = re.replace(text, "\\${y}")');
  expect(code('kotlin', 'a', 'ims', 'split', '', 'js')).toContain('setOf(RegexOption.IGNORE_CASE, RegexOption.MULTILINE, RegexOption.DOT_MATCHES_ALL)');
  expect(code('php', '(?<y>\\d+)/x', 'gi', 'replace', '$<y>', 'js')).toBe("$result = preg_replace('/(?<y>\\\\d+)\\\\/x/i', '${1}', $text);");
  expect(code('java', '(?i)a', '', 'match', '', 'java')).toContain('Pattern.compile("(?i)a")');
});

test('every preset matches its own sample', () => {
  for (const p of PRESETS) expect(new RegExp(p.pattern, p.flags).test(p.sample), p.name).toBe(true);
  expect(pieces('ab12cd', [{ index: 2, end: 4, text: '12', groups: [] }])).toEqual([{ text: 'ab' }, { text: '12', hit: 0 }, { text: 'cd' }]);
});

test('live: matches, groups, replace, split, errors, runaway patterns and links', async ({ page }) => {
  await page.goto('/developer/regex-tester');
  const status = page.locator('#rx-status');
  await expect(status).toContainText('2 matches');
  await expect(page.locator('.rx-matches li').first()).toContainText('1 · year');
  await expect(page.locator('.rx-back mark')).toHaveCount(2);

  await page.locator('#rx-pattern').fill('(\\d+');
  await expect(status).toHaveText('Invalid pattern: Unterminated group');

  await page.locator('#rx-pattern').fill('(a+)+$');
  await page.locator('#rx-text').fill('a'.repeat(40) + '!');
  await expect(status).toContainText('Stopped after 1.5 s', { timeout: 5000 });
  await page.locator('#rx-pattern').fill('(\\w+)@(\\w+)');
  await page.locator('#rx-text').fill('a@b c@d');
  await expect(status).toContainText('2 matches');

  await page.getByRole('button', { name: 'Replace', exact: true }).click();
  await page.locator('#rx-replace').fill('$2:$1');
  await expect(page.locator('#rx-replaced')).toHaveText('b:a d:c');
  await page.getByRole('button', { name: 'Split', exact: true }).click();
  await expect(page.locator('#rx-split li')).toHaveCount(7);

  // Per-line testing, sample tabs and favourites
  await page.getByRole('button', { name: 'Match', exact: true }).click();
  await page.locator('#rx-pattern').fill('^[6-9]\\d{9}$');
  await page.getByLabel('Test each line separately').check();
  await page.locator('#rx-text').fill('9876543210\n12345\n8123456789');
  await expect(status).toContainText('2 of 3 lines match');
  await expect(page.locator('#rx-lines li.no')).toHaveText(/12345/);
  await page.getByRole('button', { name: 'Add a sample text' }).click();
  await expect(page.getByRole('tab', { name: 'Sample 2' })).toHaveAttribute('aria-selected', 'true');
  await page.locator('#rx-text').fill('7000000000');
  await expect(status).toContainText('1 of 1 lines match');
  await page.getByRole('button', { name: '☆ Save pattern' }).click();
  await page.locator('#rx-name').fill('Mobile');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Sample 2' })).toBeVisible();
  await page.locator('.rx-open', { hasText: 'Mobile' }).click();
  await expect(page.locator('#rx-pattern')).toHaveValue('^[6-9]\\d{9}$');

  // Java flavour: inline flag and Kotlin code
  await page.getByRole('button', { name: 'Java / Android' }).click();
  await page.getByLabel('Test each line separately').uncheck();
  await page.locator('#rx-pattern').fill('(?i)hello');
  await page.locator('#rx-text').fill('HELLO hello');
  await expect(status).toContainText('2 matches');
  await page.getByRole('button', { name: 'Kotlin' }).click();
  await expect(page.locator('#rx-snippet')).toHaveText('val re = Regex("(?i)hello")\nre.findAll(text).forEach { m ->\n    println("${m.range.first} ${m.value} ${m.groupValues}")\n}');
  await page.locator('#rx-pattern').fill('a++');
  await expect(page.locator('#rx-warn')).toContainText('Possessive');

  await page.goto('/developer/regex-tester#p=%5Cd%2B&f=gi&m=match&t=a1b22');
  await page.reload();
  await expect(page.locator('#rx-pattern')).toHaveValue('\\d+');
  await expect(page.getByRole('tab', { name: 'Shared' })).toHaveAttribute('aria-selected', 'true');
  await expect(status).toContainText('2 matches');
  await expect(page.getByLabel('i ignore case')).toBeChecked();
});
