// Theme cascade: Section > Topic > Group > Tool. Neeche wala sirf wahi badalta hai jo use chahiye.
export type Theme = {
  light: string; // accent, light mode
  dark: string; // accent, dark mode
  glow: string; // doosra rang, sirf background art
  motifs: string[]; // components/Icons.tsx ke naam
  pattern: 'dots' | 'grid' | 'rays' | 'rings' | 'stripes';
  anim: 'float' | 'rise' | 'drift';
};

const t = (light: string, dark: string, glow: string, motifs: string[], pattern: Theme['pattern'] = 'dots', anim: Theme['anim'] = 'float'): Theme => ({ light, dark, glow, motifs, pattern, anim });

export const SECTION_THEMES: Record<string, Theme> = {
  tools: t('#06718a', '#45d3f0', '#f59e0b', ['braces', 'ruler'], 'dots'),
  games: t('#7c3aed', '#c4b5fd', '#ec4899', ['dice', 'game', 'star'], 'dots', 'drift'),
  apps: t('#2563eb', '#93c5fd', '#10b981', ['phone', 'puzzle'], 'grid'),
};

export const TOPIC_THEMES: Record<string, Partial<Theme>> = {
  home: t('#9a5400', '#fbbf5c', '#f59e0b', ['house', 'ruler', 'roller'], 'stripes', 'float'),
  developer: t('#1d4ed8', '#8fb4ff', '#22d3ee', ['braces', 'sigma'], 'grid', 'drift'),
  text: t('#4338ca', '#a5b4fc', '#06b6d4', ['text'], 'stripes'),
  files: t('#0f766e', '#5eead4', '#8b5cf6', ['image'], 'grid'),
  money: t('#047857', '#6ee7b7', '#eab308', ['rupee', 'coin'], 'rings', 'rise'),
  health: t('#be123c', '#fda4af', '#22c55e', ['heart', 'leaf'], 'rings'),
  career: t('#1e40af', '#93c5fd', '#f59e0b', ['cap', 'star'], 'dots', 'rise'),
  devotional: t('#a14a00', '#ffb454', '#facc15', ['diya', 'lotus', 'om', 'bell', 'mandala'], 'rays', 'rise'),
  india: t('#b45309', '#fdba74', '#16a34a', ['mandala', 'pin'], 'rings'),
  kids: t('#a21caf', '#f0abfc', '#38bdf8', ['blocks', 'balloon', 'star'], 'dots', 'drift'),
  business: t('#0e7490', '#67e8f9', '#f97316', ['bag', 'coin'], 'grid'),
  creator: t('#b91c1c', '#fca5a5', '#a855f7', ['video', 'star'], 'rays', 'drift'),
  property: t('#3f6212', '#bef264', '#d97706', ['map', 'house'], 'grid'),
  farming: t('#166534', '#86efac', '#eab308', ['sprout', 'sun', 'leaf'], 'stripes', 'rise'),
  vehicle: t('#475569', '#cbd5e1', '#ef4444', ['car'], 'stripes', 'drift'),
  travel: t('#0369a1', '#7dd3fc', '#f59e0b', ['plane', 'globe'], 'rings', 'drift'),
  kitchen: t('#c2410c', '#fdba74', '#facc15', ['pot', 'flame', 'leaf'], 'dots', 'rise'),
  events: t('#9d174d', '#f9a8d4', '#f59e0b', ['ring', 'balloon', 'bell'], 'rays', 'drift'),
  security: t('#334155', '#a5f3c4', '#22c55e', ['lock'], 'grid'),
  language: t('#6d28d9', '#c4b5fd', '#f97316', ['globe', 'om'], 'rings'),
  everyday: t('#a16207', '#fde047', '#38bdf8', ['sun', 'star'], 'dots'),
  math: t('#5b21b6', '#d8b4fe', '#06b6d4', ['sigma'], 'grid'),
  seo: t('#155e75', '#7dd3fc', '#84cc16', ['search'], 'rings'),
  design: t('#be185d', '#f9a8d4', '#3b82f6', ['palette'], 'dots', 'drift'),
};

export const GROUP_THEMES: Record<string, Partial<Theme>> = {
  'home/Outdoor': { motifs: ['leaf', 'fence', 'stones'], glow: '#22c55e' },
  'home/Indoor': { motifs: ['roller', 'floor', 'ruler'], glow: '#38bdf8' },
  'devotional/Mantra & jaap': { motifs: ['om', 'diya', 'lotus'] },
  'games/Board': { motifs: ['board', 'dice'], glow: '#f59e0b' },
  'games/Puzzle': { motifs: ['puzzle', 'blocks'] },
};

export const TOOL_THEMES: Record<string, Partial<Theme>> = {
  'jaap-counter': { motifs: ['diya', 'lotus', 'om', 'bell', 'mandala', 'diya'], anim: 'rise' },
  'spin-wheel': { motifs: ['star', 'balloon', 'dice'], anim: 'drift' },
  'multiplication-table': { motifs: ['blocks', 'balloon', 'star', 'sigma'] },
  'password-generator': { motifs: ['lock'], anim: 'drift' },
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
