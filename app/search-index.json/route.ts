import { ENTRIES, TYPE_NAMES, topicOf } from '@/lib/entries';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(ENTRIES.map(e => ({
    name: e.name, href: e.href, type: e.type, topic: topicOf(e.topic).name, description: e.description,
    site: e.href.startsWith('http') ? new URL(e.href).host : '',
    text: `${e.name} ${e.description} ${e.group} ${topicOf(e.topic).name} ${TYPE_NAMES[e.type]} ${e.words}`.toLowerCase(),
  })));
}
