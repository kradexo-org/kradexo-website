export const SITE = {
  name: 'Kradexo',
  url: 'https://kradexo.com',
  email: 'kradexa@gmail.com',
  tagline: 'Simple, private tools that run in your browser',
  description:
    'Free, private browser tools from Kradexo: a JSON Formatter and home project calculators. No sign-up, your data stays on your device.',
  // Rajan: yahan social profile URLs daalo, footer mein apne aap dikhenge.
  social: { youtube: '', linkedin: '', instagram: '' } as Record<string, string>,
};

export type Item = {
  slug: string; // e.g. "json-formatter"
  category: 'tools' | 'games';
  sub: string; // subcategory, e.g. "developer"
  name: string;
  description: string;
  status: 'live' | 'soon';
  href: string; // external subdomain, or internal path once the tool lives here
  tag: string;
};

// Naya tool/game yahan add karo. Internal tool hone par href = `/tools/<sub>/<slug>`.
export const ITEMS: Item[] = [
  {
    slug: 'json-formatter', category: 'tools', sub: 'developer', name: 'JSON Formatter',
    description: 'Format, validate, explore, compare and convert JSON. Tree, table and graph views, JSONPath, schema and more.',
    status: 'live', href: 'https://jsonformatter.kradexo.com/', tag: 'Developer',
  },
  {
    slug: 'calculators', category: 'tools', sub: 'calculators', name: 'Calculators',
    description: 'Simple calculators with clear results. Now: home and construction materials such as concrete, gravel, paint and flooring.',
    status: 'live', href: '/tools/calculators', tag: 'Calculators',
  },
];

export const SUBCATEGORIES: Record<string, string> = { developer: 'Developer tools', calculators: 'Calculators' };
