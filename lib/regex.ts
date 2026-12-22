// Regex Tester: running patterns safely off the page, explaining them, and turning them into code.

export type Group = { name?: string; value: string | undefined; start: number; end: number };
export type Match = { index: number; end: number; text: string; groups: Group[] };
export type Mode = 'match' | 'replace' | 'split';
export type Job = { pattern: string; flags: string; text: string; replace: string; lines?: boolean };
export type Line = { text: string; match: string | null };
export type Outcome =
  | { ok: true; matches: Match[]; capped: boolean; replaced: string; split: string[]; lines: Line[]; ms: number }
  | { ok: false; error: string };

export const MAX_MATCHES = 1000;
export const TIMEOUT = 1500;

/** Runs inside a worker. Kept as plain JS text so it needs no bundler setup. */
export const WORKER_SOURCE = String.raw`
const MAX = ${MAX_MATCHES};
onmessage = (e) => {
  const { pattern, flags, text, replace } = e.data;
  const t0 = performance.now();
  let re;
  try { re = new RegExp(pattern, flags.replace(/[gd]/g, '') + 'gd'); }
  catch (err) { postMessage({ ok: false, error: 'Invalid pattern: ' + String(err.message || err).replace(/^Invalid regular expression: \/[\s\S]*\/[a-z]*: /, '') }); return; }
  // Group names in order of their opening bracket, so group n knows its name
  const names = [];
  for (let i = 0, cls = false; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '\\') { i++; continue; }
    if (cls) { if (c === ']') cls = false; continue; }
    if (c === '[') { cls = true; continue; }
    if (c !== '(') continue;
    if (pattern[i + 1] !== '?') { names.push(undefined); continue; }
    const n = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(pattern.slice(i));
    if (n) names.push(n[1]);
  }
  const matches = [];
  let capped = false, m;
  re.lastIndex = 0;
  while ((m = re.exec(text))) {
    if (matches.length >= MAX) { capped = true; break; }
    const groups = [];
    for (let i = 1; i < m.length; i++) {
      const span = m.indices[i];
      groups.push({ name: names[i - 1], value: m[i], start: span ? span[0] : -1, end: span ? span[1] : -1 });
    }
    matches.push({ index: m.index, end: m.index + m[0].length, text: m[0], groups });
    if (m[0] === '') re.lastIndex += (flags.includes('u') || flags.includes('v')) && text.codePointAt(re.lastIndex) > 0xffff ? 2 : 1;
    if (!flags.includes('g')) break;
  }
  let replaced = '', split = [];
  try {
    const r2 = new RegExp(pattern, flags.replace('d', ''));
    replaced = text.replace(r2, replace);
    split = text.split(r2);
  } catch {}
  // Each line tested on its own, as a list of inputs would be in a form or a log
  const lines = [];
  if (e.data.lines) {
    const r3 = new RegExp(pattern, flags.replace(/[gdy]/g, ''));
    for (const line of text.split(/\r?\n/).slice(0, 500)) { const hit = r3.exec(line); lines.push({ text: line, match: hit ? hit[0] : null }); }
  }
  postMessage({ ok: true, matches, capped, replaced, split, lines, ms: performance.now() - t0 });
};
`;

/** One worker at a time; a run that takes too long is killed and reported, not left to freeze the page. */
export class Runner {
  private worker: Worker | null = null;
  private url: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private id = 0;

