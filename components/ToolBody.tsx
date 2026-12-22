import { ToolForm } from './ToolForm';
import { JaapCounter } from './JaapCounter';
import { JpgToPng, PngToJpg } from './ImageConvert';
import { SpinWheel } from './SpinWheel';
import { QrGenerator } from './QrGenerator';
import { QrScanner } from './QrScanner';

// Jin tools ko apna alag UI chahiye; baaki lib/tools/forms se bante hain.
const CUSTOM: Record<string, () => React.ReactNode> = { 'jaap-counter': JaapCounter, 'jpg-to-png-converter': JpgToPng, 'png-to-jpg-converter': PngToJpg, 'spin-wheel': SpinWheel, 'qr-code-generator': QrGenerator, 'qr-code-scanner': QrScanner };
import { MarkdownTool } from './MarkdownTool';

// Jin tools ko apna alag UI chahiye; baaki lib/tools/forms se bante hain.
const CUSTOM: Record<string, () => React.ReactNode> = { 'jaap-counter': JaapCounter, 'jpg-to-png-converter': JpgToPng, 'png-to-jpg-converter': PngToJpg, 'spin-wheel': SpinWheel, 'markdown-previewer': MarkdownTool };
import { AesTool } from './AesTool';

// Jin tools ko apna alag UI chahiye; baaki lib/tools/forms se bante hain.
const CUSTOM: Record<string, () => React.ReactNode> = { 'jaap-counter': JaapCounter, 'jpg-to-png-converter': JpgToPng, 'png-to-jpg-converter': PngToJpg, 'spin-wheel': SpinWheel, 'aes-encryption-decryption': AesTool };

export function ToolBody({ slug }: { slug: string }) {
  const Custom = CUSTOM[slug];
  return Custom ? <Custom /> : <ToolForm slug={slug} />;
}
