import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
export const dynamic = 'force-static';

// Poore Kradexo ka ek hi app. Alag topic/tool app sirf alag subdomain par theek chalte hain.
export default function manifest(): MetadataRoute.Manifest {
  const shortcut = (name: string, url: string) => ({ name, url, icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }] });
  return {
    id: '/', name: 'Kradexo', short_name: 'Kradexo', description: SITE.description,
    start_url: '/?from=app', scope: '/', display: 'standalone', background_color: '#0a0f1c', theme_color: '#0a0f1c',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [shortcut('All tools', '/tools'), shortcut('Jaap Counter', '/tools/devotional/jaap-counter'), shortcut('Concrete Calculator', '/tools/home/concrete-calculator'), shortcut('Games', '/games')],
  };
}
