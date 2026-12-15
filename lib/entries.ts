import { GAMES, GAMES_TOPIC, ITEMS, TOPICS, type Kind, type Topic } from './site';
import { GUIDES, guidePath } from './guides';

// Poori site ki har cheez ek list mein: ek item ka URL ek, list mein kai jagah dikh sakta hai.
export type Entry = { type: Kind; topic: string; group: string; slug: string; name: string; description: string; href: string; icon: string; words: string };

export const topicOf = (topic: string) => (topic === 'games' ? GAMES_TOPIC : TOPICS[topic as Topic]);

export const ENTRIES: Entry[] = [
  ...ITEMS.map(i => ({ ...i, words: i.words ?? '' })),
  ...GUIDES.map(g => ({ type: 'guide' as Kind, topic: g.topic, group: g.group, slug: g.slug, name: g.title, description: g.description, href: guidePath(g), icon: TOPICS[g.topic].icon, words: 'guide blog' })),
  ...GAMES,
];

export const TYPE_NAMES: Record<Kind, string> = { tool: 'Tools', guide: 'Guides', game: 'Games', app: 'Apps', printable: 'Printables', reference: 'Reference', quiz: 'Quizzes' };

// Topic page Google mein tabhi, jab usme kam se kam 3 apni (isi site wali) cheezein hon.
export const indexableTopic = (topic: string) => ENTRIES.filter(e => e.topic === topic && e.href.startsWith('/')).length >= 3;
