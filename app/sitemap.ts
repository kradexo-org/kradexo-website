import type { MetadataRoute } from 'next';
import { SITE, ITEMS } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/tools', ...(ITEMS.some(i => i.category === 'games') ? ['/games'] : []), '/about', '/contact', '/privacy', '/terms', '/tools/developer', '/tools/home', ...['concrete', 'gravel', 'paver', 'mulch', 'fence', 'board-and-batten', 'baseboard', 'retaining-wall', 'paint', 'flooring'].map(n => `/tools/home/${n}-calculator`)].map(p => ({ url: SITE.url + (p || '/') }));
}
