import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/tools', '/games', '/about', '/contact', '/privacy', '/terms'].map(p => ({ url: SITE.url + (p || '/') }));
}
