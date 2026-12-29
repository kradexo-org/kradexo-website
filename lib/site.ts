import { TOOL_META } from './tools/meta';
import { TOOL_ICONS } from './tools/icons';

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

// URL: /<topic>/<slug>. Group aur type URL mein kabhi nahi: sirf page par heading aur filter.
// Home page ke bade hisse. href khali = abhi page nahi hai ("Coming soon").
export const CATEGORIES = [
  { name: 'Tools', href: '/tools', icon: 'braces', blurb: 'Calculators and developer tools that run in your browser.' },
  { name: 'Games', href: '/games', icon: 'game', blurb: 'Free browser puzzles. No downloads.' },
  { name: 'Apps & extensions', href: '', icon: 'puzzle', blurb: 'Android apps, Chrome and VS Code extensions.' },
];

// Games alag list mein (tools ki ginti aur search groups mein na milein).
export type Kind = 'tool' | 'guide' | 'game' | 'app' | 'printable' | 'reference' | 'quiz';
// Game ki qism sirf /games par shelf hai, URL mein nahi.
export const GAME_SHELVES = ['Arcade', 'Adventure', 'Puzzle', 'Board', 'Card', 'Word', 'Racing', 'Quiz', 'Party'];
// `games` apna alag topic hai. Kisi aur topic ka game us topic mein hi rehta hai (/<topic>/<slug>).
export const GAMES_TOPIC = { name: 'Games', href: '/games', groups: GAME_SHELVES, icon: 'game', blurb: 'Free games that run in your browser.' };
const game = (slug: string, group: string, name: string, icon: string, description: string, words: string) =>
  ({ slug, type: 'game' as Kind, topic: 'games', group, name, icon, description, words, href: `/games/${slug}` });

// Games alag list mein (tools ki ginti aur search groups mein na milein).
export const GAMES = [
  // Page kradexo-bagh-chal repo se: uska build output public/games/ mein copy hota hai.
  game('bagh-chal', 'Board', 'Bagh Chal', 'board', 'Tiger and Goat board game against the computer', 'tiger goat board strategy nepal'),
  game('tambola-ticket-generator', 'Board', 'Tambola Ticket Generator', 'dice', 'Make printable tambola (housie) tickets and call numbers 1 to 90 with voice', 'tambola housie ticket generator number caller bingo kitty party तम्बोला हाउज़ी'),
  game('dumb-charades-generator', 'Party', 'Dumb Charades Generator', 'dice', 'Bollywood film titles for dumb charades with a timer, two-team score and no repeats', 'dumb charades bollywood movie names generator party game timer हिंदी फिल्म'),
  game('nonogram', 'Puzzle', 'Nonogram', 'game', 'Picture logic puzzles: use the numbers to reveal a hidden picture.', 'puzzle picross logic'),
];

