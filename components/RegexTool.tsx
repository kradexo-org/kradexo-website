'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as R from '@/lib/regex';

const START = R.PRESETS[4];
const CHEATS: [string, string][] = [
  ['.', 'any character'], ['\\d \\w \\s', 'digit, word, space'], ['\\D \\W \\S', 'not digit, word, space'], ['[abc]', 'a, b or c'], ['[^abc]', 'not a, b or c'],
  ['[a-z]', 'a to z'], ['^ $', 'start, end'], ['\\b', 'word boundary'], ['* + ?', '0+, 1+, 0 or 1'], ['{2,5}', '2 to 5 times'], ['*? +?', 'as few as possible'],
  ['(…)', 'capture group'], ['(?<name>…)', 'named group'], ['(?:…)', 'group, no capture'], ['a|b', 'a or b'], ['(?=…) (?!…)', 'followed / not followed by'],
  ['(?<=…) (?<!…)', 'preceded / not preceded by'], ['\\1 \\k<name>', 'same text as a group'], ['$1 $<name>', 'group in replacement (JS)'], ['$&', 'whole match in replacement'],
  ['${name}', 'group in replacement (Java)'], ['(?P<name>…)', 'named group (PCRE, Python)'], ['(?i)', 'inline flag (Java, PCRE)'], ['\\A \\z', 'start, end of all text (Java, PCRE)'],
];
type Set_ = { name: string; text: string };
const FLAVOR_FLAGS: Record<R.Flavor, string> = { js: 'gimsuy', java: 'gimsux', pcre: 'gimsux' };
const MORE_FLAGS: [string, string, string][] = [['x', 'extended', 'Ignore spaces and # comments in the pattern']];

const load = <T,>(key: string, fallback: T): T => { try { const v = JSON.parse(localStorage.getItem(key) ?? 'null'); return v ?? fallback; } catch { return fallback; } };
const store = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };

// Links carry the pattern in the hash, so nothing reaches a server log
const readHash = () => {
  try {
    const q = new URLSearchParams(location.hash.slice(1));
    if (!q.has('p')) return null;
    return { pattern: q.get('p') ?? '', flags: q.get('f') ?? 'g', text: q.get('t'), replace: q.get('r') ?? '', mode: (q.get('m') as R.Mode) || 'match', flavor: (q.get('v') as R.Flavor) || 'js' };
  } catch { return null; }
};

