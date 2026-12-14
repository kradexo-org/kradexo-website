import type { MetadataRoute } from 'next';
import { GAMES, ITEMS, SITE, TOPICS, indexableTopic, type Topic } from '@/lib/site';
import { GUIDES, guidePath } from '@/lib/guides';
export const dynamic = 'force-static';

// Khaali ya patle pages yahan nahi aate.
export default function sitemap(): MetadataRoute.Sitemap {
  const topics = (Object.keys(TOPICS) as Topic[]).filter(indexableTopic).map(t => TOPICS[t].href);
  const tools = ITEMS.filter(i => i.href.startsWith('/')).map(i => i.href);
  const games = GAMES.length ? ['/games', ...GAMES.map(g => g.href)] : [];
  return ['', '/tools', ...games, '/about', '/contact', '/privacy', '/terms', ...topics, ...tools, '/guides', ...GUIDES.map(guidePath)].map(p => ({ url: SITE.url + (p || '/') }));
}
