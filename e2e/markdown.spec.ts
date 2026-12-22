import { expect, test } from '@playwright/test';
import { apply, caretAt, History, slugify, stats, titleOf } from '../lib/markdown';

test('word count ignores markup and code; reading time rounds up to a minute', () => {
  expect(stats('')).toEqual({ words: 0, chars: 0, minutes: 0 });
  expect(stats('# Hello **big** world\n\n```js\nconst a = 1;\n```\n[a link](https://x.y)').words).toBe(5);
  expect(stats('word '.repeat(450)).minutes).toBe(2);
  expect(stats('नमस्ते दुनिया 👋').chars).toBe(15);
});

test('toolbar edits wrap the selection or insert a placeholder, and toggle line marks', () => {
  expect(apply('bold', 'say hi', 4, 6)).toEqual({ value: 'say **hi**', start: 6, end: 8 });
  expect(apply('italic', '', 0, 0).value).toBe('_italic text_');
  expect(apply('link', 'go', 0, 2)).toEqual({ value: '[go](https://)', start: 5, end: 13 });
  expect(apply('heading', 'Title', 0, 0).value).toBe('## Title');
  expect(apply('heading', '## Title', 0, 0).value).toBe('### Title');
  expect(apply('ul', 'a\nb', 0, 3).value).toBe('- a\n- b');
  expect(apply('ul', '- a\n- b', 0, 7).value).toBe('a\nb');
  expect(apply('ol', 'a\nb', 0, 3).value).toBe('1. a\n2. b');
  expect(apply('task', 'x', 0, 1).value).toBe('- [ ] x');
  expect(apply('codeblock', 'text', 4, 4).value).toBe('text\n\n```js\ncode\n```\n');
});

test('file names come from the first heading', () => {
  expect(titleOf('intro\n\n## My **Notes** ##\n# Later')).toBe('My Notes');
  expect(titleOf('no heading')).toBe('document');
  expect(slugify('My Notes: 2026!')).toBe('my-notes-2026');
});

test('live preview: GFM, highlighting, mermaid, safe HTML, autosave and exports', async ({ page }) => {
  await page.goto('/developer/markdown-previewer');
  await page.evaluate(() => localStorage.removeItem('kx-md-draft'));
  await page.reload();
  const preview = page.locator('#md-preview');
  const input = page.locator('#md-input');
  await expect(preview.locator('h2')).toHaveText('Project notes');
  await expect(preview.locator('table th').first()).toHaveText('Feature');
  await expect(preview.locator('input[type=checkbox]')).toHaveCount(3);
  await expect(preview.locator('del')).toHaveText('strikethrough');
  await expect(preview.locator('.hljs-keyword').first()).toBeVisible();
  await expect(preview.locator('pre.mermaid svg')).toBeVisible();

  await input.fill('# Safe\n<img src=x onerror="window.pwn=1"><a href="javascript:window.pwn=2">x</a><script>window.pwn=3</script>');
  await expect(preview.locator('h1')).toHaveText('Safe');
  expect(await preview.innerHTML()).not.toMatch(/onerror|javascript:|<script/);
  expect(await page.evaluate(() => (window as unknown as { pwn?: number }).pwn ?? null)).toBeNull();

  await input.fill('');
  await input.pressSequentially('hi');
  await input.press('ControlOrMeta+a');
  await input.press('ControlOrMeta+b');
  await expect(input).toHaveValue('**hi**');
  await expect(preview.locator('strong')).toHaveText('hi');
  await expect(page.locator('.md-count')).toContainText('1 words');

  await page.waitForTimeout(600);
  await page.reload();
  await expect(input).toHaveValue('**hi**');

  const [md] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save .md' }).click()]);
  expect(md.suggestedFilename()).toBe('document.md');
  const [html] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export HTML' }).click()]);
  const body = await (await html.createReadStream()).toArray();
  expect(Buffer.concat(body).toString()).toContain('<strong>hi</strong>');

  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(input).toBeHidden();
  await expect(page.getByRole('button', { name: 'Bold' })).toBeDisabled();
});

test('history groups a typing burst, splits on spaces and pauses, and redo is cleared by a new edit', () => {
  const h = new History(200, 1000);
  h.record('', 'h', 'type', 0); h.record('h', 'hi', 'type', 100);
  h.record('hi', 'hi ', 'type', 200); h.record('hi ', 'hi t', 'type', 300);
  h.record('hi t', 'hi th', 'type', 5000);
  expect(h.undo('hi th')).toEqual({ value: 'hi t', caret: 4 });
  expect(h.undo('hi t')).toEqual({ value: 'hi ', caret: 3 });
  expect(h.undo('hi ')).toEqual({ value: '', caret: 0 });
  expect(h.undo('')).toBeNull();
  expect(h.redo('')?.value).toBe('hi ');
  h.record('hi ', '**hi** ', 'edit');
  expect(h.canRedo).toBe(false);
  expect(h.undo('**hi** ')?.value).toBe('hi ');
  expect(caretAt('abc', 'aXbc')).toBe(2);
});

test('undo and redo with buttons and keyboard, including toolbar edits and Clear', async ({ page }) => {
  await page.goto('/developer/markdown-previewer');
  await page.evaluate(() => localStorage.removeItem('kx-md-draft'));
  await page.reload();
  const input = page.locator('#md-input');
  const undo = page.getByRole('button', { name: 'Undo' });
  const redo = page.getByRole('button', { name: 'Redo' });
  await expect(undo).toBeDisabled();

  await page.getByRole('button', { name: 'Clear' }).click();
  await input.pressSequentially('hello world');
  await input.press('ControlOrMeta+a');
  await page.getByRole('button', { name: 'Bold' }).click();
  await expect(input).toHaveValue('**hello world**');

  await input.press('ControlOrMeta+z');
  await expect(input).toHaveValue('hello world');
  await input.press('ControlOrMeta+z');
  await expect(input).toHaveValue('hello ');
  await input.press('ControlOrMeta+Shift+z');
  await expect(input).toHaveValue('hello world');
  await redo.click();
  await expect(input).toHaveValue('**hello world**');
  await expect(redo).toBeDisabled();

  // Clear is undoable, all the way back to the sample
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(input).toHaveValue('');
  await undo.click();
  await expect(input).toHaveValue('**hello world**');
  for (let i = 0; i < 4; i++) await undo.click();
  await expect(input).toHaveValue(/^## Project notes/);
  await expect(undo).toBeDisabled();
  await input.press('Control+y');
  await expect(input).toHaveValue('');
});
