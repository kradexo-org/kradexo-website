import { LIVE_TOPICS } from '@/lib/site';
import { manifest } from '@/lib/manifest';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => [...LIVE_TOPICS, 'games'].map(t => ({ name: `${t}.webmanifest` }));

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  return Response.json(manifest((await params).name.replace('.webmanifest', '')));
}
