import { ToolForm } from './ToolForm';

export function ToolBody({ slug }: { slug: string }) {
  return <ToolForm slug={slug} />;
}
