'use client';
import { useMemo, useState } from 'react';
import { NAAM_AKSHAR, NAKSHATRAS, NAKSHATRAS_HI, RASHIS, RASHIS_HI } from '@/lib/panchang';
import { NAMES } from '@/lib/names';

// Naam ke pehle akshar se rashi: akshar -> nakshatra pada -> rashi (har rashi mein 9 pada)
const SYL = NAAM_AKSHAR.flatMap((row, nak) => row.map((s, i) => ({ s, nak, pada: i + 1 })));
const BY = new Map(SYL.map(x => [x.s, x]));
const MATRA: Record<string, string> = { 'ा': 'ा', 'ि': 'ी', 'ी': 'ी', 'ु': 'ू', 'ू': 'ू', 'े': 'े', 'ो': 'ो' };
const VOW_DEV: Record<string, string> = { 'अ': 'अ', 'इ': 'ई', 'ई': 'ई', 'उ': 'उ', 'ऊ': 'उ', 'ए': 'ए', 'ओ': 'ओ' };
const CONS_LAT: [string, string[]][] = [['chh', ['छ']], ['ch', ['च']], ['kh', ['ख']], ['gh', ['घ']], ['jh', ['झ']], ['th', ['थ', 'ठ']], ['dh', ['ध', 'ढ']], ['ph', ['फ']], ['bh', ['भ']], ['sh', ['ष']],
  ['k', ['क']], ['q', ['क']], ['g', ['ग']], ['j', ['ज']], ['z', ['ज']], ['t', ['त', 'ट']], ['d', ['द', 'ड']], ['n', ['न', 'ण']], ['p', ['प']], ['f', ['फ']], ['b', ['भ']], ['m', ['म']], ['y', ['य']], ['r', ['र']], ['l', ['ल']], ['v', ['व']], ['w', ['व']], ['s', ['स']], ['h', ['ह']]];
const VOW_LAT: [string, string][] = [['aa', 'ा'], ['ee', 'ी'], ['oo', 'ू'], ['ai', ''], ['au', ''], ['a', 'ा'], ['i', 'ी'], ['u', 'ू'], ['e', 'े'], ['o', 'ो']];
const VOW_START: Record<string, string> = { a: 'अ', i: 'ई', e: 'ए', u: 'उ', o: 'ओ' };

function candidates(name: string): string[] {
  const n = name.trim().normalize('NFC');
  if (!n) return [];
  const out = new Set<string>();
  const add = (k: string) => { if (BY.has(k)) out.add(k); };
  const all = (c: string) => SYL.filter(x => x.s.startsWith(c)).forEach(x => out.add(x.s));
  if (/[\u0900-\u097F]/.test(n[0])) {
    const c = n[0], next = n[1] ?? '';
    if (VOW_DEV[c]) { add(VOW_DEV[c]); return [...out]; }
    if (next === '्') { all(c); return [...out]; }
    const m = MATRA[next];
    if (m) add(c + m); else if (!/[ंःँ]/.test(next) && next !== 'ै' && next !== 'ौ') { add(c + 'ा'); add(c); } else add(c + 'ा');
    if (!out.size) all(c);
    return [...out];
  }
  const t = n.toLowerCase().replace(/[^a-z]/g, '');
  if (!t) return [];
  if ('aeiou'.includes(t[0])) { const v = VOW_START[t[0]]; add(v); return [...out]; }
  const cons = CONS_LAT.find(([k]) => t.startsWith(k));
  if (!cons) return [];
  const rest = t.slice(cons[0].length);
  const vow = VOW_LAT.find(([k]) => rest.startsWith(k));
  for (const c of cons[1]) {
    if (vow && vow[1]) add(c + vow[1]);
    else if (!vow) { if (!rest) all(c); }
    if (!out.size && !vow) all(c);
  }
  if (!out.size) cons[1].forEach(all);
  return [...out];
}

export function NaamRashiTool() {
  const [name, setName] = useState('');
  const [pick, setPick] = useState('');
  const found = useMemo(() => (pick ? [pick] : candidates(name)), [name, pick]);

  return (
    <form className="tool-box pn nr" onSubmit={e => e.preventDefault()}>
      <div className="fields">
        <label><span>नाम (हिंदी या English)</span><input id="t-name" type="text" value={name} placeholder="जैसे राहुल या Rahul" autoComplete="off" onChange={e => { setName(e.target.value); setPick(''); }} /></label>
        <label><span>या नाम की पहली आवाज़ चुनें</span>
          <select id="t-sound" value={pick} onChange={e => setPick(e.target.value)}>
            <option value="">चुनें (optional)</option>
            {SYL.map(x => <option key={x.s} value={x.s}>{x.s} · {NAKSHATRAS_HI[x.nak]} पद {x.pada}</option>)}
          </select>
        </label>
      </div>
      <div className="result" role="status" aria-live="polite">
        {!found.length ? <p className="hint">{name.trim() || pick ? 'इस अक्षर से कोई नाम-अक्षर नहीं मिला। ऊपर की सूची से पहली आवाज़ चुनें। No match for this letter: pick the first sound from the list.' : 'नाम लिखें या पहली आवाज़ चुनें। Type a name or pick its first sound.'}</p> : found.map(s => {
          const x = BY.get(s)!;
          const r = Math.floor((x.nak * 4 + x.pada - 1) / 9);
          const nm = NAMES[s];
          return (
            <div key={s} className="nr-card">
              <p className="pn-head"><b>{RASHIS_HI[r]} राशि</b> · {RASHIS[r]} <span className="hint">(नाम की आवाज़ &ldquo;{s}&rdquo;)</span></p>
              <dl>
                <div><dt>नक्षत्र (Nakshatra)</dt><dd>{NAKSHATRAS_HI[x.nak]} · {NAKSHATRAS[x.nak]} · पद {x.pada}</dd></div>
                <div><dt>इसी आवाज़ के नाम (Names)</dt><dd>{nm && (nm.b || nm.g) ? <>{nm.b && <span>लड़के: {nm.b}</span>}{nm.b && nm.g && <br />}{nm.g && <span>लड़की: {nm.g}</span>}</> : 'यह आवाज़ कम चलती है, परिवार की परंपरा से नाम चुनें।'}</dd></div>
              </dl>
            </div>
          );
        })}
        {found.length > 1 && <p className="hint">इस अक्षर की कई आवाज़ें हैं, इसलिए ऊपर सब दिखाई हैं। सही उच्चारण वाली चुनें।</p>}
        <p className="hint pn-note">यह नाम के पहले अक्षर से राशि निकालने का पारंपरिक तरीका है (जैसे राम = रा = चित्रा पद 3, तुला)। जन्म राशि जन्म के समय चंद्रमा से तय होती है, जो राशि कैलकुलेटर पर निकलती है; दोनों अलग हो सकती हैं। This is the traditional name-letter method. Your birth rashi from the Moon at birth can differ.</p>
      </div>
    </form>
  );
}
