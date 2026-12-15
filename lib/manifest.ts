import type { MetadataRoute } from 'next';
import { SITE } from './site';
import { topicOf } from './entries';
import { resolveTheme } from './themes';

const icons: MetadataRoute.Manifest['icons'] = [
  { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];
const shortcut = (name: string, url: string) => ({ name, url, icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }] });

export function manifest(topic?: string): MetadataRoute.Manifest {
  const t = topic ? topicOf(topic) : null;
  const colour = topic ? resolveTheme(topic === 'games' ? 'games' : 'tools', topic === 'games' ? undefined : topic).from : '#0a0f1c';
  return {
    id: '/', scope: '/', display: 'standalone', icons,
    name: t ? `Kradexo ${t.name}` : 'Kradexo',
    short_name: t ? t.name.split(' ')[0] : 'Kradexo',
    description: t ? t.blurb : SITE.description,
    start_url: `${t ? t.href : '/'}?from=app`,
    background_color: colour, theme_color: colour,
    shortcuts: [shortcut('All tools', '/tools'), shortcut('Jaap Counter', '/devotional/jaap-counter'), shortcut('Concrete Calculator', '/home/concrete-calculator'), shortcut('Games', '/games')],
  };
}
