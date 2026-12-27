'use client';
import { useMemo, useState } from 'react';
import { firstChord, transposeChord, transposeText, type Spell } from '@/lib/chords';
import { download } from '@/lib/imageTools';

const SAMPLE = `Verse 1
G            D/F#       Em7
Walking home beneath the evening sky
C            G/B        Am7     D
A little lamp is glowing in the lane

Chorus
[C]Come a[G]long with [Am]me
A man and a dog, and the sea`;

export function ChordTransposer() {
  const [text, setText] = useState(SAMPLE);
  const [by, setBy] = useState(0);
  const [capo, setCapo] = useState(0);
  const [spell, setSpell] = useState<Spell>('keep');
  const [all, setAll] = useState(false);
  const [copied, setCopied] = useState(false);
  const out = useMemo(() => transposeText(text, by - capo, spell, { allLines: all }), [text, by, capo, spell, all]);
  const key = firstChord(text);
  const toLabel = (n: number) => (n > 0 ? `+${n}` : String(n));
  const copy = async () => { try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* the text can be selected by hand */ } };

  return (
    <div className="tool-box">
      <label className="fields wide"><span>Paste your chord sheet. Chords above the words, or in [brackets] inside the words.</span>
        <textarea className="mono" rows={10} value={text} onChange={e => setText(e.target.value)} spellCheck={false} /></label>
      <div className="fields sm" style={{ marginTop: 10 }}>
        <label><span>Transpose by semitones ({toLabel(by)})</span>
          <div className="row" style={{ marginTop: 0 }}>
            <button type="button" className="chip" onClick={() => setBy(b => Math.max(-11, b - 1))} aria-label="Down one semitone">−1</button>
            <input type="range" min={-11} max={11} value={by} onChange={e => setBy(Number(e.target.value))} aria-label="Semitones" style={{ flex: 1 }} />
            <button type="button" className="chip" onClick={() => setBy(b => Math.min(11, b + 1))} aria-label="Up one semitone">+1</button>
          </div></label>
        <label><span>Capo fret (shows the shapes to play)</span><select value={capo} onChange={e => setCapo(Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{i === 0 ? 'No capo' : `Capo ${i}`}</option>)}</select></label>
        <label><span>Sharps or flats</span><select value={spell} onChange={e => setSpell(e.target.value as Spell)}><option value="keep">Keep the style of each chord</option><option value="sharps">Always sharps (C#, F#)</option><option value="flats">Always flats (Db, Bb)</option></select></label>
        <label className="tick"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /><span>Treat every line as chords</span></label>
      </div>
      {key && <p className="hint" role="status">First chord: {key} → {transposeChord(key, by, spell)} {by !== 0 && `(${toLabel(by)} semitones)`}{capo > 0 && `. With the capo on fret ${capo}, play ${transposeChord(key, by - capo, spell)} shapes.`}</p>}
      <pre data-result className="mono chord-out" aria-label="Transposed chords">{out}</pre>
      <div className="row"><button type="button" className="tap" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button><button type="button" className="btn2" onClick={() => download(new Blob([out], { type: 'text/plain;charset=utf-8' }), 'transposed-chords.txt')}>Download .txt</button><button type="button" className="chip" onClick={() => { setBy(0); setCapo(0); }}>Reset</button></div>
      <p className="hint">Only lines made entirely of chords change, so words such as A and Am in your lyrics are left alone. A line with a single letter like &quot;A&quot; cannot be told apart from a chord, so write that line inside brackets or check it by eye.</p>
    </div>
  );
}
