// Typing Master: key maps, passages and scoring. No browser code here, so tests can import it.

// ---------- InScript (Hindi) ----------
// Checked against two published maps: Microsoft's Devanagari - INSCRIPT (KBDINDEV.DLL, kbdlayout.info/kbdindev)
// and the XKB "in(deva)" layout of xkeyboard-config. Keys are PHYSICAL keys (KeyboardEvent.code), so
// a normal QWERTY keyboard types Hindi without any OS setting. Shifted Digit3..Digit8 are the standard
// InScript conjunct keys (्र, र्, ज्ञ, त्र, क्ष, श्र).
export type KeyPair = [normal: string, shifted: string];

export const INSCRIPT: Record<string, KeyPair> = {
  Backquote: ['\u094A', '\u0912'],
  Digit1: ['1', '\u090D'], Digit2: ['2', '\u0945'],
  Digit3: ['3', '\u094D\u0930'], Digit4: ['4', '\u0930\u094D'], Digit5: ['5', '\u091C\u094D\u091E'],
  Digit6: ['6', '\u0924\u094D\u0930'], Digit7: ['7', '\u0915\u094D\u0937'], Digit8: ['8', '\u0936\u094D\u0930'],
  Digit9: ['9', '('], Digit0: ['0', ')'],
  Minus: ['-', '\u0903'], Equal: ['\u0943', '\u090B'],
  KeyQ: ['\u094C', '\u0914'], KeyW: ['\u0948', '\u0910'], KeyE: ['\u093E', '\u0906'], KeyR: ['\u0940', '\u0908'],
  KeyT: ['\u0942', '\u090A'], KeyY: ['\u092C', '\u092D'], KeyU: ['\u0939', '\u0919'], KeyI: ['\u0917', '\u0918'],
  KeyO: ['\u0926', '\u0927'], KeyP: ['\u091C', '\u091D'], BracketLeft: ['\u0921', '\u0922'], BracketRight: ['\u093C', '\u091E'],
  Backslash: ['\u0949', '\u0911'],
  KeyA: ['\u094B', '\u0913'], KeyS: ['\u0947', '\u090F'], KeyD: ['\u094D', '\u0905'], KeyF: ['\u093F', '\u0907'],
  KeyG: ['\u0941', '\u0909'], KeyH: ['\u092A', '\u092B'], KeyJ: ['\u0930', '\u0931'], KeyK: ['\u0915', '\u0916'],
  KeyL: ['\u0924', '\u0925'], Semicolon: ['\u091A', '\u091B'], Quote: ['\u091F', '\u0920'],
  KeyZ: ['\u0946', '\u090E'], KeyX: ['\u0902', '\u0901'], KeyC: ['\u092E', '\u0923'], KeyV: ['\u0928', '\u0929'],
  KeyB: ['\u0935', '\u0934'], KeyN: ['\u0932', '\u0933'], KeyM: ['\u0938', '\u0936'],
  Comma: [',', '\u0937'], Period: ['.', '\u0964'], Slash: ['\u092F', '\u095F'],
  Space: [' ', ' '],
};

// US QWERTY, the keyboard most people in India own.
export const QWERTY: Record<string, KeyPair> = {
  Backquote: ['`', '~'], Digit1: ['1', '!'], Digit2: ['2', '@'], Digit3: ['3', '#'], Digit4: ['4', '$'], Digit5: ['5', '%'],
  Digit6: ['6', '^'], Digit7: ['7', '&'], Digit8: ['8', '*'], Digit9: ['9', '('], Digit0: ['0', ')'], Minus: ['-', '_'], Equal: ['=', '+'],
  KeyQ: ['q', 'Q'], KeyW: ['w', 'W'], KeyE: ['e', 'E'], KeyR: ['r', 'R'], KeyT: ['t', 'T'], KeyY: ['y', 'Y'], KeyU: ['u', 'U'], KeyI: ['i', 'I'], KeyO: ['o', 'O'], KeyP: ['p', 'P'],
  BracketLeft: ['[', '{'], BracketRight: [']', '}'], Backslash: ['\\', '|'],
  KeyA: ['a', 'A'], KeyS: ['s', 'S'], KeyD: ['d', 'D'], KeyF: ['f', 'F'], KeyG: ['g', 'G'], KeyH: ['h', 'H'], KeyJ: ['j', 'J'], KeyK: ['k', 'K'], KeyL: ['l', 'L'],
  Semicolon: [';', ':'], Quote: ["'", '"'],
  KeyZ: ['z', 'Z'], KeyX: ['x', 'X'], KeyC: ['c', 'C'], KeyV: ['v', 'V'], KeyB: ['b', 'B'], KeyN: ['n', 'N'], KeyM: ['m', 'M'],
  Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'], Space: [' ', ' '],
};

