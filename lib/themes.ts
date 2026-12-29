// Theme cascade: Section > Topic > Group > Tool. Neeche wala sirf wahi badalta hai jo use chahiye.
export type Theme = {
  light: string; // accent, light mode
  dark: string; // accent, dark mode
  glow: string; // doosra rang, sirf background art
  motifs: string[]; // components/Icons.tsx ke naam
  pattern: 'dots' | 'grid' | 'rays' | 'rings' | 'stripes';
  anim: 'float' | 'rise' | 'drift';
  from: string; // banner gradient (safed text ke liye gehre rang)
  to: string;
  glyphs: string; // banner mein udte akshar, space se alag
  scene: 'rays' | 'wave' | 'bars' | 'steam' | 'road' | 'flight' | 'bubbles' | 'code' | 'field' | 'orbit';
};

const t = (light: string, dark: string, glow: string, motifs: string[], pattern: Theme['pattern'] = 'dots', anim: Theme['anim'] = 'float'): Theme =>
  ({ light, dark, glow, motifs, pattern, anim, from: '#0c4a6e', to: '#0e7490', glyphs: '✦ ◆ ● ★', scene: 'orbit' });
// banner: do rang, akshar, scene
const look = (from: string, to: string, glyphs: string, scene: Theme['scene']) => ({ from, to, glyphs, scene });

export const SECTION_THEMES: Record<string, Theme> = {
  tools: t('#06718a', '#45d3f0', '#f59e0b', ['braces', 'ruler'], 'dots'),
  games: { ...t('#7c3aed', '#c4b5fd', '#ec4899', ['dice', 'game', 'star'], 'dots', 'drift'), ...look('#4c1d95', '#be185d', '♟ ♜ ★ ?', 'bubbles') },
  apps: t('#2563eb', '#93c5fd', '#10b981', ['phone', 'puzzle'], 'grid'),
};

export const TOPIC_THEMES: Record<string, Partial<Theme>> = {
  home: { ...t('#9a5400', '#fbbf5c', '#f59e0b', ['house', 'ruler', 'roller'], 'stripes', 'float'), ...look('#9a4a00', '#7c2d12', '⌂ ▦ ◭ ft', 'field') },
  developer: { ...t('#1d4ed8', '#8fb4ff', '#22d3ee', ['braces', 'sigma'], 'grid', 'drift'), ...look('#0b1f4d', '#1d4ed8', '{} </> 01 #', 'code') },
  text: { ...t('#4338ca', '#a5b4fc', '#06b6d4', ['text'], 'stripes'), ...look('#312e81', '#4f46e5', 'Aa ¶ abc “”', 'code') },
  files: { ...t('#0f766e', '#5eead4', '#8b5cf6', ['image'], 'grid'), ...look('#134e4a', '#0f766e', 'JPG PNG PDF ▣', 'bubbles') },
  image: { ...t('#0369a1', '#7dd3fc', '#f472b6', ['image', 'palette'], 'grid', 'drift'), ...look('#0c4a6e', '#0e7490', 'JPG PNG ▣ ✂', 'bubbles') },
  money: { ...t('#047857', '#6ee7b7', '#eab308', ['rupee', 'coin'], 'rings', 'rise'), ...look('#064e3b', '#047857', '₹ % ↗ ₹', 'bars') },
  health: { ...t('#be123c', '#fda4af', '#22c55e', ['heart', 'leaf'], 'rings'), ...look('#881337', '#be123c', '♥ ✚ ○ ♥', 'wave') },
  career: { ...t('#1e40af', '#93c5fd', '#f59e0b', ['cap', 'star'], 'dots', 'rise'), ...look('#172554', '#1e40af', 'A+ % ✎ ★', 'bars') },
  devotional: { ...t('#a14a00', '#ffb454', '#facc15', ['diya', 'lotus', 'om', 'bell', 'mandala'], 'rays', 'rise'), ...look('#7c2d12', '#b45309', 'ॐ ✿ श्री ❀', 'rays') },
  india: { ...t('#b45309', '#fdba74', '#16a34a', ['mandala', 'pin'], 'rings'), ...look('#9a3412', '#166534', '₹ अ ✦ ☸', 'orbit') },
  kids: { ...t('#a21caf', '#f0abfc', '#38bdf8', ['blocks', 'balloon', 'star'], 'dots', 'drift'), ...look('#7e22ce', '#be185d', 'A 1 ★ क', 'bubbles') },
  business: { ...t('#0e7490', '#67e8f9', '#f97316', ['bag', 'coin'], 'grid'), ...look('#164e63', '#0e7490', '₹ % ✓ ↗', 'bars') },
  creator: { ...t('#b91c1c', '#fca5a5', '#a855f7', ['video', 'star'], 'rays', 'drift'), ...look('#7f1d1d', '#be185d', '▶ # @ ★', 'bubbles') },
  property: { ...t('#3f6212', '#bef264', '#d97706', ['map', 'house'], 'grid'), ...look('#365314', '#4d7c0f', '⬚ ⌂ ◫ ▦', 'field') },
  farming: { ...t('#166534', '#86efac', '#eab308', ['sprout', 'sun', 'leaf'], 'stripes', 'rise'), ...look('#14532d', '#15803d', '❦ ☘ ☀ ✿', 'field') },
  vehicle: { ...t('#475569', '#cbd5e1', '#ef4444', ['car'], 'stripes', 'drift'), ...look('#111827', '#475569', '◎ km → ◎', 'road') },
  travel: { ...t('#0369a1', '#7dd3fc', '#f59e0b', ['plane', 'globe'], 'rings', 'drift'), ...look('#0c4a6e', '#0369a1', '✈ ☁ ◷ ✦', 'flight') },
  kitchen: { ...t('#c2410c', '#fdba74', '#facc15', ['pot', 'flame', 'leaf'], 'dots', 'rise'), ...look('#7c2d12', '#c2410c', '½ ¼ ♨ ◔', 'steam') },
  events: { ...t('#9d174d', '#f9a8d4', '#f59e0b', ['ring', 'balloon', 'bell'], 'rays', 'drift'), ...look('#831843', '#a21caf', '❀ ♡ ✦ ∞', 'rays') },
  security: { ...t('#334155', '#a5f3c4', '#22c55e', ['lock'], 'grid'), ...look('#020617', '#14532d', '✱ # & ●', 'code') },
  language: { ...t('#6d28d9', '#c4b5fd', '#f97316', ['globe', 'om'], 'rings'), ...look('#4c1d95', '#7c3aed', 'अ क A ऋ', 'orbit') },
  everyday: { ...t('#a16207', '#fde047', '#38bdf8', ['sun', 'star'], 'dots'), ...look('#713f12', '#a16207', '◷ ☀ ✓ ★', 'bubbles') },
  math: { ...t('#5b21b6', '#d8b4fe', '#06b6d4', ['sigma'], 'grid'), ...look('#2e1065', '#5b21b6', 'π ∑ ÷ √', 'orbit') },
  seo: { ...t('#155e75', '#7dd3fc', '#84cc16', ['search'], 'rings'), ...look('#083344', '#155e75', '⌕ #1 ↗ ✓', 'bars') },
  design: { ...t('#be185d', '#f9a8d4', '#3b82f6', ['palette'], 'dots', 'drift'), ...look('#9d174d', '#4338ca', '◐ ◆ ● ▲', 'orbit') },
};

