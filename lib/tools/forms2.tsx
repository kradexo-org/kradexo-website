import * as C from './calc';
import type { Field, Form } from './forms';

const num = (id: string, label: string, def: string, min = 0): Field => ({ id, label, type: 'number', def, min, step: 'any' });
const n = (s: string) => (s.trim() === '' ? NaN : Number(s));
const bad = (...x: number[]) => x.some(v => !Number.isFinite(v) || v < 0);
const ASK = 'Fill in all the boxes with numbers of zero or more.';
const ZONES: [string, string][] = [['Asia/Kolkata', 'India (IST)'], ['Asia/Dubai', 'Dubai'], ['Europe/London', 'London'], ['Europe/Berlin', 'Central Europe'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['Asia/Singapore', 'Singapore'], ['Asia/Tokyo', 'Tokyo'], ['Australia/Sydney', 'Sydney'], ['UTC', 'UTC']];
const BIGHAS: [string, string][] = [['punjab', 'Punjab (3,025 sq yd)'], ['assam', 'Assam (about 1,339 sq m)'], ['bengal', 'West Bengal (14,400 sq ft)'], ['custom', 'Other area: enter your own size']];

const meter = (label: string, value: number, limit: number) => (
  <p className={value > limit ? 'len over' : 'len'}>{label}: <b>{value}</b> / {limit}</p>
);

export const MORE_FORMS: Record<string, Form> = {
  'cgpa-to-percentage-calculator': {
    fields: [num('cgpa', 'Your CGPA', '8.2'), { id: 'rule', label: 'Rule', type: 'select', def: '9.5', options: [['9.5', 'CBSE (× 9.5)'], ['10', 'CGPA × 10'], ['own', 'My own multiplier']] }, num('own', 'Own multiplier', '9')],
    run: v => {
      const cgpa = n(v.cgpa), by = n(v.rule === 'own' ? v.own : v.rule);
      if (bad(cgpa, by) || cgpa > 10 || cgpa * by > 100) return 'Enter a CGPA from 0 to 10.';
      return { rows: [['Percentage', `${C.round(cgpa * by, 2)}%`], ['Formula used', `${v.cgpa} × ${by}`]] };
    },
  },
  'number-to-words-indian': {
    fields: [{ id: 'amount', label: 'Number', type: 'text', def: '125075' }, { id: 'rupee', label: 'Write as rupees (cheque style)', type: 'checkbox', def: 'yes' }],
    run: v => {
      const s = v.amount.replace(/[,\s₹]/g, '');
      if (!/^\d{1,12}(\.\d{1,2})?$/.test(s)) return 'Enter a number up to 12 digits, with at most 2 decimals.';
      const [whole, frac = ''] = s.split('.');
      const paise = Number(frac.padEnd(2, '0'));
      const w = Number(whole);
      const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
      const rupee = v.rupee === 'yes';
      const en = rupee ? `Rupees ${C.indianWords(w, 'en')}${paise ? ` and ${C.indianWords(paise, 'en')} paise` : ''} only` : cap(`${C.indianWords(w, 'en')}${paise ? ` point ${[...frac].map(d => C.indianWords(Number(d), 'en')).join(' ')}` : ''}`);
      const hi = rupee ? `${C.indianWords(w, 'hi')} रुपये${paise ? ` ${C.indianWords(paise, 'hi')} पैसे` : ''} मात्र` : `${C.indianWords(w, 'hi')}${paise ? ` दशमलव ${[...frac].map(d => C.indianWords(Number(d), 'hi')).join(' ')}` : ''}`;
      return { text: `${en}\n${hi}`, rows: [['In figures', Number(s).toLocaleString('en-IN')]] };
    },
  },
  'multiplication-table': {
    fields: [{ id: 'from', label: 'From table of', type: 'number', def: '2', min: 1, max: 100 }, { id: 'to', label: 'To table of', type: 'number', def: '5', min: 1, max: 100 }, { id: 'upto', label: 'Multiply up to', type: 'number', def: '10', min: 5, max: 30 }],
    run: v => {
      const [a, b, u] = [n(v.from), n(v.to), n(v.upto)].map(Math.round);
      if (!(a >= 1 && b >= a && b <= 100 && b - a < 20 && u >= 5 && u <= 30)) return 'Choose up to 20 tables between 1 and 100, multiplied up to 5 to 30.';
      return { preview: (
        <>
          <div className="tables">{Array.from({ length: b - a + 1 }, (_, i) => <ul key={i}>{C.table(a + i, u).map(r => <li key={r}>{r}</li>)}</ul>)}</div>
          <button type="button" className="chip" onClick={() => window.print()}>Print</button>
        </>
      ) };
    },
  },
  'profit-margin-calculator': {
    fields: [num('cost', 'Cost price (₹)', '400'), num('price', 'Selling price (₹)', '500')],
    run: v => {
      const [c, p] = [n(v.cost), n(v.price)];
      if (bad(c, p) || !p) return ASK;
      const r = C.profit(c, p);
      return { rows: [[r.profit < 0 ? 'Loss per item' : 'Profit per item', `₹${C.inNumber(Math.abs(r.profit))}`], ['Margin (on selling price)', `${C.round(r.margin, 2)}%`], ['Markup (on cost)', c ? `${C.round(r.markup, 2)}%` : 'not defined']] };
    },
  },
  'youtube-title-length-checker': {
    fields: [{ id: 'title', label: 'Video title', type: 'text', def: 'How to make soft roti at home: 5 mistakes to avoid' }],
    run: v => ({
      preview: (
        <>
          {meter('Characters', v.title.length, 100)}
          <div className="preview"><small>Narrow screen, about 60 characters</small><b>{C.hashTitle(v.title, 60)}</b></div>
          <div className="preview"><small>Small suggestion card, about 45 characters</small><b>{C.hashTitle(v.title, 45)}</b></div>
        </>
      ),
    }),
  },
  'bigha-to-acre-converter': {
    fields: [num('bigha', 'Bigha', '5'), { id: 'state', label: 'Where is the land?', type: 'select', def: 'punjab', options: BIGHAS }, num('own', 'Own size: square yards (gaj) in 1 bigha', '3025')],
    run: v => {
      const bigha = n(v.bigha);
      const size = v.state === 'custom' ? n(v.own) * 0.83612736 : C.BIGHA[v.state as keyof typeof C.BIGHA];
      if (bad(bigha, size) || !size) return ASK;
      const m2 = bigha * size;
      return { rows: [['Acre', C.inNumber(C.bighaToAcre(bigha, size), 4)], ['Hectare', C.inNumber(m2 / 10000, 4)], ['Gaj (square yard)', C.inNumber(m2 / 0.83612736)], ['Square metre', C.inNumber(m2)], ['1 bigha used', `${C.inNumber(size)} sq m`]] };
    },
  },
  'npk-fertilizer-calculator': {
    fields: [num('n', 'Nitrogen N (kg per acre)', '50'), num('p', 'Phosphorus P₂O₅ (kg per acre)', '25'), num('k', 'Potash K₂O (kg per acre)', '12'), num('area', 'Area (acres)', '1')],
    run: v => {
      const [a, b, c, area] = [n(v.n), n(v.p), n(v.k), n(v.area)];
      if (bad(a, b, c, area)) return ASK;
      const f = C.fertilizer(a * area, b * area, c * area);
      const bag = (kg: number, size: number) => `${C.inNumber(kg, 1)} kg (${C.inNumber(kg / size, 1)} bags of ${size} kg)`;
      const rows: [string, string][] = [['Urea (46% N)', bag(f.urea, 45)], ['DAP (18-46-0)', bag(f.dap, 50)], ['MOP (60% K₂O)', bag(f.mop, 50)]];
      if (f.extraN > 0.05) rows.push(['Note', `DAP alone gives ${C.inNumber(f.extraN, 1)} kg more nitrogen than you asked for`]);
      return { rows };
    },
  },
  'fuel-cost-calculator': {
    fields: [num('km', 'Distance (km)', '300'), num('kmpl', 'Mileage (km per litre)', '18'), num('price', 'Fuel price (₹ per litre)', '100'), num('people', 'People sharing', '1', 1), { id: 'back', label: 'Return journey too', type: 'checkbox', def: '' }],
    run: v => {
      const [km, kmpl, price, people] = [n(v.km), n(v.kmpl), n(v.price), n(v.people)];
      if (bad(km, kmpl, price, people) || !kmpl || people < 1) return ASK;
      const f = C.fuel(v.back === 'yes' ? km * 2 : km, kmpl, price, people);
      return { rows: [['Fuel needed', `${C.inNumber(f.litres, 1)} litres`], ['Fuel cost', C.rupees(f.cost)], ['Each person', C.rupees(f.each)]] };
    },
  },
  'time-zone-converter': {
    fields: [{ id: 'when', label: 'Date and time', type: 'datetime-local', def: '2027-01-15T18:00' }, { id: 'zone', label: 'In this place', type: 'select', def: 'Asia/Kolkata', options: ZONES }],
    run: v => {
      const at = C.fromZone(v.when, v.zone);
      return at ? { rows: ZONES.filter(([z]) => z !== v.zone).map(([z, label]) => [label, C.inZone(at, z)]) } : 'Pick a date and time.';
    },
  },
  'recipe-scaler': {
    fields: [num('from', 'Recipe is for (people)', '4', 1), num('to', 'You want to cook for', '10', 1), { id: 'list', label: 'Ingredients, one per line, amount first', type: 'textarea', def: '2 cup atta\n1/2 tsp salt\n1 1/2 cup water\n3 tbsp ghee' }],
    run: v => {
      const [a, b] = [n(v.from), n(v.to)];
      if (!(a > 0 && b > 0)) return 'Enter the number of people.';
      return { text: v.list.split('\n').map(l => C.scaleLine(l, b / a)).join('\n'), rows: [['Multiplied by', String(C.round(b / a, 2))]] };
    },
  },
  'wedding-budget-calculator': {
    fields: [num('budget', 'Total budget (₹)', '800000'), num('guests', 'Guests', '300', 1), { id: 'items', label: 'Costs, one per line as name: amount', type: 'textarea', def: 'Venue: 150000\nFood: 300000\nClothes: 100000\nDecoration: 80000\nPhotography: 60000' }],
    run: v => {
      const [budget, guests] = [n(v.budget), n(v.guests)];
      if (bad(budget, guests) || guests < 1) return ASK;
      const items = v.items.split('\n').map(l => Number(l.split(':').pop()!.replace(/[,₹\s]/g, ''))).filter(x => Number.isFinite(x) && x > 0);
      const total = items.reduce((s, x) => s + x, 0);
      return { rows: [['Total cost', C.rupees(total)], [total > budget ? 'Over budget by' : 'Left in budget', C.rupees(Math.abs(budget - total))], ['Cost per guest', C.rupees(total / guests)]] };
    },
  },
  'krutidev-to-unicode-converter': {
    fields: [{ id: 'text', label: 'Kruti Dev text', type: 'textarea', def: 'Hkkjr esjk ns\'k gSA' }],
    run: v => (v.text.trim() ? { text: C.krutiToUnicode(v.text) } : 'Paste Kruti Dev text above.'),
  },
  'meta-tag-length-checker': {
    fields: [{ id: 'title', label: 'Page title', type: 'text', def: 'Fresh Sweets Delivered in Jaipur | Sharma Mithai' }, { id: 'desc', label: 'Meta description', type: 'textarea', def: 'Order kaju katli, ghewar and laddoo made fresh each morning. Same day delivery across Jaipur.' }, { id: 'url', label: 'Page address', type: 'text', def: 'example.com/sweets' }],
    run: v => ({
      preview: (
        <>
          {meter('Title characters', v.title.length, 60)}
          {meter('Description characters', v.desc.length, 155)}
          <div className="preview serp"><small>{v.url}</small><b>{C.hashTitle(v.title, 60)}</b><p>{C.hashTitle(v.desc, 155)}</p></div>
        </>
      ),
    }),
  },
  'color-contrast-checker': {
    fields: [{ id: 'fg', label: 'Text colour', type: 'color', def: '#1f2937' }, { id: 'bg', label: 'Background colour', type: 'color', def: '#ffffff' }],
    run: v => {
      const r = C.contrast(v.fg, v.bg);
      if (r === null) return 'Pick two colours.';
      const pass = (min: number) => (r >= min ? 'Pass' : 'Fail');
      return {
        rows: [['Contrast ratio', `${(Math.floor(r * 100) / 100).toFixed(2)} : 1`], ['Normal text, AA (4.5)', pass(4.5)], ['Large text, AA (3)', pass(3)], ['Normal text, AAA (7)', pass(7)]],
        preview: <div className="preview" style={{ color: v.fg, background: v.bg }}><b style={{ fontSize: '1.4rem' }}>Large heading</b><p>Normal body text to judge by eye. नमस्ते 123</p></div>,
      };
    },
  },
};
