import { GAMES, ITEMS, TOPICS } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  return Response.json([
    ...ITEMS.map(i => ({
      name: i.name, href: i.href, topic: TOPICS[i.topic].name, description: i.description,
      site: i.href.startsWith('http') ? new URL(i.href).host : '',
      text: `${i.name} ${i.description} ${i.group} ${TOPICS[i.topic].name} ${i.words ?? ''}`.toLowerCase(),
    })),
    ...GAMES.map(g => ({ name: g.name, href: g.href, topic: 'Games', description: g.description, site: '', text: `${g.name} ${g.description} ${g.group} game puzzle picross`.toLowerCase() })),
  ]);
}
