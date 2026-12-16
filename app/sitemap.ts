import type { MetadataRoute } from 'next';
import { LIVE_TOPICS, SITE, TOPICS } from '@/lib/site';
import { ENTRIES, indexableTopic } from '@/lib/entries';
import formatterPages from '@/lib/formatter-pages.json';
export const dynamic = 'force-static';

// Khaali ya patle pages yahan nahi aate.
export default function sitemap(): MetadataRoute.Sitemap {
  const hubs = LIVE_TOPICS.filter(indexableTopic).map(t => TOPICS[t].href);
  const items = ENTRIES.filter(e => e.href.startsWith('/')).map(e => e.href);
  return ['', '/tools', '/guides', '/games', '/about', '/contact', '/privacy', '/terms', ...hubs, ...items, ...formatterPages].map(p => ({ url: SITE.url + (p || '/') }));
}