export function RegexTool() {
  const [pattern, setPattern] = useState(START.pattern);
  const [flags, setFlags] = useState(START.flags);
  const [flavor, setFlavor] = useState<R.Flavor>('js');
  const [sets, setSets] = useState<Set_[]>([{ name: 'Sample 1', text: START.sample }]);
  const [cur, setCur] = useState(0);
  const [replace, setReplace] = useState('$<day>/$<month>/$<year>');
  const [mode, setMode] = useState<R.Mode>('match');
  const [byLine, setByLine] = useState(false);
  const [res, setRes] = useState<R.Outcome | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [lang, setLang] = useState<R.Lang>('js');
  const [saved, setSaved] = useState<R.Saved[]>([]);
  const [note, setNote] = useState('');
  const [ready, setReady] = useState(false);
  const [naming, setNaming] = useState<string | null>(null);
  const runner = useRef<R.Runner | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const text = sets[cur]?.text ?? '';
  const setText = (t: string) => setSets(o => o.map((s, i) => (i === cur ? { ...s, text: t } : s)));
  const say = (t: string) => { setNote(t); clearTimeout(noteTimer.current); noteTimer.current = setTimeout(() => setNote(''), 2500); };

  useEffect(() => {
    setSaved(load<R.Saved[]>(R.SAVED_KEY, []));
    const keptSets = load<Set_[]>(R.SETS_KEY, []);
    if (keptSets.length) setSets(keptSets);
    const h = readHash();
    if (h) {
      const v = (['js', 'java', 'pcre'] as R.Flavor[]).includes(h.flavor) ? h.flavor : 'js';
      setFlavor(v); setPattern(h.pattern); setFlags(h.flags.replace(new RegExp(`[^${FLAVOR_FLAGS[v]}]`, 'g'), '')); setReplace(h.replace);
      setMode(['match', 'replace', 'split'].includes(h.mode) ? h.mode : 'match');
      // A shared sample opens in its own tab, so it never overwrites the user's own sets
      if (h.text != null) { const base = keptSets.length ? keptSets : [{ name: 'Sample 1', text: START.sample }]; setSets([...base, { name: 'Shared', text: h.text }]); setCur(base.length); }
    }
    runner.current = new R.Runner();
    setReady(true);
    return () => runner.current?.dispose();
  }, []);
  useEffect(() => { if (ready) store(R.SETS_KEY, sets); }, [sets, ready]);

  const t = useMemo(() => R.translate(pattern, flags, replace, flavor), [pattern, flags, replace, flavor]);

  // A short pause after typing, then run off the page
  useEffect(() => {
    if (!runner.current) return;
    const timer = setTimeout(async () => {
      if (!t.pattern) { setRes({ ok: true, matches: [], capped: false, replaced: text, split: [text], lines: [], ms: 0 }); return; }
      // Java and PCRE always find every match in a loop, so g is implied there
      const out = await runner.current!.run({ pattern: t.pattern, flags: flavor === 'js' ? t.flags : t.flags.includes('g') ? t.flags : t.flags + 'g', text, replace: t.replace, lines: byLine });
      if (out) setRes(out);
    }, 150);
    return () => clearTimeout(timer);
  }, [t, text, byLine, flavor, ready]);

  const allowed = FLAVOR_FLAGS[flavor];
  const toggle = (f: string) => setFlags(o => (o.includes(f) ? o.replace(f, '') : [...allowed].filter(c => c === f || o.includes(c)).join('')));
  const pickFlavor = (v: R.Flavor) => { setFlavor(v); setFlags(o => [...o].filter(c => FLAVOR_FLAGS[v].includes(c)).join('')); };
  const matches = res?.ok ? res.matches : [];
  const parts = useMemo(() => R.pieces(text, matches), [text, matches]);
  const tokens = useMemo(() => (t.pattern ? R.explain(t.pattern) : []), [t.pattern]);
  const snippet = R.code(lang, pattern, flags, mode, replace, flavor);

  const syncScroll = () => { if (back.current && area.current) { back.current.scrollTop = area.current.scrollTop; back.current.scrollLeft = area.current.scrollLeft; } };
  const jump = (n: number) => {
    const m = matches[n];
    setActive(n);
    if (!m || !area.current) return;
    area.current.focus();
    area.current.setSelectionRange(m.index, m.end);
  };
  const pick = (name: string) => {
    const p = R.PRESETS.find(x => x.name === name);
    if (!p) return;
    setFlavor('js'); setPattern(p.pattern); setFlags(p.flags); setText(p.sample); setActive(null);
  };
  const copy = (s: string, done: string) => navigator.clipboard?.writeText(s).then(() => say(done), () => say('Could not copy.'));
  const link = () => {
    const q = new URLSearchParams({ p: pattern, f: flags, m: mode, v: flavor });
    if (mode === 'replace') q.set('r', replace);
    if (text.length <= 2000) q.set('t', text);
    const url = `${location.origin}${location.pathname}#${q.toString()}`;
    history.replaceState(null, '', url);
    copy(url, text.length > 2000 ? 'Link copied (test text too long to include).' : 'Link copied.');
  };

  // Favourites: kept in this browser only
  const startSave = () => setNaming(saved.find(s => s.pattern === pattern)?.name ?? (pattern.slice(0, 40) || 'Pattern'));
  const save = () => {
    const name = (naming ?? '').trim();
    setNaming(null);
    if (!name) return;
    const next = [{ name, pattern, flags, flavor, replace, at: Date.now() }, ...saved.filter(s => s.name !== name)].slice(0, 50);
    setSaved(next); store(R.SAVED_KEY, next); say(`Saved "${name}".`);
  };
  const open = (s: R.Saved) => { setFlavor(s.flavor ?? 'js'); setPattern(s.pattern); setFlags(s.flags); setReplace(s.replace ?? ''); setActive(null); say(`Loaded "${s.name}".`); };
  const remove = (s: R.Saved) => { const next = saved.filter(x => x !== s); setSaved(next); store(R.SAVED_KEY, next); };

  // Sample sets: several texts to try the same pattern on
  const addSet = () => { setSets(o => [...o, { name: `Sample ${o.length + 1}`, text: '' }]); setCur(sets.length); setTimeout(() => area.current?.focus()); };
  const dropSet = () => { if (sets.length < 2) return; setSets(o => o.filter((_, i) => i !== cur)); setCur(c => Math.max(0, c - 1)); };

  const error = res && !res.ok ? res.error : '';
  const lines = res?.ok ? res.lines : [];
  const passed = lines.filter(l => l.match !== null).length;

  return (
    <div className="tool-box rx">
      <div className="rx-pattern">
        <div className="rx-row rx-head">
          <label htmlFor="rx-pattern" className="rx-label">Regular expression</label>
          <div className="rx-seg" role="group" aria-label="Regex flavour">
            {R.FLAVORS.map(([v, l]) => <button key={v} type="button" aria-pressed={flavor === v} onClick={() => pickFlavor(v)}>{l}</button>)}
          </div>
        </div>
        <div className={`rx-input${error ? ' bad' : ''}`}>
          <span aria-hidden="true">{flavor === 'js' || flavor === 'pcre' ? '/' : '"'}</span>
          <input id="rx-pattern" value={pattern} spellCheck={false} autoComplete="off" autoCapitalize="off" placeholder={flavor === 'java' ? 'Type a pattern, e.g. (?i)\\d+ (single backslashes)' : 'Type a pattern, e.g. \\d+'}
            onChange={e => { setPattern(e.target.value); setActive(null); }} aria-invalid={!!error} aria-describedby="rx-status" />
          <span aria-hidden="true">{flavor === 'java' ? '"' : `/${flags.replace(flavor === 'pcre' ? 'g' : '', '')}`}</span>
        </div>
        <div className="rx-flags" role="group" aria-label="Flags">
          {[...R.FLAGS, ...MORE_FLAGS].filter(([f]) => allowed.includes(f)).map(([f, name, help]) => (
            <label key={f} className="rx-flag" title={help}>
              <input type="checkbox" data-flag={f} checked={flags.includes(f)} onChange={() => toggle(f)} />
              <b>{f}</b> {name}
            </label>
          ))}
        </div>
        {t.warnings.length > 0 && (
          <ul className="rx-warn" id="rx-warn">{t.warnings.map(w => <li key={w}>{w}</li>)}</ul>
        )}
        {flavor !== 'js' && <p className="rx-small">Runs on the browser&apos;s JavaScript engine after converting {flavor === 'java' ? 'Java' : 'PCRE'} syntax. Results match for everyday patterns.</p>}
        <div className="rx-row">
          <select className="rx-preset" aria-label="Common patterns" value="" onChange={e => pick(e.target.value)}>
            <option value="">Common patterns…</option>
            {R.PRESETS.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
          </select>
          <div className="chips" role="group" aria-label="Mode">
            {(['match', 'replace', 'split'] as R.Mode[]).map(m => (
              <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>{m[0].toUpperCase() + m.slice(1)}</button>
            ))}
          </div>
          <button type="button" className="chip" onClick={startSave} disabled={!pattern}>☆ Save pattern</button>
        </div>
        {naming !== null && (
          <form className="rx-row rx-name" onSubmit={e => { e.preventDefault(); save(); }}>
            <label htmlFor="rx-name" className="rx-label">Name</label>
            <input id="rx-name" value={naming} autoFocus maxLength={60} onChange={e => setNaming(e.target.value)} onKeyDown={e => e.key === 'Escape' && setNaming(null)} />
            <button type="submit" className="chip rx-main">Save</button>
            <button type="button" className="chip" onClick={() => setNaming(null)}>Cancel</button>
          </form>
        )}
        {mode === 'replace' && (
          <label className="rx-replace"><span>Replace with {flavor === 'java' ? '($1, ${name}, $0)' : flavor === 'pcre' ? '($1, \\1, ${1}, $0)' : '($1, $<name>, $&)'}</span>
            <input id="rx-replace" value={replace} spellCheck={false} autoComplete="off" onChange={e => setReplace(e.target.value)} />
          </label>
        )}
        <p id="rx-status" className={`rx-status${error ? ' bad' : ''}`} role="status">
          {error ? error : res?.ok ? `${matches.length}${res.capped ? '+' : ''} match${matches.length === 1 ? '' : 'es'}${res.capped ? ` (showing the first ${R.MAX_MATCHES})` : ''}${byLine ? ` · ${passed} of ${lines.length} lines match` : ''} · ${res.ms < 1 ? '<1' : Math.round(res.ms)} ms` : 'Running…'}
        </p>
      </div>

      <div className="rx-grid">
        <div className="rx-left">
          <div className="rx-row rx-head">
            <span className="rx-label">Test text</span>
            <label className="rx-flag rx-lines"><input type="checkbox" checked={byLine} onChange={e => setByLine(e.target.checked)} /> Test each line separately</label>
          </div>
          <div className="rx-sets" role="tablist" aria-label="Sample texts">
            {sets.map((s, i) => <button key={i} type="button" role="tab" aria-selected={i === cur} onClick={() => { setCur(i); setActive(null); }}>{s.name}</button>)}
            <button type="button" className="rx-add" onClick={addSet} aria-label="Add a sample text" title="Add a sample text">+</button>
            {sets.length > 1 && <button type="button" className="rx-add" onClick={dropSet} aria-label="Remove this sample text" title="Remove this sample text">−</button>}
          </div>
          <div className="rx-editor">
            <div ref={back} className="rx-back" aria-hidden="true">
              {parts.map((p, i) => (p.hit == null ? <span key={i}>{p.text}</span> : <mark key={i} className={p.hit === active ? 'on' : p.hit % 2 ? 'alt' : undefined}>{p.text || '\u200b'}</mark>))}
              {'\n'}
            </div>
            <textarea id="rx-text" ref={area} value={text} spellCheck={false} autoComplete="off" onChange={e => setText(e.target.value)} onScroll={syncScroll}
              placeholder={byLine ? 'One test input per line' : 'Paste text to test against'} aria-label={`Test text, ${sets[cur]?.name ?? ''}`} />
          </div>

          {saved.length > 0 && (
            <details className="rx-box" open>
              <summary>Saved patterns ({saved.length})</summary>
              <ul className="rx-saved">
                {saved.map(s => (
                  <li key={s.name + s.at}>
                    <button type="button" className="rx-open" onClick={() => open(s)}><b>{s.name}</b><code>{s.pattern}</code><small>{R.FLAVORS.find(f => f[0] === s.flavor)?.[1] ?? 'JavaScript'}</small></button>
                    <button type="button" className="rx-x" onClick={() => remove(s)} aria-label={`Delete ${s.name}`} title="Delete">×</button>
                  </li>
                ))}
              </ul>
              <p className="rx-small">Kept only in this browser.</p>
            </details>
          )}
          <details className="rx-box" open>
            <summary>What the pattern means</summary>
            {tokens.length ? (
              <ol className="rx-explain">
                {tokens.map((tk, i) => <li key={i} style={{ paddingLeft: `${tk.depth * 14}px` }}><code>{tk.text}</code> <span>{tk.note}</span></li>)}
              </ol>
            ) : <p className="rx-muted">Type a pattern to see it explained.</p>}
          </details>
          <details className="rx-box">
            <summary>Cheat sheet</summary>
            <dl className="rx-cheats">{CHEATS.map(([k, v]) => <div key={k}><dt><code>{k}</code></dt><dd>{v}</dd></div>)}</dl>
          </details>
        </div>

        <div className="result rx-out">
          {byLine && mode === 'match' ? (
            lines.length ? (
              <ol className="rx-lines-out" id="rx-lines">
                {lines.map((l, i) => (
                  <li key={i} className={l.match !== null ? 'yes' : 'no'}>
                    <span className="rx-mark" aria-label={l.match !== null ? 'matches' : 'no match'}>{l.match !== null ? '✓' : '✗'}</span>
                    <code>{l.text || '(empty line)'}</code>
                    {l.match !== null && l.match !== l.text && <small>→ {l.match === '' ? '(empty)' : l.match}</small>}
                  </li>
                ))}
              </ol>
            ) : <p className="rx-muted">{error ? 'Fix the pattern to test lines.' : 'Add lines to test.'}</p>
          ) : mode === 'match' && (matches.length ? (
            <ol className="rx-matches">
              {matches.map((m, n) => (
                <li key={n} className={n === active ? 'on' : undefined}>
                  <button type="button" onClick={() => jump(n)}>
                    <span className="rx-n">{n + 1}</span>
                    <code>{m.text === '' ? '(empty)' : m.text}</code>
                    <small>{m.index}–{m.end}</small>
                  </button>
                  {m.groups.length > 0 && (
                    <table><tbody>
                      {m.groups.map((g, i) => (
                        <tr key={i}><th>{g.name ? `${i + 1} · ${g.name}` : i + 1}</th><td><code>{g.value === undefined ? '—' : g.value === '' ? '(empty)' : g.value}</code></td></tr>
                      ))}
                    </tbody></table>
                  )}
                </li>
              ))}
            </ol>
          ) : <p className="rx-muted">{error ? 'Fix the pattern to see matches.' : 'No matches.'}</p>)}
          {mode === 'replace' && res?.ok && <pre className="rx-pre" id="rx-replaced">{res.replaced}</pre>}
          {mode === 'split' && res?.ok && (
            <ol className="rx-split" id="rx-split">{res.split.map((s, i) => <li key={i}><code>{s === undefined ? '—' : s === '' ? '(empty)' : s}</code></li>)}</ol>
          )}
        </div>
      </div>

      <div className="rx-code">
        <div className="rx-row">
          <span className="rx-label">Use it in code</span>
          <div className="chips" role="group" aria-label="Language">
            {R.LANGS.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}
          </div>
        </div>
        <pre className="rx-pre" id="rx-snippet">{snippet}</pre>
        <div className="rx-row">
          <button type="button" className="chip" onClick={() => copy(snippet, 'Code copied.')}>Copy code</button>
          <button type="button" className="chip" onClick={() => copy(pattern, 'Pattern copied.')} disabled={!pattern}>Copy pattern</button>
          {mode === 'replace' && res?.ok && <button type="button" className="chip" onClick={() => copy(res.replaced, 'Result copied.')}>Copy result</button>}
          <button type="button" className="chip" onClick={link} disabled={!pattern}>Copy link</button>
          <span className="rx-note" role="status">{note}</span>
        </div>
      </div>
    </div>
  );
}
