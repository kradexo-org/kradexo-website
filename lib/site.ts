import { TOOL_META } from './tools/meta';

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

// Order yahi menu, home aur footer mein dikhta hai. Khaali topic/group kahin nahi dikhta.
export const TOPICS = {
  home: { name: 'Home projects', href: '/tools/home', groups: ['Outdoor', 'Indoor', 'Garden', 'Roofing', 'Plumbing & electrical'], icon: 'house', blurb: 'Materials, bags, boards and cost for jobs around the house.' },
  developer: { name: 'Developer tools', href: '/tools/developer', groups: ['Format', 'Convert', 'Encode', 'Generate', 'Web & CSS'], icon: 'braces', blurb: 'Format, check and convert data in your browser.' },
  text: { name: 'Text tools', href: '/tools/text', groups: ['Count', 'Change case', 'Compare', 'Clean up'], icon: 'text', blurb: 'Clean, count and compare text.' },
  files: { name: 'Image & PDF', href: '/tools/files', groups: ['Image', 'PDF'], icon: 'image', blurb: 'Convert files without uploading them.' },
  money: { name: 'Money & finance', href: '/tools/money', groups: ['Loans & EMI', 'Invest', 'Tax', 'Salary'], icon: 'rupee', blurb: 'Savings, loans and tax in rupees.' },
  health: { name: 'Health & fitness', href: '/tools/health', groups: ['Body', 'Diet & water', 'Sleep', 'Pregnancy'], icon: 'heart', blurb: 'Simple estimates for daily health habits.' },
  career: { name: 'Career & study', href: '/tools/career', groups: ['Typing', 'Exams & marks', 'Resume & jobs', 'Photo & sign resize'], icon: 'cap', blurb: 'Marks, exams and job applications.' },
  devotional: { name: 'Devotional & festivals', href: '/tools/devotional', groups: ['Aarti & chalisa', 'Mantra & jaap', 'Vrat & festivals', 'Panchang'], icon: 'diya', blurb: 'Jaap, aarti and festival helpers.' },
  india: { name: 'India utilities', href: '/tools/india', groups: ['PIN & IFSC', 'Vehicle number', 'Holidays', 'Govt forms'], icon: 'pin', blurb: 'Everyday needs in India.' },
  kids: { name: 'Kids learning', href: '/tools/kids', groups: ['Maths', 'Letters', 'Colouring'], icon: 'blocks', blurb: 'Practice sheets and small lessons for children.' },
  business: { name: 'Business', href: '/tools/business', groups: ['Invoice & bills', 'QR & labels', 'Profit & pricing'], icon: 'bag', blurb: 'Pricing, margin and billing help for small shops.' },
  creator: { name: 'Creator tools', href: '/tools/creator', groups: ['YouTube', 'Instagram', 'Hashtags & captions'], icon: 'video', blurb: 'Helpers for YouTube and social posts.' },
  property: { name: 'Land & property', href: '/tools/property', groups: ['Bigha/acre/gaj', 'Plot area', 'Rent'], icon: 'map', blurb: 'Land units, plot area and rent.' },
  farming: { name: 'Kisan tools', href: '/tools/farming', groups: ['Beej & khaad', 'Crop calendar', 'Mandi'], icon: 'sprout', blurb: 'Seed, fertiliser and crop arithmetic.' },
  vehicle: { name: 'Car & bike', href: '/tools/vehicle', groups: ['Mileage & fuel', 'Trip cost', 'EV'], icon: 'car', blurb: 'Fuel, mileage and running cost.' },
  travel: { name: 'Travel', href: '/tools/travel', groups: ['Trip budget', 'Time zones', 'Packing'], icon: 'plane', blurb: 'Plan times and budgets for a trip.' },
  kitchen: { name: 'Kitchen & recipes', href: '/tools/kitchen', groups: ['Recipe scaler', 'Cup to gram'], icon: 'pot', blurb: 'Scale recipes and convert measures.' },
  events: { name: 'Wedding & events', href: '/tools/events', groups: ['Budget', 'Guests', 'Countdown', 'Shagun'], icon: 'ring', blurb: 'Budgets, guests and countdowns.' },
  security: { name: 'Privacy & security', href: '/tools/security', groups: ['Passwords', 'Image metadata', 'QR'], icon: 'lock', blurb: 'Stay safe online, on your own device.' },
  language: { name: 'Hindi & languages', href: '/tools/language', groups: ['Hindi typing', 'Fonts', 'Transliteration'], icon: 'globe', blurb: 'Hindi typing, fonts and conversion.' },
  everyday: { name: 'Everyday', href: '/tools/everyday', groups: ['Date & age', 'Units', 'Spin wheel & random'], icon: 'sun', blurb: 'Small things you need now and then.' },
  math: { name: 'Math', href: '/tools/math', groups: ['Percent', 'Geometry', 'Statistics'], icon: 'sigma', blurb: 'Percent, geometry and statistics.' },
  seo: { name: 'SEO tools', href: '/tools/seo', groups: ['Meta & snippets', 'Keywords', 'Site checks'], icon: 'search', blurb: 'Check how your pages look in search.' },
  design: { name: 'Design tools', href: '/tools/design', groups: ['Colors', 'Fonts', 'Icons & images'], icon: 'palette', blurb: 'Colours and contrast for designers.' },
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
    slug: 'json-formatter', category: 'tools', topic: 'developer', group: 'Format', name: 'JSON Formatter',
    description: 'Format, validate, compare and convert JSON', href: 'https://jsonformatter.kradexo.com/', icon: 'braces',
    words: 'validator viewer csv yaml jwt',
  },
  // Chhote tools: lib/tools/meta.ts
  ...TOOL_META.map(([topic, slug, group, name, description, words]): Item => ({
    slug, category: 'tools', topic: topic as Topic, group, name, description, href: `/tools/${topic}/${slug}`, icon: TOPICS[topic as Topic].icon, words,
  })),
];
// Wahi topics jinme kuch hai.
export const LIVE_TOPICS = (Object.keys(TOPICS) as Topic[]).filter(t => ITEMS.some(i => i.topic === t));
export const groupsOf = (topic: Topic) => TOPICS[topic].groups.filter(g => ITEMS.some(i => i.topic === topic && i.group === g));

// Topic page Google mein tabhi, jab usme kam se kam 3 apne (isi site wale) tools hon.
export const indexableTopic = (topic: Topic) => ITEMS.filter(i => i.topic === topic && i.href.startsWith('/')).length >= 3;
