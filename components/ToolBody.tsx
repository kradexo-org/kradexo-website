import { ToolForm } from './ToolForm';
import { JaapCounter } from './JaapCounter';
import { JpgToPng } from './JpgToPng';
import { SpinWheel } from './SpinWheel';

// Jin tools ko apna alag UI chahiye; baaki lib/tools/forms se bante hain.
const CUSTOM: Record<string, () => React.ReactNode> = { 'jaap-counter': JaapCounter, 'jpg-to-png-converter': JpgToPng, 'spin-wheel': SpinWheel };

export function ToolBody({ slug }: { slug: string }) {
  const Custom = CUSTOM[slug];
  return Custom ? <Custom /> : <ToolForm slug={slug} />;
}
