'use client';
import { useEffect, useState } from 'react';
import { FESTIVALS, type FestivalRow } from '@/lib/festivals';

// Vrat ki tareekhon ki soochi: Ekadashi, Purnima aur Amavasya, Pradosh aur Sankashti. Taareekhein lib/festivals.ts se
// aati hain, isliye poori list seedhe page ke HTML mein hoti hai (Google ko dikhti hai).
type Variant = 'ekadashi' | 'purnima' | 'pradosh';
const MONTH_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const DAY_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const PAKSHA = { S: 'शुक्ल', K: 'कृष्ण' } as const;

type Group = { id: string; title: string; match: (r: FestivalRow) => boolean };
const GROUPS: Record<Variant, Group[]> = {
  ekadashi: [{ id: 'ekadashi', title: 'एकादशी (Ekadashi)', match: r => r[2] === 'v' && /Ekadashi$/.test(r[0]) }],
  purnima: [
    { id: 'purnima', title: 'पूर्णिमा (Purnima)', match: r => r[0] === 'Purnima' || r[0] === 'Kartika Purnima' },
    { id: 'amavasya', title: 'अमावस्या (Amavasya)', match: r => r[0] === 'Amavasya' },
  ],
  pradosh: [
    { id: 'pradosh', title: 'प्रदोष व्रत (Pradosh)', match: r => /Pradosh/.test(r[0]) },
    { id: 'sankashti', title: 'संकष्टी चतुर्थी (Sankashti Chaturthi)', match: r => /Sankashti|Sakat/.test(r[0]) },
    { id: 'shivaratri', title: 'मासिक शिवरात्रि (Masik Shivaratri)', match: r => r[0] === 'Masik Shivaratri' },
  ],
};
// Vaishnava sampraday ki Ekadashi usually agle din hoti hai (Drik Panchang)
const VAISHNAVA: [string, string][] = [['11 जुलाई 2026', 'योगिनी'], ['24 अगस्त 2026', 'श्रावण पुत्रदा'], ['21 नवंबर 2026', 'देवउठनी'], ['19 जनवरी 2027', 'पौष पुत्रदा'], ['30 जुलाई 2027', 'कामिका'], ['26 अक्टूबर 2027', 'रमा']];

const todayIst = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

export function VratList({ variant }: { variant: Variant }) {
  const [today, setToday] = useState('');
  useEffect(() => setToday(todayIst()), []);
  const dates = Object.keys(FESTIVALS).sort();

  return (
    <form className="tool-box vr" onSubmit={e => e.preventDefault()}>
      <div className="result">
        {[2026, 2027].map(year => (
          <section key={year} className="vr-year">
            <h2>{year}</h2>
            {GROUPS[variant].map(g => {
              const rows = dates.filter(d => d.startsWith(String(year))).flatMap(d => FESTIVALS[d].filter(g.match).map(r => ({ d, r })));
              if (!rows.length) return null;
              const nextIdx = today ? rows.findIndex(x => x.d >= today) : -1;
              return (
                <div className="pn-wrap" key={g.id}>
                  <h3>{g.title} · {rows.length}</h3>
                  <table className="pn-t">
                    <thead><tr><th>तारीख (Date)</th><th>व्रत (Vrat)</th></tr></thead>
                    <tbody>{rows.map(({ d, r }, i) => {
                      const [y, m, dd] = d.split('-').map(Number);
                      const wd = DAY_HI[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()];
                      const other = FESTIVALS[d].filter(x => x[2] === 'f').map(x => x[1]);
                      return (
                        <tr key={d + r[0]} className={i === nextIdx ? 'now' : undefined}>
                          <td>{dd} {MONTH_HI[m - 1]} {y}<small className="pn-sub">{wd}{i === nextIdx ? ' · अगला' : ''}</small></td>
                          <td>{r[1]}{r[3] ? ` (${PAKSHA[r[3]]})` : ''}<small className="pn-sub">{r[0]}{other.length ? ` · ${other.join(', ')}` : ''}</small></td>
                        </tr>
                      );
                    })}</tbody>
                  </table>
                </div>
              );
            })}
          </section>
        ))}
        {variant === 'ekadashi' && (
          <p className="hint pn-note">वैष्णव संप्रदाय में इन एकादशियों का व्रत अगले दिन होता है: {VAISHNAVA.map(([d, n]) => `${n} ${d}`).join(', ')}। For the Vaishnava sampradaya these Ekadashi fall a day later.</p>
        )}
        <p className="hint pn-note">तारीखें उत्तर भारत के पंचांग (दिल्ली) के हिसाब से हैं और कुछ राज्यों में एक दिन आगे-पीछे हो सकती हैं। व्रत से पहले अपने पंडित या परिवार की परंपरा से पक्का करें। Dates follow the common North India panchang and may move by a day in some regions.</p>
      </div>
    </form>
  );
}
