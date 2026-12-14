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

// Topic = URL ka folder (/tools/<topic>/...). Group = sirf page par heading aur filter, URL mein nahi.
// Home page ke bade hisse. href khali = abhi page nahi hai ("Coming soon").
export const CATEGORIES = [
  { name: 'Tools', href: '/tools', icon: 'braces', blurb: 'Calculators and developer tools that run in your browser.' },
  { name: 'Games', href: '/games', icon: 'game', blurb: 'Free browser puzzles. No downloads.' },
  { name: 'Apps & extensions', href: '', icon: 'puzzle', blurb: 'Android apps, Chrome and VS Code extensions.' },
];

// Games alag list mein (tools ki ginti aur search groups mein na milein).
export const GAMES = [
  // Page kradexo-bagh-chal repo se: uska build output public/games/ mein copy hota hai.
  { name: 'Bagh Chal', href: '/games/board/bagh-chal', group: 'Board', icon: 'board', description: 'Tiger and Goat board game against the computer', words: 'tiger goat board strategy nepal' },
  { name: 'Nonogram', href: '/games/puzzle/nonogram', group: 'Puzzle', icon: 'game', description: 'Picture logic puzzles: use the numbers to reveal a hidden picture.', words: 'puzzle picross logic' },
];

export const TOPICS = {
  home: { name: 'Home projects', href: '/tools/home', groups: ['Outdoor', 'Indoor'], icon: 'house', blurb: 'Materials, bags, boards and cost for jobs around the house.' },
  developer: { name: 'Developer tools', href: '/tools/developer', groups: [] as string[], icon: 'braces', blurb: 'Format, check and convert data in your browser.' },
};
export type Topic = keyof typeof TOPICS;
// Home page par dikhne wale chune hue tools (slug).
export const FEATURED = ['json-formatter', 'concrete', 'paint', 'fence'];

export type Item = {
  slug: string;
  category: 'tools' | 'games';
  topic: Topic;
  group: string;
  name: string;
  description: string;
  href: string;
  icon: string; // components/Icons.tsx ka naam
  words?: string; // search ke liye extra shabd
};

const home = (slug: string, group: string, name: string, description: string, icon: string, words = ''): Item => ({
  slug, category: 'tools', topic: 'home', group, name: `${name} Calculator`, description, href: `/tools/home/${slug}-calculator`, icon, words,
});

// Naya tool yahan ek line mein jodo: home, tools aur search mein apne aap aa jayega.
export const ITEMS: Item[] = [
  home('concrete', 'Outdoor', 'Concrete', 'Yards and bags for slabs, footings and post holes', 'slab', 'cement'),
  home('gravel', 'Outdoor', 'Gravel', 'Tons, yards and bags for driveways and paths', 'stones', 'stone rock'),
  home('paver', 'Outdoor', 'Paver', 'Pavers, base gravel, sand and edging for a patio', 'pavers', 'patio brick'),
  home('mulch', 'Outdoor', 'Mulch', 'Bags or cubic yards for beds and tree rings', 'leaf', 'garden soil'),
  home('fence', 'Outdoor', 'Fence', 'Posts, rails, pickets, concrete and cost', 'fence', 'yard'),
  home('retaining-wall', 'Outdoor', 'Retaining Wall', 'Blocks, caps, base and drainage gravel', 'wall', 'block'),
  home('paint', 'Indoor', 'Paint', 'Gallons, primer and tape for a room', 'roller', 'wall colour'),
  home('flooring', 'Indoor', 'Flooring', 'Boxes of plank or tile, waste included', 'floor', 'tile wood'),
  home('baseboard', 'Indoor', 'Baseboard', 'Linear feet and trim pieces for your rooms', 'ruler', 'trim'),
  home('board-and-batten', 'Indoor', 'Board and Batten', 'Even spacing, layout marks and boards to buy', 'batten', 'wall panel'),
  {
    slug: 'json-formatter', category: 'tools', topic: 'developer', group: '', name: 'JSON Formatter',
    description: 'Format, validate, compare and convert JSON', href: 'https://jsonformatter.kradexo.com/', icon: 'braces',
    words: 'validator viewer csv yaml jwt',
  },
];

// Topic page Google mein tabhi, jab usme kam se kam 3 apne (isi site wale) tools hon.
export const indexableTopic = (topic: Topic) => ITEMS.filter(i => i.topic === topic && i.href.startsWith('/')).length >= 3;
