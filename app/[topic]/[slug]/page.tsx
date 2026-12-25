import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS } from '@/lib/site';
import { TOOL_META } from '@/lib/tools/meta';
import { GUIDES, guidePath } from '@/lib/guides';
import { GUIDE_DESC, SEO } from '@/lib/seo';
import { ToolPage } from '@/components/ToolPage';
import { GuidePage } from '@/components/GuidePage';

// Tool aur guide ek hi pate ke dhaanche mein: /<topic>/<slug>
type Params = { params: Promise<{ topic: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [
  ...TOOL_META.map(([topic, slug]) => ({ topic, slug })),
  ...GUIDES.map(g => ({ topic: g.topic as string, slug: g.slug })),
];

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { topic, slug } = await params;
  const g = GUIDES.find(x => x.slug === slug);
  const item = ITEMS.find(i => i.slug === slug);
  const seo = SEO[slug];
  const meta = g ? pageMeta(g.title, GUIDE_DESC[slug] ?? g.description, guidePath(g)) : pageMeta(seo?.[0] ?? item!.name, seo?.[1] ?? `${item!.description}. Free, no sign-up, works in your browser.`, item!.href);
  return { ...meta, manifest: `/manifests/${g ? topic : `tool-${slug}`}.webmanifest` };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const g = GUIDES.find(x => x.slug === slug);
  return g ? <GuidePage guide={g} /> : <ToolPage item={ITEMS.find(i => i.slug === slug)!} />;
}
