'use client';
import { useMemo, useState } from 'react';
import latestData from '@/data/mandi/latest.json';
import { AGMARKNET, MANDI, MANDI_DATE, MANDI_LICENSE, MANDI_PAGE } from '@/lib/mandiSample';

// Mandi bhav: AGMARKNET ke asli, taareekh-wale namoone par filter. Poori list nahi; page par yeh saaf likha hai.
const CROPS = [...new Set(MANDI.map(r => r[3]))];
const STATES = [...new Set(MANDI.map(r => r[0]))].sort();
const DATE_TEXT = new Date(MANDI_DATE + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const money = (n: number, kg: boolean) => '\u20b9' + (kg ? (n / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString('en-IN'));

type StateRow = [string, number, number, number, number]; // state, records, min, middle modal, max
type Latest = { kind: string; date: string; rows: number; markets: number; states: number; fetchedAt: string; crops: Record<string, { n: number; markets: number; states: StateRow[] }> };
const LATEST = latestData as unknown as Latest;
const DAILY_TEXT = new Date(LATEST.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// Roz ka poora data (kind 'full'): har fasal ka state-wise summary.
function MandiDaily() {
  const names = Object.keys(LATEST.crops);
  const [crop, setCrop] = useState(names.includes('Wheat') ? 'Wheat' : names[0]);
  const [unit, setUnit] = useState<'quintal' | 'kg'>('quintal');
  const kg = unit === 'kg';
  const c = LATEST.crops[crop];
  return (
    <form className="tool-box mb" onSubmit={e => e.preventDefault()}>
      <p className="mb-date" role="note"><b>Prices of {DAILY_TEXT}</b> · {LATEST.rows.toLocaleString('en-IN')} records from {LATEST.markets.toLocaleString('en-IN')} markets in {LATEST.states} states, AGMARKNET</p>
      <div className="fields sm">
        <label><span>Crop</span>
          <select id="t-crop" value={crop} onChange={e => setCrop(e.target.value)}>{names.map(n => <option key={n} value={n}>{n}</option>)}</select>
        </label>
        <label><span>Show price per</span>
          <select id="t-unit" value={unit} onChange={e => setUnit(e.target.value as 'quintal' | 'kg')}>
            <option value="quintal">Quintal (100 kg), as published</option>
            <option value="kg">Kg (published price ÷ 100)</option>
          </select>
        </label>
      </div>
      <div className="result" role="status" aria-live="polite">
        <div className="mb-wrap">
          <table className="pn-t mb-t">
            <caption className="sr-only">{crop} prices by state on {DAILY_TEXT}, in rupees per {kg ? 'kg' : 'quintal'}</caption>
            <thead><tr><th scope="col">State</th><th scope="col">Records</th><th scope="col">Lowest</th><th scope="col">Middle modal</th><th scope="col">Highest</th></tr></thead>
            <tbody>{c.states.map(s => (
              <tr key={s[0]}><th scope="row">{s[0]}</th><td>{s[1]}</td><td>{money(s[2], kg)}</td><td><b>{money(s[3], kg)}</b></td><td>{money(s[4], kg)}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="hint mb-src">Source: AGMARKNET, <a href={MANDI_PAGE} target="_blank" rel="noopener">Current Daily Price of Various Commodities from Various Markets (Mandi)</a> on data.gov.in, Ministry of Agriculture &amp; Farmers Welfare, under the <a href={MANDI_LICENSE} target="_blank" rel="noopener">Government Open Data License - India</a>. Prices are in rupees per quintal as published. Each state row summarises {c.n.toLocaleString('en-IN')} {crop} records of {DAILY_TEXT}: lowest minimum, middle (median) modal price and highest maximum. Shown only for crops with enough records. For every market and variety use <a href={AGMARKNET} target="_blank" rel="noopener">AGMARKNET</a>.</p>
      </div>
    </form>
  );
}

export function MandiBhav() {
  return LATEST.kind === 'full' ? <MandiDaily /> : <MandiSample />;
}

function MandiSample() {
  const [crop, setCrop] = useState('Wheat');
  const [state, setState] = useState('all');
  const [unit, setUnit] = useState<'quintal' | 'kg'>('quintal');
  const kg = unit === 'kg';

  const rows = useMemo(() => MANDI.filter(r => (crop === 'all' || r[3] === crop) && (state === 'all' || r[0] === state)).sort((a, b) => b[8] - a[8]), [crop, state]);
  const modal = rows.map(r => r[8]);
  const lo = rows.length ? rows.reduce((m, r) => (r[8] < m[8] ? r : m)) : null;
  const hi = rows.length ? rows.reduce((m, r) => (r[8] > m[8] ? r : m)) : null;
  const mid = modal.length ? [...modal].sort((a, b) => a - b)[Math.floor(modal.length / 2)] : 0;

  return (
    <form className="tool-box mb" onSubmit={e => e.preventDefault()}>
      <p className="mb-date" role="note"><b>Prices of {DATE_TEXT}</b> · a sample of {MANDI.length} records from AGMARKNET, not the full list</p>
      <div className="fields sm">
        <label><span>Crop</span>
          <select id="t-crop" value={crop} onChange={e => setCrop(e.target.value)}>
            <option value="all">All crops in the sample</option>
            {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label><span>State</span>
          <select id="t-state" value={state} onChange={e => setState(e.target.value)}>
            <option value="all">All states in the sample</option>
            {STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label><span>Show price per</span>
          <select id="t-unit" value={unit} onChange={e => setUnit(e.target.value as 'quintal' | 'kg')}>
            <option value="quintal">Quintal (100 kg), as published</option>
            <option value="kg">Kg (published price ÷ 100)</option>
          </select>
        </label>
      </div>
      <div className="result" role="status" aria-live="polite">
        {rows.length === 0 ? <p className="hint">No record for this crop in this state in the sample. Pick another state or all states.</p> : <>
          {crop !== 'all' && <dl>
            <div><dt>Records shown</dt><dd>{rows.length}</dd></div>
            <div><dt>Middle modal price</dt><dd>{money(mid, kg)} / {kg ? 'kg' : 'quintal'}</dd></div>
            <div><dt>Highest modal price</dt><dd>{money(hi![8], kg)} <small>{hi![2]}, {hi![0]}</small></dd></div>
            <div><dt>Lowest modal price</dt><dd>{money(lo![8], kg)} <small>{lo![2]}, {lo![0]}</small></dd></div>
          </dl>}
          <div className="mb-wrap">
            <table className="pn-t mb-t">
              <caption className="sr-only">Mandi prices on {DATE_TEXT}, in rupees per {kg ? 'kg' : 'quintal'}</caption>
              <thead><tr><th scope="col">Market</th><th scope="col">Crop</th><th scope="col">Variety · grade</th><th scope="col">Min</th><th scope="col">Modal</th><th scope="col">Max</th></tr></thead>
              <tbody>{rows.map((r, i) => (
                <tr key={i}>
                  <th scope="row">{r[2]}<small>{r[1]}, {r[0]}</small></th>
                  <td>{r[3]}</td>
                  <td>{r[4]} · {r[5]}</td>
                  <td>{money(r[6], kg)}</td><td><b>{money(r[8], kg)}</b></td><td>{money(r[7], kg)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </>}
        <p className="hint mb-src">Source: AGMARKNET, <a href={MANDI_PAGE} target="_blank" rel="noopener">Current Daily Price of Various Commodities from Various Markets (Mandi)</a> on data.gov.in, Ministry of Agriculture &amp; Farmers Welfare, under the <a href={MANDI_LICENSE} target="_blank" rel="noopener">Government Open Data License - India</a>. Prices are in rupees per quintal as published. This page shows {MANDI.length} records dated {DATE_TEXT} and is not updated daily yet. For the full, current list use <a href={AGMARKNET} target="_blank" rel="noopener">AGMARKNET</a>.</p>
      </div>
    </form>
  );
}
