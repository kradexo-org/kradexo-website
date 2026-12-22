// Markdown to safe HTML: GitHub-flavoured (tables, task lists, strikethrough), highlighted code, mermaid blocks left for the browser.
import { Marked } from 'marked';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/common';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const md = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }) {
      const name = (lang ?? '').trim().split(/\s+/)[0].toLowerCase();
      if (name === 'mermaid') return `<pre class="mermaid">${esc(text)}</pre>\n`;
      const known = name && hljs.getLanguage(name);
      const body = known ? hljs.highlight(text, { language: name, ignoreIllegals: true }).value : esc(text);
      return `<pre><code class="hljs${known ? ' language-' + esc(name) : ''}">${body}</code></pre>\n`;
    },
  },
});

/** Markdown source to sanitized HTML. Scripts, event handlers and javascript: links are removed. */
export function render(src: string): string {
  const html = md.parse(src, { async: false }) as string;
  return DOMPurify.sanitize(html, { ADD_ATTR: ['target'], FORBID_TAGS: ['style', 'form'] });
}

export type Stats = { words: number; chars: number; minutes: number };

/** Counts on the text people read, so markup symbols and code fences don't inflate the words. */
export function stats(src: string): Stats {
  const plain = src
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|\-]+/g, ' ');
  const words = (plain.match(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu) ?? []).length;
  return { words, chars: [...src].length, minutes: words ? Math.max(1, Math.round(words / 200)) : 0 };
}

export type Theme = 'github' | 'plain' | 'dark';

// The same look the preview has, so an exported page or PDF matches what was on screen
export const THEME_CSS = `
.md-body{font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1f2328;background:#fff;word-wrap:break-word}
.md-body>*:first-child{margin-top:0}
.md-body h1,.md-body h2,.md-body h3,.md-body h4,.md-body h5,.md-body h6{margin:1.4em 0 .6em;font-weight:600;line-height:1.25}
.md-body h1{font-size:2em;padding-bottom:.3em;border-bottom:1px solid #d1d9e0}
.md-body h2{font-size:1.5em;padding-bottom:.3em;border-bottom:1px solid #d1d9e0}
.md-body h3{font-size:1.25em}
.md-body p,.md-body ul,.md-body ol,.md-body blockquote,.md-body table,.md-body pre{margin:0 0 1em}
.md-body ul,.md-body ol{padding-left:2em}
.md-body li+li{margin-top:.25em}
.md-body li:has(>input[type=checkbox]){list-style:none;margin-left:-1.4em}
.md-body li>input[type=checkbox]{margin:0 .4em 0 0;vertical-align:middle}
.md-body a{color:#0969da;text-decoration:underline}
.md-body blockquote{padding:0 1em;color:#59636e;border-left:.25em solid #d1d9e0}
.md-body code{font:85% ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:rgba(129,139,152,.12);padding:.2em .4em;border-radius:6px}
.md-body pre{background:#f6f8fa;padding:14px 16px;border-radius:8px;overflow:auto;line-height:1.45}
.md-body pre code{background:none;padding:0;font-size:85%}
.md-body pre.mermaid{background:none;text-align:center}
.md-body table{border-collapse:collapse;display:block;width:max-content;max-width:100%;overflow:auto}
.md-body th,.md-body td{border:1px solid #d1d9e0;padding:6px 13px}
.md-body th{font-weight:600;background:#f6f8fa}
.md-body img{max-width:100%}
.md-body hr{border:0;border-top:1px solid #d1d9e0;margin:1.5em 0}
.md-body del{color:#59636e}
.hljs-comment,.hljs-quote{color:#6e7781;font-style:italic}
.hljs-keyword,.hljs-selector-tag,.hljs-type{color:#cf222e}
.hljs-string,.hljs-attr,.hljs-template-tag{color:#0a3069}
.hljs-number,.hljs-literal,.hljs-built_in{color:#0550ae}
.hljs-title,.hljs-section,.hljs-function .hljs-title{color:#8250df}
.hljs-variable,.hljs-params,.hljs-name,.hljs-tag{color:#116329}
.hljs-meta{color:#953800}
.md-body.md-plain{font-family:Georgia,"Times New Roman",serif;color:#222}
.md-body.md-plain h1,.md-body.md-plain h2{border:0}
.md-body.md-plain pre{background:#f4f4f4}
.md-body.md-dark{color:#e6edf3;background:#0d1117}
.md-body.md-dark h1,.md-body.md-dark h2,.md-body.md-dark hr,.md-body.md-dark th,.md-body.md-dark td{border-color:#3d444d}
.md-body.md-dark a{color:#4493f8}
.md-body.md-dark blockquote,.md-body.md-dark del{color:#9198a1;border-color:#3d444d}
.md-body.md-dark pre,.md-body.md-dark th{background:#161b22}
.md-body.md-dark code{background:rgba(101,108,118,.3)}
.md-dark .hljs-comment,.md-dark .hljs-quote{color:#8b949e}
.md-dark .hljs-keyword,.md-dark .hljs-selector-tag,.md-dark .hljs-type{color:#ff7b72}
.md-dark .hljs-string,.md-dark .hljs-attr,.md-dark .hljs-template-tag{color:#a5d6ff}
.md-dark .hljs-number,.md-dark .hljs-literal,.md-dark .hljs-built_in{color:#79c0ff}
.md-dark .hljs-title,.md-dark .hljs-section{color:#d2a8ff}
.md-dark .hljs-variable,.md-dark .hljs-params,.md-dark .hljs-name,.md-dark .hljs-tag{color:#7ee787}
.md-dark .hljs-meta{color:#ffa657}
`;

