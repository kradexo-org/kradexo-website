import type { MetadataRoute } from 'next';
import { SITE, ITEMS } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/tools', ...(ITEMS.some(i => i.category === 'games') ? ['/games'] : []), '/about', '/contact', '/privacy', '/terms'].map(p => ({ url: SITE.url + (p || '/') }));
}