// Order yahi menu, home aur footer mein dikhta hai. Khaali topic/group kahin nahi dikhta.
export const TOPICS = {
  home: { name: 'Home projects', href: '/home', groups: ['Outdoor', 'Indoor', 'Garden', 'Roofing', 'Plumbing & electrical'], icon: 'house', blurb: 'Materials, bags, boards and cost for jobs around the house.' },
  developer: { name: 'Developer tools', href: '/developer', groups: ['Format', 'Convert', 'Encode', 'Generate', 'Web & CSS'], icon: 'braces', blurb: 'Format, check and convert data in your browser.' },
  text: { name: 'Text tools', href: '/text', groups: ['Count', 'Change case', 'Compare', 'Clean up'], icon: 'text', blurb: 'Clean, count and compare text.' },
  files: { name: 'Image & PDF', href: '/files', groups: ['Image', 'SVG', 'PDF'], icon: 'image', blurb: 'Convert files without uploading them.' },
  image: { name: 'Image tools', href: '/image', groups: ['Edit photos', 'Exam & ID photos', 'Convert & resize', 'Social media'], icon: 'image', blurb: 'Edit, resize and convert photos without uploading them.' },
  money: { name: 'Money & finance', href: '/money', groups: ['Loans & EMI', 'Invest', 'Tax', 'Salary'], icon: 'rupee', blurb: 'Savings, loans and tax in rupees.' },
  health: { name: 'Health & fitness', href: '/health', groups: ['Body', 'Diet & water', 'Sleep', 'Pregnancy'], icon: 'heart', blurb: 'Simple estimates for daily health habits.' },
  career: { name: 'Career & study', href: '/career', groups: ['Typing', 'Exams & marks', 'Resume & jobs', 'Photo & sign resize'], icon: 'cap', blurb: 'Marks, exams and job applications.' },
  devotional: { name: 'Devotional & festivals', href: '/devotional', groups: ['Aarti & chalisa', 'Mantra & jaap', 'Music & riyaz', 'Vrat & festivals', 'Panchang'], icon: 'diya', blurb: 'Jaap, aarti and festival helpers.' },
  india: { name: 'India utilities', href: '/india', groups: ['PIN & IFSC', 'Vehicle number', 'Holidays', 'Govt forms'], icon: 'pin', blurb: 'Everyday needs in India.' },
  kids: { name: 'Kids learning', href: '/kids', groups: ['Maths', 'Letters', 'Colouring'], icon: 'blocks', blurb: 'Practice sheets and small lessons for children.' },
  business: { name: 'Business', href: '/business', groups: ['Invoice & bills', 'QR & labels', 'Profit & pricing'], icon: 'bag', blurb: 'Pricing, margin and billing help for small shops.' },
  creator: { name: 'Creator tools', href: '/creator', groups: ['YouTube', 'Instagram', 'Hashtags & captions', 'Audio & video'], icon: 'video', blurb: 'Helpers for YouTube and social posts.' },
  property: { name: 'Land & property', href: '/property', groups: ['Bigha/acre/gaj', 'Plot area', 'Rent'], icon: 'map', blurb: 'Land units, plot area and rent.' },
  farming: { name: 'Kisan tools', href: '/farming', groups: ['Beej & khaad', 'Crop calendar', 'Mandi'], icon: 'sprout', blurb: 'Seed, fertiliser and crop arithmetic.' },
  vehicle: { name: 'Car & bike', href: '/vehicle', groups: ['Mileage & fuel', 'Trip cost', 'EV'], icon: 'car', blurb: 'Fuel, mileage and running cost.' },
  travel: { name: 'Travel', href: '/travel', groups: ['Trip budget', 'Time zones', 'Packing', 'Leave & holidays'], icon: 'plane', blurb: 'Plan times and budgets for a trip.' },
  kitchen: { name: 'Kitchen & recipes', href: '/kitchen', groups: ['Recipe scaler', 'Cup to gram'], icon: 'pot', blurb: 'Scale recipes and convert measures.' },
  events: { name: 'Wedding & events', href: '/events', groups: ['Budget', 'Guests', 'Countdown', 'Shagun'], icon: 'ring', blurb: 'Budgets, guests and countdowns.' },
  security: { name: 'Privacy & security', href: '/security', groups: ['Passwords', 'Image metadata', 'QR'], icon: 'lock', blurb: 'Stay safe online, on your own device.' },
  language: { name: 'Hindi & languages', href: '/language', groups: ['Hindi typing', 'Fonts', 'Transliteration'], icon: 'globe', blurb: 'Hindi typing, fonts and conversion.' },
  everyday: { name: 'Everyday', href: '/everyday', groups: ['Date & age', 'Units', 'Spin wheel & random'], icon: 'sun', blurb: 'Small things you need now and then.' },
  math: { name: 'Math', href: '/math', groups: ['Percent', 'Geometry', 'Statistics'], icon: 'sigma', blurb: 'Percent, geometry and statistics.' },
  seo: { name: 'SEO tools', href: '/seo', groups: ['Meta & snippets', 'Keywords', 'Site checks'], icon: 'search', blurb: 'Check how your pages look in search.' },
  design: { name: 'Design tools', href: '/design', groups: ['Colors', 'Fonts', 'Icons & images'], icon: 'palette', blurb: 'Colours and contrast for designers.' },
};
export type Topic = keyof typeof TOPICS;
// Home page par dikhne wale chune hue tools (slug).
export const FEATURED = ['json-formatter', 'concrete', 'paint', 'fence'];

export type Item = {
  slug: string;
  type: Kind;
  topic: Topic;
  group: string;
  name: string;
  description: string;
  href: string;
  icon: string; // components/Icons.tsx ka naam
  words?: string; // search ke liye extra shabd
};

const home = (slug: string, group: string, name: string, description: string, icon: string, words = ''): Item => ({
  slug, type: 'tool', topic: 'home', group, name: `${name} Calculator`, description, href: `/home/${slug}-calculator`, icon, words,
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
    slug: 'json-formatter', type: 'tool', topic: 'developer', group: 'Format', name: 'JSON Formatter',
    description: 'Format, validate, compare and convert JSON', href: '/developer/json-formatter', icon: 'braces',
    words: 'validator viewer csv yaml jwt',
  },
  // Chhote tools: lib/tools/meta.ts
  ...TOOL_META.map(([topic, slug, group, name, description, words]): Item => ({
    slug, type: 'tool', topic: topic as Topic, group, name, description, href: `/${topic}/${slug}`, icon: TOOL_ICONS[slug] ?? TOPICS[topic as Topic].icon, words,
  })),
];
// Wahi topics jinme kuch hai.
export const LIVE_TOPICS = (Object.keys(TOPICS) as Topic[]).filter(t => ITEMS.some(i => i.topic === t));
export const groupsOf = (topic: Topic) => TOPICS[topic].groups.filter(g => ITEMS.some(i => i.topic === topic && i.group === g));