  private spawn() {
    this.url ??= URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));
    this.worker = new Worker(this.url);
  }

  run(job: Job): Promise<Outcome | null> {
    const id = ++this.id;
    if (!this.worker) this.spawn();
    clearTimeout(this.timer);
    return new Promise(resolve => {
      const w = this.worker!;
      w.onmessage = (e: MessageEvent<Outcome>) => { if (id === this.id) { clearTimeout(this.timer); resolve(e.data); } };
      w.onerror = () => { if (id === this.id) { clearTimeout(this.timer); resolve({ ok: false, error: 'The pattern could not run.' }); } };
      this.timer = setTimeout(() => {
        if (id !== this.id) return;
        // Catastrophic backtracking: stop the worker and start a fresh one next time
        w.terminate();
        this.worker = null;
        resolve({ ok: false, error: `Stopped after ${TIMEOUT / 1000} s. The pattern backtracks too much on this text, often from nested repeats like (a+)+. Make the repeats more specific.` });
      }, TIMEOUT);
      w.postMessage(job);
    });
  }

  dispose() {
    clearTimeout(this.timer);
    this.worker?.terminate();
    if (this.url) URL.revokeObjectURL(this.url);
    this.worker = null; this.url = null;
  }
}

export const FLAGS: [string, string, string][] = [
  ['g', 'global', 'Find every match, not just the first'],
  ['i', 'ignore case', 'A matches a'],
  ['m', 'multiline', '^ and $ match at each line'],
  ['s', 'dot all', '. also matches new lines'],
  ['u', 'unicode', 'Full Unicode, \\p{…} classes'],
  ['y', 'sticky', 'Match only at lastIndex'],
];

export type Token = { text: string; note: string; depth: number };

const ESCAPES: Record<string, string> = {
  d: 'a digit 0–9', D: 'anything except a digit', w: 'a word character (letter, digit, _)', W: 'anything except a word character',
  s: 'whitespace', S: 'anything except whitespace', b: 'a word boundary', B: 'not a word boundary',
  n: 'a new line', r: 'a carriage return', t: 'a tab', f: 'a form feed', v: 'a vertical tab', '0': 'a NUL character',
};

const quant = (q: string, lazy: boolean) => {
  const base = q === '*' ? 'zero or more times' : q === '+' ? 'one or more times' : q === '?' ? 'optional (zero or one time)'
    : (() => { const m = q.match(/^\{(\d+)(,?)(\d*)\}$/)!; return !m[2] ? `exactly ${m[1]} times` : !m[3] ? `${m[1]} or more times` : `between ${m[1]} and ${m[3]} times`; })();
  return base + (lazy ? ', as few as possible' : '');
};

