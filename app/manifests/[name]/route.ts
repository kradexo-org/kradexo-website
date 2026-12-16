import { manifest, manifestNames } from '@/lib/manifest';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => manifestNames().map(name => ({ name }));

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  return Response.json(manifest((await params).name.replace('.webmanifest', '')));
}