export const ROWS = [
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
  ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'],
  ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'],
  ['Space'],
];

export type Finger = 'LP' | 'LR' | 'LM' | 'LI' | 'RI' | 'RM' | 'RR' | 'RP' | 'TH';
export const FINGER_NAMES: Record<Finger, string> = { LP: 'left little', LR: 'left ring', LM: 'left middle', LI: 'left index', RI: 'right index', RM: 'right middle', RR: 'right ring', RP: 'right little', TH: 'thumb' };
// Touch-typing finger for each physical key.
export const FINGER: Record<string, Finger> = { Space: 'TH' };
const assign = (f: Finger, codes: string[]) => codes.forEach(c => (FINGER[c] = f));
assign('LP', ['Backquote', 'Digit1', 'KeyQ', 'KeyA', 'KeyZ']);
assign('LR', ['Digit2', 'KeyW', 'KeyS', 'KeyX']);
assign('LM', ['Digit3', 'KeyE', 'KeyD', 'KeyC']);
assign('LI', ['Digit4', 'Digit5', 'KeyR', 'KeyT', 'KeyF', 'KeyG', 'KeyV', 'KeyB']);
assign('RI', ['Digit6', 'Digit7', 'KeyY', 'KeyU', 'KeyH', 'KeyJ', 'KeyN', 'KeyM']);
assign('RM', ['Digit8', 'KeyI', 'KeyK', 'Comma']);
assign('RR', ['Digit9', 'KeyO', 'KeyL', 'Period']);
assign('RP', ['Digit0', 'Minus', 'Equal', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash', 'Semicolon', 'Quote', 'Slash']);
const LEFT = new Set(['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB']);
export const sideOf = (code: string) => (LEFT.has(code) ? 'L' : 'R');

export type LayoutId = 'en' | 'inscript' | 'oshindi';

export const mapFor = (layout: LayoutId) => (layout === 'inscript' ? INSCRIPT : QWERTY);

/** What a physical key types. Returns '' for keys that type nothing here. */
export function charFor(layout: LayoutId, code: string, shift: boolean): string {
  const k = mapFor(layout)[code];
  return k ? k[shift ? 1 : 0] : '';
}

/** Key presses that type `rest` next: the longest output that is a prefix of `rest`. */
export function nextKey(layout: LayoutId, rest: string): { code: string; shift: boolean; out: string } | null {
  if (!rest) return null;
  let best: { code: string; shift: boolean; out: string } | null = null;
  const map = mapFor(layout === 'oshindi' ? 'inscript' : layout);
  for (const [code, pair] of Object.entries(map)) {
    for (const shift of [false, true]) {
      const out = pair[shift ? 1 : 0];
      if (out && rest.startsWith(out) && (!best || out.length > best.out.length)) best = { code, shift, out };
    }
  }
  return best;
}

/** Can this text be typed on the layout? Returns the characters that cannot. */
export function untypeable(layout: LayoutId, text: string): string[] {
  if (layout === 'oshindi') return [];
  const all = new Set<string>();
  for (const pair of Object.values(mapFor(layout))) for (const o of pair) for (const ch of o) all.add(ch);
  all.add('\n');
  return [...new Set([...text].filter(ch => !all.has(ch)))];
}

// ---------- Passages (written for this site) ----------
export const EN_PASSAGES = [
  'A good habit is built one small day at a time. Pick a fixed hour, keep your hands on the home row and type slowly at first. Speed comes by itself once the fingers remember where every key lives.',
  'The market opens early in the morning. Vendors stack tomatoes, onions and green chillies in neat rows while the first buyers walk past with cloth bags. By noon the lanes are loud, crowded and full of the smell of fresh coriander.',
  'When you write a report, start with the main point and keep each paragraph short. Use plain words, check the numbers twice and read the final copy aloud. A clear page saves your reader a great deal of time.',
  'Rain arrived late this year, but when it came the whole town changed. Dust turned to mud, the river grew loud and children ran outside to stand in the water. Farmers looked at the sky and finally smiled.',
  'A train ticket, a small bag and a long window seat are all one needs for a good journey. Fields slide by, tea sellers call out on every platform and strangers share stories before the next station comes.',
  'Typing tests measure two things: how fast you type and how few mistakes you make. A slower run with no errors is worth more than a fast one full of corrections, so aim for accuracy first and speed second.',
  'Our school library is quiet in the afternoon. Sunlight falls across the long tables, a fan hums overhead and someone turns a page now and then. It is the best place to finish homework or to lose an hour in a book.',
  'Before you submit an online form, check your name, date of birth and phone number against your documents. Keep a soft copy of every upload and note down the application number. Small mistakes are easy to fix early and hard to fix later.',
];

export const HI_PASSAGES = [
  'सुबह की ठंडी हवा में टहलना सेहत के लिए बहुत अच्छा होता है। रोज़ थोड़ी देर पैदल चलने से शरीर हल्का रहता है और मन भी शांत रहता है। इसके लिए किसी महँगी चीज़ की ज़रूरत नहीं पड़ती।',
  'हमारे गाँव के बीच एक पुराना कुआँ है। गर्मियों में सब लोग शाम को वहीं बैठकर बातें करते हैं। बच्चे पास के मैदान में खेलते हैं और बुज़ुर्ग अपने पुराने किस्से सुनाते हैं।',
  'अच्छा पत्र लिखने के लिए सरल भाषा का प्रयोग करना चाहिए। पहले अपनी बात साफ़ शब्दों में लिखें, फिर तारीख़ और पता जाँच लें। जो बात ज़रूरी हो उसे सबसे ऊपर रखें ताकि पढ़ने वाले का समय बचे।',
  'बारिश का मौसम आते ही खेतों में हरियाली छा जाती है। किसान सुबह जल्दी उठकर बीज बोते हैं और शाम तक थककर घर लौटते हैं। अच्छी फ़सल की उम्मीद सबके चेहरे पर दिखाई देती है।',
  'टाइपिंग सीखने के लिए रोज़ थोड़ा अभ्यास करना सबसे ज़रूरी है। पहले उँगलियों को सही कुंजियों पर रखना सीखें, फिर गति बढ़ाएँ। गलतियाँ कम हों तो गति अपने आप बढ़ने लगती है।',
  'रेल की खिड़की से बाहर देखना हमेशा अच्छा लगता है। खेत, नदियाँ और छोटे स्टेशन एक के बाद एक गुज़रते जाते हैं। हर स्टेशन पर चाय बेचने वाले की आवाज़ यात्रा को याद रखने लायक बना देती है।',
  'विद्यालय का पुस्तकालय दोपहर में बहुत शांत रहता है। लंबी मेज़ों पर धूप फैली रहती है और कहीं-कहीं पन्ने पलटने की आवाज़ आती है। यहाँ बैठकर पढ़ने में बड़ा आनंद आता है।',
  'ऑनलाइन आवेदन भरते समय अपना नाम, जन्मतिथि और मोबाइल नंबर प्रमाणपत्रों से मिलाकर देखें। हर दस्तावेज़ की एक प्रति अपने पास रखें और आवेदन संख्या लिख लें। शुरू में की गई छोटी गलती आसानी से सुधर जाती है।',
];

// ---------- Beginner lessons ----------
// Drills are built from the key map, so a Hindi drill is always typeable on InScript.
export const LESSONS: { id: string; name: string; keys: string[] }[] = [
  { id: 'home-left', name: 'Home row: left hand', keys: ['KeyA', 'KeyS', 'KeyD', 'KeyF'] },
  { id: 'home-right', name: 'Home row: right hand', keys: ['KeyJ', 'KeyK', 'KeyL', 'Semicolon'] },
  { id: 'home', name: 'Whole home row', keys: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'] },
  { id: 'top', name: 'Top row', keys: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'] },
  { id: 'bottom', name: 'Bottom row', keys: ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'] },
  { id: 'all', name: 'All letter rows', keys: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'] },
];

/** Deterministic pseudo-random so a drill is repeatable in tests. */
export function lessonText(layout: LayoutId, id: string, seed = 7, words = 40): string {
  const lesson = LESSONS.find(l => l.id === id) ?? LESSONS[0];
  const map = mapFor(layout === 'oshindi' ? 'inscript' : layout);
  // Hindi: a lone matra or halant is not a word, so every group starts with a consonant or vowel letter.
  const isMark = (s: string) => /^[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963]/.test(s);
  const glyphs = lesson.keys.map(k => map[k][0]);
  let starts = layout === 'en' ? glyphs : glyphs.filter(g => !isMark(g));
  if (!starts.length) starts = lesson.keys.map(k => map[k][1]).filter(g => !isMark(g)); // all marks on these keys: begin with the vowel on Shift
  let s = seed;
  const rnd = (n: number) => { s = (s * 1664525 + 1013904223) % 4294967296; return s % n; };
  const out: string[] = [];
  for (let i = 0; i < words; i++) {
    const len = 2 + rnd(3);
    let w = '';
    for (let j = 0; j < len; j++) w += j === 0 && layout !== 'en' ? starts[rnd(starts.length)] : glyphs[rnd(glyphs.length)];
    out.push(w);
  }
  return out.join(' ');
}

// ---------- Scoring ----------
export type Stats = {
  typed: number; correct: number; wrong: number; gross: number; net: number; accuracy: number; minutes: number;
  keystrokes: number; mistakes: number;
};

/** 5 characters = 1 word. Net WPM = gross WPM minus the wrong words left in the text, per minute. */
export function score(target: string, typed: string, seconds: number, keystrokes = typed.length, mistakes = 0): Stats {
  const t = [...target.normalize('NFC')], y = [...typed.normalize('NFC')];
  let correct = 0;
  y.forEach((ch, i) => { if (ch === t[i]) correct++; });
  const wrong = y.length - correct;
  const minutes = Math.max(seconds, 1) / 60;
  const gross = y.length / 5 / minutes;
  const net = Math.max(0, gross - wrongWords(target, typed).length / minutes);
  const accuracy = keystrokes > 0 ? Math.max(0, Math.round(((keystrokes - mistakes) / keystrokes) * 1000) / 10) : 100;
  return { typed: y.length, correct, wrong, gross: round1(gross), net: round1(net), accuracy, minutes, keystrokes, mistakes };
}
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Speed shown while the test runs. Main number = only the correctly typed characters; gross (every key typed) is kept apart.
 *  Nothing typed means 0, and the figure falls as time passes without typing. */
export function liveSpeed(target: string, typed: string, seconds: number): { net: number; gross: number } {
  const t = [...target.normalize('NFC')], y = [...typed.normalize('NFC')];
  if (!y.length) return { net: 0, gross: 0 };
  let correct = 0;
  y.forEach((ch, i) => { if (ch === t[i]) correct++; });
  const minutes = Math.max(seconds, 1) / 60;
  return { net: round1(correct / 5 / minutes), gross: round1(y.length / 5 / minutes) };
}

/** Wrong words: compares typed and target word by word. */
export function wrongWords(target: string, typed: string): { expected: string; got: string }[] {
  const tw = target.normalize('NFC').split(/\s+/), yw = typed.normalize('NFC').split(/\s+/);
  const out: { expected: string; got: string }[] = [];
  yw.forEach((w, i) => {
    if (i === yw.length - 1 && typed && !/\s$/.test(typed) && w !== tw[i] && tw[i]?.startsWith(w)) return; // unfinished last word
    if (w && w !== tw[i]) out.push({ expected: tw[i] ?? '', got: w });
  });
  return out;
}

/** Display units: grapheme clusters, so a matra stays with its consonant. */
export function clusters(text: string): { text: string; start: number; len: number }[] {
  const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('hi', { granularity: 'grapheme' }) : null;
  const parts = seg ? [...seg.segment(text)].map(s => s.segment) : [...text];
  let pos = 0;
  return parts.map(p => { const len = [...p].length; const c = { text: p, start: pos, len }; pos += len; return c; });
}

// ---------- Tests and exam mode ----------
export const DURATIONS = [1, 2, 5, 10, 15];
export const CPCT = { minutes: 15, hiWpm: 20, enWpm: 30 };

/** Enough passage text for a test: passages in a repeatable shuffle until it is long enough. */
export function buildText(pool: string[], minutes: number, seed = 1): string {
  const need = minutes * 90 * 5; // up to about 90 WPM
  let s = seed * 7919 + 13;
  const rnd = (m: number) => { s = (s * 1103515245 + 12345) % 2147483648; return s % m; };
  const order = [...pool];
  for (let i = order.length - 1; i > 0; i--) { const j = rnd(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  let text = '';
  for (let i = 0; text.length < need && i < 60; i++) text += (text ? ' ' : '') + order[i % order.length];
  return text;
}

export type Result = { at: number; lang: 'en' | 'hi'; layout: LayoutId; minutes: number; gross: number; net: number; accuracy: number; wrong: number; mode: string };
export const HISTORY_KEY = 'kradexo-typing-history';