/** A complete HTML page for download or printing. */
export function page(title: string, body: string, theme: Theme): string {
  const bg = theme === 'dark' ? '#0d1117' : '#fff';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>html{background:${bg}}body{margin:0}.md-body{max-width:860px;margin:0 auto;padding:40px 24px}@media print{.md-body{padding:0}}${THEME_CSS}</style>
</head><body><article class="md-body md-${theme}">
${body}
</article></body></html>
`;
}

/** First heading, for file names and the exported page title. */
export function titleOf(src: string): string {
  const m = src.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/m);
  return (m?.[1] ?? 'document').replace(/[*_`[\]]/g, '').trim() || 'document';
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document';

export type Edit = { value: string; start: number; end: number };

/** Toolbar actions on the textarea's text and selection. */
export function apply(kind: string, value: string, start: number, end: number): Edit {
  const sel = value.slice(start, end);
  const wrap = (l: string, r: string, fallback: string): Edit => {
    const inner = sel || fallback;
    const out = value.slice(0, start) + l + inner + r + value.slice(end);
    return { value: out, start: start + l.length, end: start + l.length + inner.length };
  };
  // Line actions touch every line the selection covers
  const lines = (fn: (line: string, i: number) => string): Edit => {
    const a = value.lastIndexOf('\n', start - 1) + 1;
    const nl = value.indexOf('\n', end > start && value[end - 1] === '\n' ? end - 1 : end);
    const b = nl === -1 ? value.length : nl;
    const done = value.slice(a, b).split('\n').map(fn).join('\n');
    return { value: value.slice(0, a) + done + value.slice(b), start: a, end: a + done.length };
  };
  const block = (text: string, pick: [number, number]): Edit => {
    const before = start > 0 && value[start - 1] !== '\n' ? '\n\n' : '';
    const out = value.slice(0, start) + before + text + value.slice(end);
    const at = start + before.length;
    return { value: out, start: at + pick[0], end: at + pick[1] };
  };
  switch (kind) {
    case 'bold': return wrap('**', '**', 'bold text');
    case 'italic': return wrap('_', '_', 'italic text');
    case 'strike': return wrap('~~', '~~', 'struck text');
    case 'code': return wrap('`', '`', 'code');
    case 'link': {
      const label = sel || 'link text';
      const out = value.slice(0, start) + `[${label}](https://)` + value.slice(end);
      const at = start + label.length + 3;
      return { value: out, start: at, end: at + 8 };
    }
    case 'image': {
      const alt = sel || 'alt text';
      const out = value.slice(0, start) + `![${alt}](https://)` + value.slice(end);
      const at = start + alt.length + 4;
      return { value: out, start: at, end: at + 8 };
    }
    case 'heading': return lines(l => { const m = l.match(/^(#{1,6})\s+/); if (!m) return '## ' + l; return m[1].length >= 6 ? l.slice(m[0].length) : '#' + l; });
    case 'quote': return lines(l => (l.startsWith('> ') ? l.slice(2) : '> ' + l));
    case 'ul': return lines(l => (/^\s*[-*+]\s/.test(l) ? l.replace(/^(\s*)[-*+]\s/, '$1') : '- ' + l));
    case 'ol': return lines((l, i) => (/^\s*\d+\.\s/.test(l) ? l.replace(/^(\s*)\d+\.\s/, '$1') : `${i + 1}. ` + l));
    case 'task': return lines(l => (/^\s*- \[[ xX]\]\s/.test(l) ? l.replace(/^(\s*)- \[[ xX]\]\s/, '$1') : '- [ ] ' + l));
    case 'codeblock': { const body = sel || 'code'; return block('```js\n' + body + '\n```\n', [6, 6 + body.length]); }
    case 'table': return block('| Column | Column |\n| --- | --- |\n| Cell | Cell |\n', [2, 8]);
    default: return { value, start, end };
  }
}

export type Snap = { value: string; caret: number };

/**
 * Undo and redo for the editor. The browser's own undo is lost whenever React sets the text
 * (toolbar buttons, Tab, opening a file), so every change goes through here instead.
 * Typing within a short pause is grouped into one step, like a normal text editor.
 */
export class History {
  private past: Snap[] = [];
  private future: Snap[] = [];
  private lastType = 0;
  constructor(private limit = 200, private window = 1000) {}

  /** Call with the text as it was before a change. */
  record(before: string, after: string, kind: 'type' | 'edit', now = Date.now()) {
    if (before === after) return;
    // Each word (with its trailing space) is one step, like a text editor; a pause or paste also starts a new one
    const c = caretAt(before, after);
    const newWord = after.length > before.length && /\S/.test(after[c - 1] ?? '') && /\s/.test(after[c - 2] ?? '');
    const burst = kind === 'type' && now - this.lastType < this.window && Math.abs(after.length - before.length) === 1 && !newWord;
    if (!burst || !this.past.length) {
      this.past.push({ value: before, caret: caretAt(after, before) });
      if (this.past.length > this.limit) this.past.shift();
    }
    this.lastType = kind === 'type' ? now : 0;
    this.future = [];
  }

  undo(current: string): Snap | null {
    const prev = this.past.pop();
    if (!prev) return null;
    this.future.push({ value: current, caret: caretAt(prev.value, current) });
    this.lastType = 0;
    return prev;
  }

  redo(current: string): Snap | null {
    const next = this.future.pop();
    if (!next) return null;
    this.past.push({ value: current, caret: caretAt(next.value, current) });
    this.lastType = 0;
    return next;
  }

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
  reset() { this.past = []; this.future = []; this.lastType = 0; }
}

/** Where the caret belongs in `to` after a change from `from`: the end of the part that differs. */
export function caretAt(from: string, to: string): number {
  let p = 0;
  const max = Math.min(from.length, to.length);
  while (p < max && from[p] === to[p]) p++;
  let s = 0;
  while (s < max - p && from[from.length - 1 - s] === to[to.length - 1 - s]) s++;
  return to.length - s;
}
