import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { ITEMS } from '@/lib/site';
import { TOOL_META } from '@/lib/tools/meta';
import { ToolPage } from '@/components/ToolPage';

type Params = { params: Promise<{ topic: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOOL_META.map(([topic, slug]) => ({ topic, slug }));

const find = (slug: string) => ITEMS.find(i => i.slug === slug)!;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const item = find((await params).slug);
  return pageMeta(item.name, `${item.description}. Free, no sign-up, works in your browser.`, item.href);
}

export default async function Page({ params }: Params) {
  return <ToolPage item={find((await params).slug)} />;
}
