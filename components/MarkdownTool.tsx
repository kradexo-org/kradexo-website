'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as M from '@/lib/markdown';

type View = 'split' | 'write' | 'preview';
const DRAFT = 'kx-md-draft';
const MAX_FILE = 5 * 1024 * 1024;

// Starts at ## so the page keeps a single H1
const SAMPLE = `## Project notes

Write **Markdown** on the left and see it on the right. Everything stays in this browser.

### What works

- [x] Tables, task lists and ~~strikethrough~~
- [x] Code with colours
- [ ] Your next idea

| Feature | Shortcut |
| --- | --- |
| Bold | Ctrl/⌘ + B |
| Italic | Ctrl/⌘ + I |
| Link | Ctrl/⌘ + K |

> Tip: drop a \`.md\` file anywhere on the editor to open it.

\`\`\`js
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

\`\`\`mermaid
graph LR
  Write --> Preview --> Export
\`\`\`
`;

const TOOLS: [string, string, string, string?][] = [
  ['bold', 'Bold', 'B', 'b'],
  ['italic', 'Italic', 'I', 'i'],
  ['strike', 'Strikethrough', 'S'],
  ['heading', 'Heading', 'H'],
  ['link', 'Link', '🔗', 'k'],
  ['image', 'Image', '🖼'],
  ['code', 'Inline code', '`'],
  ['codeblock', 'Code block', '{ }'],
  ['quote', 'Quote', '❝'],
  ['ul', 'Bulleted list', '•'],
  ['ol', 'Numbered list', '1.'],
  ['task', 'Task list', '☑'],
  ['table', 'Table', '▦'],
];

let mermaidLoad: Promise<typeof import('mermaid').default> | null = null;

