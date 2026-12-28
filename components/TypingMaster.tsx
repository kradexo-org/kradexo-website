'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CPCT, DURATIONS, EN_PASSAGES, FINGER, FINGER_NAMES, HI_PASSAGES, HISTORY_KEY, LESSONS, ROWS, charFor, clusters, lessonText, mapFor,
  nextKey, score, liveSpeed, untypeable, wrongWords, buildText, sideOf, type LayoutId, type Result, type Stats,
} from '@/lib/typing';

type Lang = 'en' | 'hi';
type Mode = 'test' | 'lesson' | 'cpct' | 'own';
type Back = 'full' | 'word' | 'off';
type Phase = 'idle' | 'running' | 'done';

const KEY_LABEL: Record<string, string> = { Space: 'Space', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' };
const keyName = (code: string) => KEY_LABEL[code] ?? code.replace(/^Key|^Digit/, '');
const DOTTED = '\u25CC';

export function TypingMaster() {
  const [lang, setLang] = useState<Lang>('en');
  const [hiLayout, setHiLayout] = useState<'inscript' | 'oshindi'>('inscript');
  const [mode, setMode] = useState<Mode>('test');
  const [minutes, setMinutes] = useState(1);
  const [back, setBack] = useState<Back>('full');
  const [showKb, setShowKb] = useState(true);
  const [lesson, setLesson] = useState('home');
  const [own, setOwn] = useState('');
  const [seed, setSeed] = useState(1);
  const [phase, setPhase] = useState<Phase>('idle');
  const [units, setUnits] = useState<string[]>([]);
  const [left, setLeft] = useState(60);
  const [result, setResult] = useState<{ stats: Stats; wrong: { expected: string; got: string }[]; typed: string } | null>(null);
  const [history, setHistory] = useState<Result[]>([]);
  const [shift, setShift] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const start = useRef(0);
  const counts = useRef({ keys: 0, mistakes: 0 });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const layout: LayoutId = lang === 'en' ? 'en' : hiLayout;
  const cpct = mode === 'cpct';
  const mins = cpct ? CPCT.minutes : minutes;
  const backMode: Back = cpct ? 'full' : back;

  const target = useMemo(() => {
    if (mode === 'own') return own.replace(/\s+/g, ' ').trim().normalize('NFC').slice(0, 5000);
    if (mode === 'lesson') return lessonText(layout, lesson, seed * 7 + 3);
    return buildText(lang === 'en' ? EN_PASSAGES : HI_PASSAGES, mins, seed).normalize('NFC');
  }, [mode, own, layout, lesson, lang, mins, seed]);
  const tChars = useMemo(() => [...target], [target]);
  const typed = units.join('');
  const typedChars = [...typed];
  const n = typedChars.length;
  const unmapped = mode === 'own' && lang === 'hi' ? untypeable(layout, target) : lang === 'en' && mode === 'own' ? untypeable('en', target) : [];

  useEffect(() => { try { setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]')); } catch { /* ignore */ } }, []);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const reset = useCallback((newSeed = false) => {
    if (timer.current) clearInterval(timer.current);
    setPhase('idle'); setUnits([]); setResult(null); setLeft(mins * 60);
    counts.current = { keys: 0, mistakes: 0 };
    if (newSeed) setSeed(s => s + 1);
    setTimeout(() => input.current?.focus(), 0);
  }, [mins]);
  // Any change of settings restarts the test
  useEffect(() => { reset(); }, [lang, hiLayout, mode, minutes, lesson, own, back, reset]);

  const finish = useCallback((final: string[]) => {
    if (timer.current) clearInterval(timer.current);
    const seconds = mode === 'lesson' || final.join('').length >= target.length ? (Date.now() - start.current) / 1000 : mins * 60;
    const text = final.join('');
    const stats = score(target, text, Math.min(seconds, mins * 60 + 1), counts.current.keys, counts.current.mistakes);
    setResult({ stats, wrong: wrongWords(target, text), typed: text });
    setPhase('done');
    const rec: Result = { at: Date.now(), lang, layout, minutes: mins, gross: stats.gross, net: stats.net, accuracy: stats.accuracy, wrong: stats.wrong, mode };
    setHistory(h => { const next = [rec, ...h].slice(0, 50); try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch { /* full or blocked */ } return next; });
  }, [lang, layout, mins, mode, target]);

  const unitsRef = useRef<string[]>([]);
  unitsRef.current = units;
  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;

  const add = useCallback((text: string) => {
    if (!text || phaseRef.current === 'done' || !tChars.length) return;
    const cur = unitsRef.current;
    const pos = [...cur.join('')].length;
    const expected = tChars.slice(pos, pos + [...text].length).join('');
    if (phaseRef.current === 'idle') {
      start.current = Date.now();
      setPhase('running'); phaseRef.current = 'running';
      const total = mins * 60;
      setLeft(total);
      timer.current = setInterval(() => {
        const rest = Math.max(0, total - (Date.now() - start.current) / 1000);
        setLeft(rest);
        if (rest <= 0) finish(unitsRef.current);
      }, 200);
    }
    counts.current.keys++;
    if (expected !== text) counts.current.mistakes++;
    const next = [...cur, text];
    setUnits(next);
    if ([...next.join('')].length >= tChars.length) finish(next);
  }, [tChars, mins, finish]);

  const erase = useCallback(() => {
    const cur = unitsRef.current;
    if (phaseRef.current === 'done' || !cur.length || backMode === 'off') return;
    const text = cur.join('');
    if (backMode === 'word' && /\s$/.test(text)) return; // cannot go back past a space
    setUnits(cur.slice(0, -1));
  }, [backMode]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    setShift(e.shiftKey);
    if (e.key === 'Escape') { reset(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); erase(); return; }
    if (e.key === 'Enter') { e.preventDefault(); return; }
    if (e.ctrlKey || e.metaKey || (e.altKey && !e.ctrlKey)) return;
    if (layout === 'inscript') {
      const out = charFor('inscript', e.code, e.shiftKey);
      if (out) { e.preventDefault(); add(out); }
      else if (e.key.length === 1) e.preventDefault();
    }
  };
  const onInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if ((e.nativeEvent as InputEvent).isComposing) return;
    const v = el.value; el.value = '';
    if (layout !== 'inscript') for (const ch of v.replace(/\r?\n/g, ' ')) add(ch);
  };
  const onCompositionEnd = (e: React.CompositionEvent<HTMLTextAreaElement>) => {
    const v = e.currentTarget.value; e.currentTarget.value = '';
    if (layout !== 'inscript') for (const ch of v.normalize('NFC')) add(ch);
  };

  // On-screen keyboard
  const rest = tChars.slice(n).join('');
  const wrongNow = typedChars.some((c, i) => c !== tChars[i]);
  const hint = phase === 'done' ? null : nextKey(layout === 'en' ? 'en' : 'inscript', rest);
  const kmap = mapFor(layout === 'en' ? 'en' : 'inscript');
  const finger = hint ? FINGER[hint.code] : null;

  // Passage window: a little text already typed, then what is left
  const cl = useMemo(() => clusters(target), [target]);
  let from = 0;
  while (from < cl.length && cl[from].start + cl[from].len < n - 50) from++;
  const view = cl.slice(from, from + 420);
  const stateOf = (c: { text: string; start: number; len: number }) => {
    if (c.start >= n) return c.start === n ? 'cur' : 'todo';
    const got = typedChars.slice(c.start, c.start + c.len).join('');
    if (c.start + c.len > n) return got === [...c.text].slice(0, n - c.start).join('') ? 'cur' : 'bad';
    return got === c.text ? 'ok' : 'bad';
  };

  const liveSecs = phase === 'running' ? Math.max(1, (Date.now() - start.current) / 1000) : 1;
  const live = phase === 'running' ? { ...liveSpeed(target, typed, liveSecs), accuracy: score(target, typed, liveSecs, counts.current.keys, counts.current.mistakes).accuracy } : null;
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(Math.floor(left % 60)).padStart(2, '0');
  const cpctTarget = lang === 'hi' ? CPCT.hiWpm : CPCT.enWpm;
  const clearHistory = () => { setHistory([]); try { localStorage.removeItem(HISTORY_KEY); } catch { /* ignore */ } };

  return (
    <div className="tool-box tm">
      <div className="tm-opts" role="group" aria-label="Typing settings">
        <div className="chips" role="group" aria-label="Language">
          {(['en', 'hi'] as Lang[]).map(l => <button key={l} type="button" className="chip" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'en' ? 'English' : 'हिन्दी (Hindi)'}</button>)}
        </div>
        <div className="chips" role="group" aria-label="Mode">
          {([['test', 'Timed test'], ['lesson', 'Beginner practice'], ['cpct', 'CPCT style'], ['own', 'My own text']] as [Mode, string][]).map(([m, label]) =>
            <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>{label}</button>)}
        </div>
        <div className="fields">
          {lang === 'hi' && (
            <label><span>Hindi keyboard</span>
              <select value={hiLayout} onChange={e => setHiLayout(e.target.value as 'inscript' | 'oshindi')}>
                <option value="inscript">InScript on my normal English keyboard</option>
                <option value="oshindi">My computer already has a Hindi keyboard</option>
              </select>
            </label>
          )}
          {(mode === 'test' || mode === 'own') && (
            <label><span>Time</span>
              <select value={minutes} onChange={e => setMinutes(Number(e.target.value))}>{DURATIONS.map(d => <option key={d} value={d}>{d} minute{d > 1 ? 's' : ''}</option>)}</select>
            </label>
          )}
          {mode === 'lesson' && (
            <label><span>Lesson</span>
              <select value={lesson} onChange={e => setLesson(e.target.value)}>{LESSONS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
            </label>
          )}
          {!cpct && (
            <label><span>Backspace</span>
              <select value={back} onChange={e => setBack(e.target.value as Back)}>
                <option value="full">Allowed</option><option value="word">Only inside the current word</option><option value="off">Off</option>
              </select>
            </label>
          )}
          {layout !== 'oshindi' && <label className="tick"><input type="checkbox" checked={showKb} onChange={e => setShowKb(e.target.checked)} /><span>Show on-screen keyboard</span></label>}
        </div>
        {cpct && <p className="hint">CPCT-style practice: {CPCT.minutes} minutes, a pass mark of {cpctTarget} WPM in {lang === 'hi' ? 'Hindi' : 'English'}, Backspace allowed. This is practice only. It does not use the official CPCT scoring formula, so check the latest notice before the real exam.</p>}
        {lang === 'hi' && layout === 'inscript' && <p className="hint">Your keyboard stays English. Each key types the Hindi letter printed on the on-screen keyboard, using the standard InScript layout. Shift gives the second letter on a key.</p>}
        {lang === 'hi' && layout === 'oshindi' && <p className="hint">Switch your computer or phone to its Hindi keyboard first (Windows: Win + Space). Then type what you see.</p>}
        {mode === 'own' && (
          <label className="fields wide"><span>Paste the text you want to practise (up to 5000 characters; line breaks become spaces)</span>
            <textarea rows={4} value={own} onChange={e => setOwn(e.target.value)} placeholder={lang === 'hi' ? 'यहाँ अपना पाठ चिपकाएँ' : 'Paste your text here'} lang={lang === 'hi' ? 'hi' : 'en'} />
          </label>
        )}
        {unmapped.length > 0 && <p className="hint" role="alert">{lang === 'hi' ? 'InScript has no key for' : 'Your keyboard has no key for'}: {unmapped.slice(0, 12).join(' ')}. {lang === 'hi' ? 'Switch to "My computer already has a Hindi keyboard" or remove those characters.' : 'Remove them or type them another way.'}</p>}
      </div>

      <div className="tm-stats" aria-live="off">
        <span><b>{mm}:{ss}</b> time left</span>
        <span><b>{live ? Math.round(live.net) : 0}</b> WPM (correct keys)</span>
        {live && live.gross !== live.net && <span><b>{Math.round(live.gross)}</b> gross</span>}
        <span><b>{live ? live.accuracy : 100}%</b> accuracy</span>
        <button type="button" className="chip" onClick={() => reset()}>Restart</button>
        {mode !== 'own' && <button type="button" className="chip" onClick={() => reset(true)}>New text</button>}
      </div>

      <div className={`tm-text ${phase}`} lang={lang === 'hi' ? 'hi' : 'en'} onClick={() => input.current?.focus()}>
        {!target ? <span className="hint">Paste some text above to start.</span> : (
          <>
            <span className="tm-flow" aria-label="Text to type">
              {view.map(c => <span key={c.start} className={`tm-c ${stateOf(c)}`}>{c.text === ' ' ? ' ' : c.text}</span>)}
            </span>
            <textarea ref={input} className="tm-input" aria-label="Type here" lang={lang === 'hi' ? 'hi' : 'en'} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
              onKeyDown={onKeyDown} onKeyUp={e => setShift(e.shiftKey)} onInput={onInput} onCompositionEnd={onCompositionEnd} disabled={phase === 'done'} />
          </>
        )}
        {phase === 'idle' && target && <p className="tm-prompt">Click here and start typing. The timer starts with your first key.</p>}
      </div>
      {phase === 'running' && wrongNow && backMode !== 'off' && <p className="hint" role="status">There is a mistake in what you typed. Press Backspace to fix it{backMode === 'word' ? ' (only possible inside the current word)' : ''}.</p>}

      {showKb && layout !== 'oshindi' && (
        <div className="tm-kb" aria-label="On-screen keyboard" role="group">
          {ROWS.map((row, r) => (
            <div key={r} className={`tm-row r${r}`}>
              {row.map(code => {
                const [a, b] = kmap[code];
                const isNext = hint?.code === code;
                const isShiftHint = hint?.shift && (code === 'ShiftL' || code === 'ShiftR');
                return (
                  <span key={code} className={`tm-key f-${FINGER[code]}${isNext ? ' next' : ''}${isShiftHint ? ' next' : ''}`} data-code={code} aria-hidden="true">
                    {code === 'Space' ? <i>Space</i> : <>
                      <i className="sh">{layout === 'inscript' && code.startsWith('Digit') ? '' : b !== a ? (/^[\u0900-\u097F]/.test(b) && /[\u093E-\u094D\u0900-\u0903\u0962\u0963]/.test(b[0]) ? DOTTED + b : b) : ''}</i>
                      <i className="lo">{layout === 'inscript' ? (/[\u0900-\u0903\u093A-\u094F\u0962\u0963]/.test(a[0]) ? DOTTED + a : a) : a}</i>
                      <i className="en">{layout === 'inscript' ? keyName(code) : ''}</i>
                    </>}
                  </span>
                );
              })}
              {r === 3 && <><span className={`tm-key shift l${hint?.shift && sideOf(hint.code) === 'R' ? ' next' : ''}${shift ? ' down' : ''}`} aria-hidden="true">Shift</span><span className={`tm-key shift r${hint?.shift && sideOf(hint.code) === 'L' ? ' next' : ''}${shift ? ' down' : ''}`} aria-hidden="true">Shift</span></>}
            </div>
          ))}
          <p className="tm-hint" role="status">
            {phase === 'done' ? 'Finished.' : hint ? <>Next: press <b>{keyName(hint.code)}</b>{hint.shift ? <> with <b>Shift</b> ({sideOf(hint.code) === 'L' ? 'right' : 'left'} little finger)</> : null} with your <b>{FINGER_NAMES[finger!]}</b> finger{wrongNow && backMode !== 'off' ? '. First press Backspace.' : '.'}</> : target ? 'Start typing.' : ''}
          </p>
        </div>
      )}

      {result && (
        <div className="result tm-result" role="status" aria-live="polite">
          <h2>Result</h2>
          <dl>
            <div><dt>Gross speed</dt><dd>{result.stats.gross} WPM</dd></div>
            <div><dt>Net speed</dt><dd>{result.stats.net} WPM</dd></div>
            <div><dt>Accuracy</dt><dd>{result.stats.accuracy}%</dd></div>
            <div><dt>Characters typed</dt><dd>{result.stats.typed}</dd></div>
            <div><dt>Wrong characters left in the text</dt><dd>{result.stats.wrong}</dd></div>
            <div><dt>Wrong words</dt><dd>{result.wrong.length}</dd></div>
            {cpct && <div><dt>CPCT-style practice target ({cpctTarget} WPM)</dt><dd>{result.stats.net >= cpctTarget ? 'Reached' : 'Not reached yet'}</dd></div>}
          </dl>
          <p className="hint">Gross WPM counts every character typed, 5 characters to a word. Net WPM takes off one word per wrong word, per minute. Accuracy counts every key press, including ones you later corrected.</p>
          {result.wrong.length > 0 && (
            <details open><summary>Mistakes ({result.wrong.length})</summary>
              <table className="tm-table"><thead><tr><th>Text had</th><th>You typed</th></tr></thead>
                <tbody>{result.wrong.slice(0, 30).map((w, i) => <tr key={i}><td>{w.expected || '(nothing)'}</td><td>{w.got}</td></tr>)}</tbody></table>
              {result.wrong.length > 30 && <p className="hint">Showing the first 30.</p>}
            </details>
          )}
          <button type="button" className="chip" onClick={() => reset(true)}>Try again with new text</button>
        </div>
      )}

      <section className="tm-history">
        <h2>Your history</h2>
        {history.length === 0 ? <p className="hint">Finished tests are saved here, on this device only.</p> : (
          <>
            <table className="tm-table"><thead><tr><th>Date</th><th>Test</th><th>Net</th><th>Gross</th><th>Accuracy</th></tr></thead>
              <tbody>{history.slice(0, 10).map(h => <tr key={h.at}><td>{new Date(h.at).toLocaleDateString()}</td><td>{h.lang === 'en' ? 'English' : 'Hindi'} · {h.minutes} min</td><td>{h.net}</td><td>{h.gross}</td><td>{h.accuracy}%</td></tr>)}</tbody></table>
            <button type="button" className="chip" onClick={clearHistory}>Clear history</button>
          </>
        )}
      </section>
    </div>
  );
}
