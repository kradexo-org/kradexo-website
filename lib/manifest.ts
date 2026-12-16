import type { MetadataRoute } from 'next';
import { SITE } from './site';
import { ENTRIES, topicOf } from './entries';
import { LIVE_TOPICS } from './site';
import { resolveTheme } from './themes';

const icons: MetadataRoute.Manifest['icons'] = [
  { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];
const shortcut = (name: string, url: string) => ({ name, url, icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }] });

const tools = () => ENTRIES.filter(e => e.type === 'tool' || e.type === 'game').filter(e => e.href.startsWith('/'));
export const manifestNames = () => [...LIVE_TOPICS, 'games', ...tools().map(e => `tool-${e.slug}`)].map(n => `${n}.webmanifest`);

// Teen tarah ke app: poora Kradexo (scope '/'), ek category, ya ek tool/game.
export function manifest(key?: string): MetadataRoute.Manifest {
  const tool = key?.startsWith('tool-') ? tools().find(e => e.slug === key.slice(5)) : undefined;
  const topic = tool ? tool.topic : key;
  const t = topic ? topicOf(topic) : null;
  const colour = topic ? resolveTheme(topic === 'games' ? 'games' : 'tools', topic === 'games' ? undefined : topic).from : '#0a0f1c';
  const path = tool ? tool.href : t ? t.href : '/';
  const name = tool ? tool.name : t ? `Kradexo ${t.name}` : 'Kradexo';
  return {
    id: path, scope: path, display: 'standalone', icons,
    name,
    short_name: tool ? tool.name.split(' ').slice(0, 2).join(' ') : t ? t.name.split(' ')[0] : 'Kradexo',
    description: tool ? tool.description : t ? t.blurb : SITE.description,
    start_url: `${path}?from=app`,
    background_color: colour, theme_color: colour,
    // shortcuts sirf poore app mein: chhote app ke scope ke bahar nahi ja sakte
    ...(t ? {} : { shortcuts: [shortcut('All tools', '/tools'), shortcut('Jaap Counter', '/devotional/jaap-counter'), shortcut('Concrete Calculator', '/home/concrete-calculator'), shortcut('Games', '/games')] }),
  };
}
