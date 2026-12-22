import type { ReactNode } from 'react';
import * as C from './calc';
import { MORE_FORMS } from './forms2';

export type Field = {
  id: string;
  label: string;
  type: 'number' | 'text' | 'textarea' | 'select' | 'date' | 'datetime-local' | 'color' | 'checkbox';
  def?: string;
  options?: [value: string, label: string][];
  min?: number;
  max?: number;
  step?: string;
  /** Filled in the browser when the page opens, for values like the current time. `def` is only the pre-rendered placeholder. */
  now?: () => string;
};
export type Result = { rows?: [string, string][]; text?: string; preview?: ReactNode };
export type Form = { fields: Field[]; run: (v: Record<string, string>) => Result | string; again?: string };

const num = (id: string, label: string, def: string, min = 0): Field => ({ id, label, type: 'number', def, min, step: 'any' });
const n = (s: string) => (s.trim() === '' ? NaN : Number(s));
const bad = (...x: number[]) => x.some(v => !Number.isFinite(v) || v < 0);
const ASK = 'Fill in all the boxes with numbers of zero or more.';

export const FORMS: Record<string, Form> = {
  'unix-timestamp-converter': {
    fields: [
      { id: 'stamp', label: 'Unix timestamp', type: 'text', def: '1800000000', now: () => String(Math.floor(Date.now() / 1000)) },
      { id: 'date', label: 'Or a date and time (your local time)', type: 'datetime-local' },
    ],
    run: v => {
      const rows: [string, string][] = [];
      const d = C.fromUnix(v.stamp);
      if (d) rows.push(['UTC', d.toUTCString()], ['Your time', d.toLocaleString('en-IN')], ['ISO 8601', d.toISOString()]);
      else if (v.stamp.trim()) rows.push(['Timestamp', 'Digits only, please']);
      const local = v.date ? new Date(v.date) : null;
      if (local && !Number.isNaN(local.getTime())) rows.push(['Seconds for that date', String(Math.floor(local.getTime() / 1000))], ['Milliseconds', String(local.getTime())]);
      return rows.length ? { rows } : 'Paste a timestamp or pick a date.';
    },
  },
  'remove-line-breaks': {
    fields: [
      { id: 'text', label: 'Your text', type: 'textarea', def: 'This paragraph was copied from a PDF,\nso every line ends too early and some infor-\nmation is split.\n\nThis is a second paragraph.' },
      { id: 'keep', label: 'Keep paragraphs', type: 'checkbox', def: 'yes' },
      { id: 'hyphen', label: 'Rejoin hyphenated words', type: 'checkbox', def: 'yes' },
    ],
    run: v => {
      const text = C.removeLineBreaks(v.text, v.keep === 'yes', v.hyphen === 'yes');
      return text ? { text, rows: [['Characters', String(text.length)]] } : 'Paste some text above.';
    },
  },
  'sip-calculator': {
    fields: [num('monthly', 'Monthly investment (₹)', '5000'), num('rate', 'Expected return per year (%)', '12'), num('years', 'Years', '10')],
    run: v => {
      const [m, r, y] = [n(v.monthly), n(v.rate), n(v.years)];
      if (bad(m, r, y) || !y || y > 60 || r > 50) return 'Enter an amount, a return up to 50% and 1 to 60 years.';
      const s = C.sip(m, r, y);
      return { rows: [['Value at the end', C.rupees(s.value)], ['You invest', C.rupees(s.invested)], ['Estimated gain', C.rupees(s.gain)]] };
    },
  },
  'water-intake-calculator': {
    fields: [num('kg', 'Body weight (kg)', '65', 20), num('min', 'Exercise per day (minutes)', '30'), { id: 'hot', label: 'Hot weather', type: 'checkbox', def: '' }],
    run: v => {
      const [kg, min] = [n(v.kg), n(v.min)];
      if (bad(kg, min) || kg < 20 || kg > 250) return 'Enter a weight from 20 to 250 kg.';
      const w = C.water(kg, min, v.hot === 'yes');
      return { rows: [['Rough daily range', `${C.round(w.low, 1)} to ${C.round(w.high, 1)} litres`], ['In 250 ml glasses', `about ${Math.round((w.low * 1000) / 250)} to ${Math.round((w.high * 1000) / 250)}`]] };
    },
  },
  'password-generator': {
    fields: [
      { id: 'length', label: 'Length', type: 'number', def: '16', min: 6, max: 64 },
      { id: 'lower', label: 'Small letters', type: 'checkbox', def: 'yes' },
      { id: 'upper', label: 'Capital letters', type: 'checkbox', def: 'yes' },
      { id: 'digits', label: 'Numbers', type: 'checkbox', def: 'yes' },
      { id: 'symbols', label: 'Symbols', type: 'checkbox', def: 'yes' },
    ],
    again: 'New password',
    run: v => {
      const sets = (Object.keys(C.PASSWORD_SETS) as (keyof typeof C.PASSWORD_SETS)[]).filter(k => v[k] === 'yes').map(k => C.PASSWORD_SETS[k]);
      const length = Math.round(n(v.length));
      if (!sets.length || !(length >= 6 && length <= 64)) return 'Choose 6 to 64 characters and at least one kind.';
      const bits = Math.round(length * Math.log2(sets.join('').length));
      return { text: C.password(length, sets, C.secureRandom), rows: [['Strength', `${bits} bits of randomness`]] };
    },
  },
  'percentage-calculator': {
    fields: [
      num('p', 'What is this percent', '18'), num('of', '…of this number', '2500'),
      num('part', 'This number', '450'), num('whole', '…is what percent of', '600'),
      num('from', 'Change from', '800'), num('to', '…to', '1000'),
    ],
    run: v => {
      const rows: [string, string][] = [];
      if (!bad(n(v.p), n(v.of))) rows.push([`${v.p}% of ${v.of}`, C.inNumber((n(v.p) * n(v.of)) / 100)]);
      if (!bad(n(v.part), n(v.whole)) && n(v.whole)) rows.push([`${v.part} out of ${v.whole}`, `${C.inNumber((n(v.part) / n(v.whole)) * 100)}%`]);
      const c = C.percentChange(n(v.from), n(v.to));
      if (c !== null && Number.isFinite(c)) rows.push([`From ${v.from} to ${v.to}`, `${C.inNumber(Math.abs(c))}% ${c < 0 ? 'decrease' : 'increase'}`]);
      return rows.length ? { rows } : ASK;
    },
  },
};

Object.assign(FORMS, MORE_FORMS);