/** A plain-English line for each part of the pattern. Not a full parser, but covers what people write. */
export function explain(src: string): Token[] {
  const out: Token[] = [];
  let depth = 0;
  let i = 0;
  const push = (text: string, note: string, d = depth) => out.push({ text, note, depth: d });
  while (i < src.length) {
    const ch = src[i];
    const q = src.slice(i).match(/^(\*|\+|\?|\{\d+(?:,\d*)?\})(\??)/);
    if (q && out.length) { push(q[0], `Repeat the previous part ${quant(q[1], !!q[2])}`); i += q[0].length; continue; }
    if (ch === '\\') {
      const n = src[i + 1] ?? '';
      if (n === 'p' || n === 'P') { const m = src.slice(i).match(/^\\[pP]\{([^}]*)\}/); if (m) { push(m[0], `${n === 'P' ? 'Not a' : 'A'} character with Unicode property ${m[1]}`); i += m[0].length; continue; } }
      if (n === 'k') { const m = src.slice(i).match(/^\\k<([^>]+)>/); if (m) { push(m[0], `The same text the group "${m[1]}" matched`); i += m[0].length; continue; } }
      if (n === 'u') { const m = src.slice(i).match(/^\\u(\{[0-9a-fA-F]+\}|[0-9a-fA-F]{4})/); if (m) { push(m[0], `The character U+${m[1].replace(/[{}]/g, '').toUpperCase()}`); i += m[0].length; continue; } }
      if (n === 'x') { const m = src.slice(i).match(/^\\x[0-9a-fA-F]{2}/); if (m) { push(m[0], `The character with code 0x${m[0].slice(2)}`); i += m[0].length; continue; } }
      if (/[1-9]/.test(n)) { const m = src.slice(i).match(/^\\\d+/)!; push(m[0], `The same text group ${m[0].slice(1)} matched`); i += m[0].length; continue; }
      push(src.slice(i, i + 2), ESCAPES[n] ? `Matches ${ESCAPES[n]}` : `The character "${n}" itself`);
      i += 2; continue;
    }
    if (ch === '[') {
      let j = i + 1;
      if (src[j] === '^') j++;
      if (src[j] === ']') j++;
      while (j < src.length && src[j] !== ']') j += src[j] === '\\' ? 2 : 1;
      const cls = src.slice(i, j + 1);
      const neg = cls[1] === '^';
      const body = cls.slice(neg ? 2 : 1, -1);
      push(cls, `${neg ? 'Any one character except' : 'One character from'}: ${body.replace(/\\d/g, 'digits').replace(/\\w/g, 'word characters').replace(/\\s/g, 'whitespace') || '(nothing)'}`);
      i = j + 1; continue;
    }
    if (ch === '(') {
      const m = src.slice(i).match(/^\((\?:|\?=|\?!|\?<=|\?<!|\?<([A-Za-z_$][\w$]*)>)?/)!;
      const kind = m[1];
      const note = !kind ? 'Start of capture group' : kind === '?:' ? 'Start of group (no capture)' : kind === '?=' ? 'Start of lookahead: followed by' : kind === '?!' ? 'Start of negative lookahead: not followed by'
        : kind === '?<=' ? 'Start of lookbehind: preceded by' : kind === '?<!' ? 'Start of negative lookbehind: not preceded by' : `Start of named group "${m[2]}"`;
      push(m[0], note); depth++; i += m[0].length; continue;
    }
    if (ch === ')') { depth = Math.max(0, depth - 1); push(')', 'End of group'); i++; continue; }
    if (ch === '|') { push('|', 'Or'); i++; continue; }
    if (ch === '^') { push('^', 'Start of the text (or line with m)'); i++; continue; }
    if (ch === '$') { push('$', 'End of the text (or line with m)'); i++; continue; }
    if (ch === '.') { push('.', 'Any character except a new line (any at all with s)'); i++; continue; }
    // Runs of plain characters read better together
    const lit = src.slice(i).match(/^[^\\[\]().|^$*+?{}]+/);
    if (lit) {
      // Leave the last character alone when a quantifier follows, since it applies to that one character
      let t = lit[0];
      if (t.length > 1 && /^[*+?{]/.test(src[i + t.length] ?? '')) t = t.slice(0, -1);
      push(t, t.length === 1 ? `The character "${t}"` : `The text "${t}"`);
      i += t.length; continue;
    }
    push(ch, `The character "${ch}"`); i++;
  }
  return out;
}

export type Preset = { name: string; pattern: string; flags: string; sample: string };

export const PRESETS: Preset[] = [
  { name: 'Email address', pattern: '[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+', flags: 'gi', sample: 'Write to hello@kradexo.com or sales.team+india@example.co.in today.' },
  { name: 'Web link', pattern: 'https?:\\/\\/[^\\s/$.?#].[^\\s]*', flags: 'gi', sample: 'Docs at https://kradexo.com/developer and http://example.org/a?b=1.' },
  { name: 'Indian mobile', pattern: '(?:\\+91[\\s-]?)?[6-9]\\d{9}\\b', flags: 'g', sample: 'Call +91 9876543210 or 8123456789, not 1234567890.' },
  { name: 'PIN code', pattern: '\\b[1-9]\\d{5}\\b', flags: 'g', sample: 'Delhi 110001, Mumbai 400001, bad 012345.' },
  { name: 'Date (YYYY-MM-DD)', pattern: '(?<year>\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])', flags: 'g', sample: 'Released 2026-12-19, patched 2026-12-22; 2026-13-01 is not a date.' },
  { name: 'IPv4 address', pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b', flags: 'g', sample: 'Server 192.168.1.10, gateway 10.0.0.1, invalid 300.1.1.1.' },
  { name: 'Hex colour', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', flags: 'g', sample: 'Brand #0e7490, text #222, wrong #12345.' },
  { name: 'GSTIN', pattern: '\\b\\d{2}[A-Z]{5}\\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\\b', flags: 'g', sample: 'GSTIN 27AAPFU0939F1ZV on the invoice.' },
  { name: 'Duplicate words', pattern: '\\b(\\w+)\\s+\\1\\b', flags: 'gi', sample: 'This is is a test of the the tool.' },
  { name: 'Trailing spaces', pattern: '[ \\t]+$', flags: 'gm', sample: 'line one   \nline two\t\nline three' },
];


export type Flavor = 'js' | 'java' | 'pcre';
export const FLAVORS: [Flavor, string][] = [['js', 'JavaScript'], ['java', 'Java / Android'], ['pcre', 'PCRE (PHP)']];

const POSIX: Record<string, string> = {
  alpha: 'a-zA-Z', digit: '0-9', alnum: 'a-zA-Z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', blank: ' \\t',
  xdigit: '0-9a-fA-F', punct: '!-\\/:-@\\[-`{-~', word: '\\w', cntrl: '\\x00-\\x1f\\x7f', print: '\\x20-\\x7e', graph: '\\x21-\\x7e',
};
const JAVA_PROPS: Record<string, string> = {
  Alpha: 'alpha', Digit: 'digit', Alnum: 'alnum', Upper: 'upper', Lower: 'lower', Space: 'space', Blank: 'blank', XDigit: 'xdigit', Punct: 'punct',
  Cntrl: 'cntrl', Print: 'print', Graph: 'graph', ASCII: '', javaLowerCase: 'lower', javaUpperCase: 'upper', javaWhitespace: 'space',
};

export type Translated = { pattern: string; flags: string; replace: string; warnings: string[] };

/**
 * The browser only has a JavaScript engine, so Java and PCRE patterns are rewritten into JavaScript before they run.
 * Syntax that differs is converted; features JavaScript lacks are approximated and reported, never silently dropped.
 */
export function translate(src: string, flags: string, replace: string, flavor: Flavor): Translated {
  const warn = new Set<string>();
  let fl = flags.replace(/x/g, '');
  let extended = flags.includes('x');
  if (flavor === 'js') return { pattern: src, flags: fl, replace, warnings: [] };
  let p = src;
  // Inline flags at the very start: (?i), (?ims), (?x)
  const lead = p.match(/^\(\?([imsxu]+)\)/);
  if (lead) {
    p = p.slice(lead[0].length);
    for (const f of lead[1]) { if (f === 'x') extended = true; else if (!fl.includes(f)) fl += f; }
  }
  if (/\(\?[imsx-]+(?::|\))/.test(p)) warn.add('Inline flags in the middle of a pattern, like (?i:…), are not supported in this tester.');
  let out = '';
  let cls = false;
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    const rest = p.slice(i);
    if (extended && !cls) {
      if (/\s/.test(c)) continue;
      if (c === '#') { const nl = p.indexOf('\n', i); i = nl === -1 ? p.length : nl; continue; }
    }
    if (c === '\\') {
      const n = p[i + 1] ?? '';
      if (n === 'Q') { const end = p.indexOf('\\E', i + 2); const lit = p.slice(i + 2, end === -1 ? p.length : end); out += lit.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&'); i = end === -1 ? p.length : end + 1; continue; }
      if (!cls && n === 'A') { out += '(?<![\\s\\S])'; i++; continue; }
      if (!cls && n === 'z') { out += '(?![\\s\\S])'; i++; continue; }
      if (!cls && n === 'Z') { out += '(?=\\n?(?![\\s\\S]))'; i++; continue; }
      if (!cls && n === 'G') { warn.add('\\G (end of previous match) is not supported; it was removed.'); i++; continue; }
      if (n === 'h') { out += cls ? ' \\t' : '[ \\t]'; i++; continue; }
      if (n === 'H') { out += cls ? '' : '[^ \\t]'; if (cls) warn.add('\\H inside [] is not supported.'); i++; continue; }
      if (n === 'R' && !cls) { out += '(?:\\r\\n|[\\n\\r\\u2028\\u2029\\v\\f\\x85])'; i++; continue; }
      if (n === 'p' || n === 'P') {
        const m = rest.match(/^\\[pP]\{(?:Is)?([A-Za-z]+)\}/);
        if (m && m[1] in JAVA_PROPS && flavor === 'java') {
          const body = POSIX[JAVA_PROPS[m[1]]] ?? '\\x00-\\x7f';
          if (n === 'P' && cls) warn.add(`\\P{${m[1]}} inside [] is not supported.`);
          out += cls ? body : `[${n === 'P' ? '^' : ''}${body}]`;
          i += m[0].length - 1; continue;
        }
        if (m && !fl.includes('u')) { fl += 'u'; warn.add('Unicode property classes need full Unicode, so the u flag was turned on.'); }
      }
      out += c + n; i++; continue;
    }
    if (cls) {
      const px = rest.match(/^\[:(\^?)([a-z]+):\]/);
      if (px && flavor === 'pcre') {
        if (px[2] in POSIX && !px[1]) { out += POSIX[px[2]]; i += px[0].length - 1; continue; }
        warn.add(`[:${px[1]}${px[2]}:] is not supported.`);
      }
      if (c === '[' && flavor === 'java') warn.add('Java nested classes and && intersections, like [a-z&&[^aeiou]], are not supported.');
      if (c === ']') cls = false;
      out += c; continue;
    }
    if (c === '[') { cls = true; out += c; if (p[i + 1] === '^') { out += '^'; i++; } if (p[i + 1] === ']') { out += '\\]'; i++; } continue; }
    if (c === '(' && p[i + 1] === '?') {
      const named = rest.match(/^\(\?P?<([A-Za-z_]\w*)>/) ?? rest.match(/^\(\?'([A-Za-z_]\w*)'/);
      if (named) { out += `(?<${named[1]}>`; i += named[0].length - 1; continue; }
      const back = rest.match(/^\(\?P=([A-Za-z_]\w*)\)/);
      if (back) { out += `\\k<${back[1]}>`; i += back[0].length - 1; continue; }
      if (p[i + 2] === '>') { warn.add('Atomic groups (?>…) are treated as plain groups, so backtracking can differ.'); out += '(?:'; i += 2; continue; }
      if (p[i + 2] === '#') { const end = p.indexOf(')', i); i = end === -1 ? p.length : end; continue; }
      if (/^\(\?(?:R|\d+|&|P>)/.test(rest)) warn.add('Recursion like (?R) is not supported in JavaScript.');
      if (/^\(\?<[=!]/.test(rest)) {
        // Java needs a bounded lookbehind and PCRE a fixed-length one; JavaScript accepts any, so flag the difference
        let depth = 0, j = i;
        for (; j < p.length; j++) { if (p[j] === '\\') { j++; continue; } if (p[j] === '(') depth++; if (p[j] === ')' && --depth === 0) break; }
        if (/(?<!\\)[*+]|\{\d+,\}/.test(p.slice(i, j))) warn.add(`${flavor === 'java' ? 'Java' : 'PCRE'} rejects a lookbehind of unlimited length; it only works here.`);
      }
    }
    // Possessive quantifiers: a++ a*+ a?+ a{2}+
    if (c === '+' && /(?:^|[^\\])(?:[*+?]|\{\d+(?:,\d*)?\})$/.test(out)) { warn.add('Possessive quantifiers like a++ are treated as greedy ones, so backtracking can differ.'); continue; }
    out += c;
  }
  let rep = replace;
  if (flavor === 'java') rep = rep.replace(/\$\{([A-Za-z_]\w*)\}/g, '$<$1>').replace(/\\\$/g, '$$$$');
  if (flavor === 'pcre') rep = rep.replace(/\$\{(\d+)\}/g, '$$$1').replace(/\\(\d)/g, '$$$1');
  return { pattern: out, flags: fl, replace: rep, warnings: [...warn] };
}

export type Lang = 'js' | 'kotlin' | 'java' | 'python' | 'php';
export const LANGS: [Lang, string][] = [['js', 'JavaScript'], ['kotlin', 'Kotlin'], ['java', 'Java'], ['python', 'Python'], ['php', 'PHP']];

const jsStr = (s: string) => JSON.stringify(s);
const ktStr = (s: string) => JSON.stringify(s).replace(/\$/g, '\\$');
const pyStr = (s: string) => `r'${s.replace(/'/g, "\\'")}'`;
const phpStr = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/**
 * Ready-to-paste code. The pattern is first made valid JavaScript (from any flavour),
 * then written out with each language's own spelling of named groups, flags and replacement references.
 */
export function code(lang: Lang, pattern: string, flags: string, mode: Mode, replace: string, flavor: Flavor = 'js'): string {
  const t = translate(pattern, flags, replace, flavor);
  // Java, Kotlin and PHP read Java/PCRE syntax natively, so keep the user's own pattern when it came from there
  const native = flavor === 'js' ? t.pattern : pattern;
  // Inline flags like (?i) stay in a native pattern, so only the ticked flags become options
  const fl = flavor === 'js' ? t.flags : flags;
  const has = (c: string) => fl.includes(c);
  if (lang === 'js') {
    const lit = `/${t.pattern.replace(/(^|[^\\])\//g, '$1\\/') || '(?:)'}/${t.flags}`;
    if (mode === 'replace') return `const result = text.replace(${lit}, ${jsStr(t.replace)});`;
    if (mode === 'split') return `const parts = text.split(${lit});`;
    return has('g')
      ? `const re = ${lit};\nfor (const m of text.matchAll(re)) {\n  console.log(m.index, m[0], m.groups);\n}`
      : `const m = text.match(${lit});\nif (m) console.log(m.index, m[0], m.groups);`;
  }
  // Java and Kotlin: ${name} in replacements, and named groups as (?<name>)
  const javaRep = t.replace.replace(/\$<([A-Za-z_]\w*)>/g, '${$1}').replace(/\$&/g, '$0');
  if (lang === 'kotlin') {
    const opts = [has('i') && 'RegexOption.IGNORE_CASE', has('m') && 'RegexOption.MULTILINE', has('s') && 'RegexOption.DOT_MATCHES_ALL', has('x') && 'RegexOption.COMMENTS'].filter(Boolean);
    const decl = `val re = Regex(${ktStr(native)}${opts.length === 1 ? `, ${opts[0]}` : opts.length ? `, setOf(${opts.join(', ')})` : ''})`;
    if (mode === 'replace') return `${decl}\nval result = re.replace(text, ${ktStr(javaRep)})`;
    if (mode === 'split') return `${decl}\nval parts = re.split(text)`;
    return has('g')
      ? `${decl}\nre.findAll(text).forEach { m ->\n    println("\${m.range.first} \${m.value} \${m.groupValues}")\n}`
      : `${decl}\nre.find(text)?.let { m -> println("\${m.range.first} \${m.value}") }`;
  }
  if (lang === 'java') {
    const map: Record<string, string> = { i: 'Pattern.CASE_INSENSITIVE', m: 'Pattern.MULTILINE', s: 'Pattern.DOTALL', u: 'Pattern.UNICODE_CASE', x: 'Pattern.COMMENTS' };
    const f = [...fl].map(c => map[c]).filter(Boolean);
    const decl = `Pattern p = Pattern.compile(${jsStr(native)}${f.length ? `, ${f.join(' | ')}` : ''});`;
    if (mode === 'replace') return `${decl}\nString result = p.matcher(text).replaceAll(${jsStr(javaRep)});`;
    if (mode === 'split') return `${decl}\nString[] parts = p.split(text);`;
    return `${decl}\nMatcher m = p.matcher(text);\n${has('g') ? 'while' : 'if'} (m.find()) {\n    System.out.println(m.start() + " " + m.group());\n}`;
  }
  if (lang === 'python') {
    const map: Record<string, string> = { i: 're.IGNORECASE', m: 're.MULTILINE', s: 're.DOTALL', x: 're.VERBOSE' };
    const f = [...fl].map(c => map[c]).filter(Boolean);
    const kw = f.length ? `, flags=${f.join(' | ')}` : '';
    // Python spells named groups (?P<name>...) and replacement refs \g<name>
    const py = t.pattern.replace(/\(\?<([A-Za-z_]\w*)>/g, '(?P<$1>').replace(/\\k<([A-Za-z_]\w*)>/g, '(?P=$1)');
    if (mode === 'replace') return `import re\n\nresult = re.sub(${pyStr(py)}, ${pyStr(t.replace.replace(/\$<([A-Za-z_]\w*)>/g, '\\g<$1>').replace(/\$(\d+)/g, '\\g<$1>').replace(/\$&/g, '\\g<0>'))}, text${kw})`;
    if (mode === 'split') return `import re\n\nparts = re.split(${pyStr(py)}, text${kw})`;
    return has('g')
      ? `import re\n\nfor m in re.finditer(${pyStr(py)}, text${f.length ? `, ${f.join(' | ')}` : ''}):\n    print(m.start(), m.group(0), m.groupdict())`
      : `import re\n\nm = re.search(${pyStr(py)}, text${f.length ? `, ${f.join(' | ')}` : ''})\nif m:\n    print(m.start(), m.group(0), m.groupdict())`;
  }
  const mods = [...fl].filter(c => 'imsxu'.includes(c)).join('');
  const lit = phpStr(`/${native.replace(/(^|[^\\])\//g, '$1\\/')}/${mods}`);
  const names = groupNames(t.pattern);
  const phpRep = t.replace.replace(/\$<([A-Za-z_]\w*)>/g, (_, n) => `\${${names.indexOf(n) + 1}}`).replace(/\$&/g, '$0');
  if (mode === 'replace') return `$result = preg_replace(${lit}, ${phpStr(phpRep)}, $text);`;
  if (mode === 'split') return `$parts = preg_split(${lit}, $text);`;
  return has('g')
    ? `preg_match_all(${lit}, $text, $matches, PREG_SET_ORDER | PREG_OFFSET_CAPTURE);\nforeach ($matches as $m) {\n    echo $m[0][1] . ' ' . $m[0][0] . "\\n";\n}`
    : `if (preg_match(${lit}, $text, $m, PREG_OFFSET_CAPTURE)) {\n    echo $m[0][1] . ' ' . $m[0][0] . "\\n";\n}`;
}

export type Saved = { name: string; pattern: string; flags: string; flavor: Flavor; replace: string; at: number };
export const SAVED_KEY = 'kx-rx-saved';
export const SETS_KEY = 'kx-rx-sets';

/** Capture group names by number (undefined for unnamed groups). */
export function groupNames(pattern: string): (string | undefined)[] {
  const names: (string | undefined)[] = [];
  for (let i = 0, cls = false; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '\\') { i++; continue; }
    if (cls) { if (c === ']') cls = false; continue; }
    if (c === '[') { cls = true; continue; }
    if (c !== '(') continue;
    if (pattern[i + 1] !== '?') { names.push(undefined); continue; }
    const n = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(pattern.slice(i));
    if (n) names.push(n[1]);
  }
  return names;
}

/** Splits text into plain and matched pieces for highlighting. */
export function pieces(text: string, matches: Match[]): { text: string; hit?: number }[] {
  const out: { text: string; hit?: number }[] = [];
  let at = 0;
  matches.forEach((m, n) => {
    if (m.index < at) return;
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ text: text.slice(m.index, m.end), hit: n });
    at = m.end;
  });
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