export const GROUP_THEMES: Record<string, Partial<Theme>> = {
  'home/Outdoor': { motifs: ['leaf', 'fence', 'stones'], light: '#166534', dark: '#86efac', glow: '#84cc16', ...look('#14532d', '#4d7c0f', '☀ ❦ ▲ ft', 'field') },
  'home/Indoor': { motifs: ['roller', 'floor', 'ruler'], light: '#6d28d9', dark: '#c4b5fd', glow: '#38bdf8', ...look('#1e3a8a', '#6d28d9', '▦ ⌂ ◫ ft', 'orbit') },
  'devotional/Mantra & jaap': { motifs: ['om', 'diya', 'lotus'] },
  'games/Board': { motifs: ['board', 'dice'], glow: '#f59e0b', ...look('#451a03', '#b45309', '♟ ♜ ◆ ●', 'orbit') },
  'games/Puzzle': { motifs: ['puzzle', 'blocks'], ...look('#1e1b4b', '#7c3aed', '▦ ? ◆ ■', 'bubbles') },
};

export const TOOL_THEMES: Record<string, Partial<Theme>> = {
  concrete: { light: '#4b5563', dark: '#d1d5db', ...look('#1f2937', '#57534e', '▦ ft ◼ yd³', 'bubbles') },
  gravel: { light: '#57534e', dark: '#d6d3d1', motifs: ['stones'], ...look('#292524', '#57534e', '● ◆ • ⬤', 'road') },
  paver: { light: '#9a3412', dark: '#fdba74', motifs: ['pavers'], ...look('#431407', '#a8431a', '▦ ▤ ■ ▥', 'code') },
  mulch: { light: '#854d0e', dark: '#fde047', motifs: ['leaf'], ...look('#3f2d1d', '#854d0e', '❦ ☘ ✿ ❦', 'field') },
  fence: { light: '#166534', dark: '#86efac', motifs: ['fence'], ...look('#052e16', '#15803d', '‖ ▲ ‖ ▲', 'field') },
  'retaining-wall': { light: '#991b1b', dark: '#fca5a5', motifs: ['wall'], ...look('#450a0a', '#b91c1c', '▤ ▥ ■ ▤', 'bars') },
  paint: { light: '#be185d', dark: '#f9a8d4', motifs: ['roller'], ...look('#5b21b6', '#be185d', '● ◐ ◆ ●', 'bubbles') },
  flooring: { light: '#92400e', dark: '#fcd34d', motifs: ['floor'], ...look('#451a03', '#92400e', '▤ ▭ ▤ ▭', 'code') },
  baseboard: { light: '#0f766e', dark: '#5eead4', motifs: ['ruler'], ...look('#134e4a', '#1e40af', '— ‖ ft ∟', 'road') },
  'board-and-batten': { light: '#1e40af', dark: '#93c5fd', motifs: ['batten'], ...look('#0f172a', '#0f766e', '‖ ‖ ▯ ‖', 'bars') },
  'ekadashi-dates': { motifs: ['diya', 'lotus', 'om'], anim: 'rise', glyphs: 'ॐ एकादशी ✿' },
  'purnima-amavasya-dates': { motifs: ['diya', 'mandala'], anim: 'drift', glyphs: '☾ ● ○ ॐ' },
  'pradosh-sankashti-dates': { motifs: ['bell', 'diya', 'om'], anim: 'drift', glyphs: 'ॐ त्रिशूल ☾' },
  'naam-rashi': { motifs: ['lotus', 'om', 'mandala'], anim: 'rise', glyphs: 'ॐ नाम ✿' },
  'rashi-calculator': { motifs: ['mandala', 'om', 'lotus'], anim: 'rise', glyphs: '♈ ☾ ॐ ✦' },
  'hindu-calendar': { motifs: ['diya', 'lotus', 'mandala'], anim: 'rise', glyphs: 'ॐ ☾ ✿ 🪔' },
  'aaj-ka-panchang': { motifs: ['diya', 'lotus', 'om'], anim: 'rise', glyphs: 'ॐ ☾ ☀ ✿' },
  'rahu-kaal-today': { motifs: ['diya', 'bell'], anim: 'drift', glyphs: '☀ ⌛ ☾ ॐ' },
  'choghadiya-today': { motifs: ['diya', 'mandala'], anim: 'drift', glyphs: 'शुभ लाभ अमृत ॐ' },
  'jaap-counter': { motifs: ['diya', 'lotus', 'om', 'bell', 'mandala', 'diya'], anim: 'rise', glyphs: 'ॐ ✿ राम ❀' },
  'spin-wheel': { motifs: ['star', 'balloon', 'dice'], anim: 'drift', glyphs: '★ ? ● ▲', scene: 'orbit' },
  'multiplication-table': { motifs: ['blocks', 'balloon', 'star', 'sigma'], glyphs: '× 2 = 9' },
  'password-generator': { motifs: ['lock'], anim: 'drift' },
  'image-to-base64': { anim: 'drift', glyphs: '0 1 = /' },
  'color-picker': { anim: 'drift', glyphs: '# ● ◐ ◑' },
  'merge-pdf': { anim: 'drift', glyphs: '+ ▤ ⇩ ▥' },
  'split-pdf': { anim: 'drift', glyphs: '✂ ▤ ⇵ ▥' },
  'pdf-to-image': { anim: 'drift', glyphs: '▤ ▣ ⇢ ◪' },
  'gradient-generator': { anim: 'drift', glyphs: '◐ ◑ ◒ ◓' },
  'pdf-to-word': { anim: 'drift', glyphs: '▤ W ⇢ ¶' },
  'word-to-pdf': { anim: 'drift', glyphs: 'W ⇢ ▤ ✓' },
  'svg-viewer': { anim: 'drift', glyphs: '◇ ⬡ ⟨⟩ ✎' },
  'svg-to-png': { anim: 'rise', glyphs: '◇ → ▣ px' },
  'svg-to-data-uri': { anim: 'drift', glyphs: '{ } url ◇ %' },
  'svg-to-react': { anim: 'float', glyphs: '⚛ </> ◇ {}' },
  'svg-to-react-native': { anim: 'rise', glyphs: '📱 ⚛ ◇ ⟨⟩' },
  'qr-code-generator': { anim: 'drift', glyphs: '▦ ▪ ◼ ▫' },
  'qr-code-scanner': { anim: 'drift', glyphs: '▦ ◎ ▪ ⌖' },
  'markdown-previewer': { anim: 'drift', glyphs: '# * > `' },
  'regex-tester': { anim: 'drift', glyphs: '.* \\d ^ $' },
  'aes-encryption-decryption': { motifs: ['lock'], anim: 'drift', glyphs: '0 1 ⚿ #' },
  'recipe-scaler': { motifs: ['pot', 'flame'] },
};

export function resolveTheme(section: string, topic?: string, group?: string, slug?: string): Theme {
  return {
    ...SECTION_THEMES[section],
    ...(topic ? TOPIC_THEMES[topic] : {}),
    ...(group ? GROUP_THEMES[`${topic ?? section}/${group}`] : {}),
    ...(slug ? TOOL_THEMES[slug] : {}),
  };
}

/** Kisi group/tool ke do rang CSS variables mein. */
export function groupColours(section: string, topic?: string, group?: string, slug?: string) {
  const th = resolveTheme(section, topic, group, slug);
  return { '--from': th.from, '--to': th.to } as Record<string, string>;
}