export function MarkdownTool() {
  const [src, setSrc] = useState(SAMPLE);
  const [view, setView] = useState<View>('split');
  const [theme, setTheme] = useState<M.Theme>('github');
  const [note, setNote] = useState('');
  const [ready, setReady] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const syncing = useRef<'editor' | 'preview' | null>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hist = useRef(new M.History());
  const [, setTick] = useState(0);
  const srcRef = useRef(src);
  srcRef.current = src;

  // DOMPurify needs the browser, so the page renders after it loads
  const html = useMemo(() => (ready ? M.render(src) : ''), [src, ready]);
  const count = useMemo(() => M.stats(src), [src]);

  const say = (text: string) => { setNote(text); clearTimeout(noteTimer.current); noteTimer.current = setTimeout(() => setNote(''), 2600); };

  // Draft recovery: the last text comes back after a reload or a closed tab
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT);
      if (saved != null && saved !== SAMPLE) { setSrc(saved); say('Your last draft is back.'); }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => { try { localStorage.setItem(DRAFT, src); } catch {} }, 400);
    return () => clearTimeout(t);
  }, [src, ready]);

  // Mermaid only loads when a diagram is on the page
  useEffect(() => {
    const box = preview.current;
    const nodes = box ? [...box.querySelectorAll<HTMLElement>('pre.mermaid')] : [];
    if (!nodes.length) return;
    let live = true;
    const dark = theme === 'dark';
    mermaidLoad ??= import('mermaid').then(m => m.default);
    mermaidLoad.then(async mermaid => {
      if (!live) return;
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'default' });
      for (const [i, node] of nodes.entries()) {
        try {
          // Keep the source: a theme change re-draws from it, not from the old SVG
          const code = (node.dataset.src ??= node.textContent ?? '');
          const { svg } = await mermaid.render(`kx-mmd-${Date.now()}-${i}`, code);
          if (live && node.isConnected) { node.innerHTML = svg; node.dataset.done = '1'; node.classList.remove('mermaid-bad'); }
        } catch {
          if (live && node.isConnected) node.classList.add('mermaid-bad');
        }
      }
    }).catch(() => {});
    return () => { live = false; };
  }, [html, theme, view]);

  // Proportional scroll sync; the flag stops the two panes chasing each other
  const sync = (from: 'editor' | 'preview') => {
    if (view !== 'split') return;
    if (syncing.current && syncing.current !== from) return;
    const a = from === 'editor' ? editor.current : preview.current;
    const b = from === 'editor' ? preview.current : editor.current;
    if (!a || !b) return;
    syncing.current = from;
    const max = a.scrollHeight - a.clientHeight;
    b.scrollTop = max > 0 ? (a.scrollTop / max) * (b.scrollHeight - b.clientHeight) : 0;
    requestAnimationFrame(() => { syncing.current = null; });
  };

  // Every change goes through here so it can be undone
  const change = (next: string, kind: 'type' | 'edit' = 'edit') => {
    hist.current.record(srcRef.current, next, kind);
    srcRef.current = next;
    setSrc(next);
    setTick(t => t + 1);
  };
  const step = (dir: 'undo' | 'redo') => {
    const snap = dir === 'undo' ? hist.current.undo(srcRef.current) : hist.current.redo(srcRef.current);
    if (!snap) return;
    srcRef.current = snap.value;
    setSrc(snap.value);
    setTick(t => t + 1);
    const el = editor.current;
    if (el && view !== 'preview') requestAnimationFrame(() => { el.focus(); el.setSelectionRange(snap.caret, snap.caret); });
  };

  const act = (kind: string) => {
    const el = editor.current;
    if (!el) return;
    const e = M.apply(kind, el.value, el.selectionStart, el.selectionEnd);
    change(e.value);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(e.start, e.end); });
  };

  const keys = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if ((e.metaKey || e.ctrlKey) && !e.altKey) {
      const k = e.key.toLowerCase();
      // Ctrl/⌘+Z undoes; Ctrl/⌘+Shift+Z and Ctrl+Y redo
      if (k === 'z') { e.preventDefault(); step(e.shiftKey ? 'redo' : 'undo'); return; }
      if (k === 'y' && !e.metaKey) { e.preventDefault(); step('redo'); return; }
      const hit = TOOLS.find(t => t[3] === e.key.toLowerCase());
      if (hit) { e.preventDefault(); act(hit[0]); return; }
    }
    // Tab indents instead of leaving the editor; Esc then Tab still moves focus out
    if (e.key === 'Tab' && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: en, value } = el;
      change(value.slice(0, s) + '  ' + value.slice(en));
      requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2));
    }
  };

  const open = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_FILE) { say('Files up to 5 MB open here; this one is larger.'); return; }
    if (!/\.(md|markdown|mdown|mkd|txt)$/i.test(f.name) && f.type && !f.type.startsWith('text/')) { say('That does not look like a Markdown or text file.'); return; }
    change(await f.text());
    say(`Opened ${f.name}`);
  };

  const download = (name: string, body: string, type: string) => {
    const url = URL.createObjectURL(new Blob([body], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // The exported page uses the rendered diagrams, not their source
  const exportBody = () => preview.current?.innerHTML ?? html;
  const name = () => M.slugify(M.titleOf(src));

  const saveMd = () => { download(`${name()}.md`, src, 'text/markdown;charset=utf-8'); say('Markdown file saved.'); };
  const saveHtml = () => { download(`${name()}.html`, M.page(M.titleOf(src), exportBody(), theme), 'text/html;charset=utf-8'); say('HTML file saved.'); };
  const copyHtml = () => navigator.clipboard?.writeText(exportBody()).then(() => say('HTML copied.'), () => say('Could not copy.'));
  const printPdf = () => {
    const frame = Object.assign(document.createElement('iframe'), { title: 'Print preview' });
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    frame.srcdoc = M.page(M.titleOf(src), exportBody(), theme);
    frame.onload = () => { frame.contentWindow?.focus(); frame.contentWindow?.print(); setTimeout(() => frame.remove(), 1000); };
    document.body.append(frame);
    say('Choose "Save as PDF" in the print window.');
  };
  const clear = () => { change(''); editor.current?.focus(); say('Cleared. Press Ctrl/⌘ + Z to undo.'); };

  const drop = (e: React.DragEvent) => { e.preventDefault(); open(e.dataTransfer.files[0]); };

  return (
    <div className="tool-box md" data-view={view}>
      <style>{M.THEME_CSS}</style>
      <div className="md-top">
        <div className="chips" role="group" aria-label="View">
          <button type="button" className="chip" aria-pressed={view === 'split'} onClick={() => setView('split')}>Split</button>
          <button type="button" className="chip" aria-pressed={view === 'write'} onClick={() => setView('write')}>Write</button>
          <button type="button" className="chip" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>Preview</button>
        </div>
        <label className="md-theme"><span>Preview style</span>
          <select id="md-theme" value={theme} onChange={e => setTheme(e.target.value as M.Theme)}>
            <option value="github">GitHub</option><option value="plain">Plain</option><option value="dark">Dark</option>
          </select>
        </label>
      </div>

      <div className="md-format" role="toolbar" aria-label="Formatting">
        <button type="button" className="md-btn md-undo" title="Undo (Ctrl/⌘ + Z)" aria-label="Undo" disabled={!hist.current.canUndo}
          onMouseDown={e => e.preventDefault()} onClick={() => step('undo')}>↶</button>
        <button type="button" className="md-btn md-redo" title="Redo (Ctrl/⌘ + Shift + Z)" aria-label="Redo" disabled={!hist.current.canRedo}
          onMouseDown={e => e.preventDefault()} onClick={() => step('redo')}>↷</button>
        <span className="md-sep" aria-hidden="true" />
        {TOOLS.map(([kind, label, icon, key]) => (
          <button key={kind} type="button" className={`md-btn md-${kind}`} title={key ? `${label} (Ctrl/⌘ + ${key.toUpperCase()})` : label} aria-label={label}
            disabled={view === 'preview'} onMouseDown={e => e.preventDefault()} onClick={() => act(kind)}>{icon}</button>
        ))}
      </div>

      <div className="md-panes">
        <div className="md-pane md-edit" hidden={view === 'preview'} onDragOver={e => e.preventDefault()} onDrop={drop}>
          <label htmlFor="md-input" className="sr-only">Markdown</label>
          <textarea id="md-input" ref={editor} value={src} spellCheck autoCapitalize="sentences" placeholder="Type or paste Markdown, or drop a .md file here"
            onChange={e => change(e.target.value, 'type')} onKeyDown={keys} onScroll={() => sync('editor')} />
        </div>
        <div className="md-pane md-view" hidden={view === 'write'}>
          <div id="md-preview" ref={preview} className={`result md-body md-${theme}`} aria-label="Preview" aria-live="off" tabIndex={0}
            onScroll={() => sync('preview')} dangerouslySetInnerHTML={{ __html: html || '<p class="md-empty">The preview will appear here.</p>' }} />
        </div>
      </div>

      <div className="md-foot">
        <span className="md-count" aria-live="polite">
          {count.words.toLocaleString()} words · {count.chars.toLocaleString()} characters · {count.minutes ? `${count.minutes} min read` : 'nothing to read yet'}
        </span>
        <span className="md-note" role="status">{note}</span>
      </div>

      <div className="md-actions">
        <button type="button" className="chip" onClick={() => fileInput.current?.click()}>Open .md</button>
        <input ref={fileInput} type="file" accept=".md,.markdown,.mdown,.mkd,.txt,text/markdown,text/plain" hidden onChange={e => { open(e.target.files?.[0]); e.target.value = ''; }} />
        <button type="button" className="chip" onClick={saveMd} disabled={!src}>Save .md</button>
        <button type="button" className="chip" onClick={saveHtml} disabled={!src}>Export HTML</button>
        <button type="button" className="chip" onClick={printPdf} disabled={!src}>Export PDF</button>
        <button type="button" className="chip" onClick={copyHtml} disabled={!src}>Copy HTML</button>
        <span className="md-gap" />
        <button type="button" className="chip" onClick={() => change(SAMPLE)}>Sample</button>
        <button type="button" className="chip" onClick={clear} disabled={!src}>Clear</button>
      </div>
    </div>
  );
}
