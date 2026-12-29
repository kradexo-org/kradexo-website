import { ToolForm } from './ToolForm';
import { SvgViewer, SvgToPng, SvgToDataUri, SvgToReact, SvgToReactNative } from './svg';
import { WordToPdf } from './WordToPdf';
import { PdfToWord } from './PdfToWord';
import { GradientGenerator } from './GradientGenerator';
import { PdfToImage } from './PdfToImage';
import { SplitPdf } from './SplitPdf';
import { MergePdf } from './MergePdf';
import { ColorPicker } from './ColorPicker';
import { ImageBase64 } from './ImageBase64';
import { JaapCounter } from './JaapCounter';
import { JpgToPng, PngToJpg } from './ImageConvert';
import { SpinWheel } from './SpinWheel';
import { QrGenerator } from './QrGenerator';
import { QrScanner } from './QrScanner';
import { MarkdownTool } from './MarkdownTool';
import { AesTool } from './AesTool';
import { RegexTool } from './RegexTool';
import { PanchangTool } from './PanchangTool';
import { HinduCalendar } from './HinduCalendar';
import { LongWeekendPlanner } from './LongWeekendPlanner';
import { MandiBhav } from './MandiBhav';
import { VratList } from './VratList';
import { RashiTool } from './RashiTool';
import { TypingMaster } from './TypingMaster';
import { FamilyTreeMaker } from './FamilyTreeMaker';
import { QuestionPaperMaker } from './QuestionPaperMaker';
import { OnlineTanpura } from './OnlineTanpura';
import { ChordTransposer } from './ChordTransposer';
import { SubtitleShifter } from './SubtitleShifter';
import { OmrMaker } from './OmrMaker';
import { PriceTagMaker } from './PriceTagMaker';
import { TracingWorksheet } from './TracingWorksheet';
import { BarcodeGenerator } from './BarcodeGenerator';
import { BarcodeScanner } from './BarcodeScanner';
import { AddNameDate } from './AddNameDate';
import { PhotoSignatureJoiner } from './PhotoSignatureJoiner';
import { PassportSheet } from './PassportSheet';
import { SignatureResize } from './SignatureResize';
import { HideAadhaar } from './HideAadhaar';
import { ScreenshotBeautifier } from './ScreenshotBeautifier';
import { HeicToJpg } from './HeicToJpg';
import { ChangeDpi } from './ChangeDpi';
import { InstagramGrid } from './InstagramGrid';
import { PlotArea } from './PlotArea';
import { CrossStitch } from './CrossStitch';
import { NaamRashiTool } from './NaamRashiTool';

// Jin tools ko apna alag UI chahiye; baaki lib/tools/forms se bante hain.
const CUSTOM: Record<string, () => React.ReactNode> = {
  'jaap-counter': JaapCounter, 'jpg-to-png-converter': JpgToPng, 'png-to-jpg-converter': PngToJpg, 'spin-wheel': SpinWheel,
  'qr-code-generator': QrGenerator, 'qr-code-scanner': QrScanner, 'markdown-previewer': MarkdownTool, 'aes-encryption-decryption': AesTool,
  'regex-tester': RegexTool,
  'svg-to-react-native': SvgToReactNative,
  'svg-to-react': SvgToReact,
  'svg-to-data-uri': SvgToDataUri,
  'svg-to-png': SvgToPng,
  'svg-viewer': SvgViewer,
  'word-to-pdf': WordToPdf,
  'pdf-to-word': PdfToWord,
  'gradient-generator': GradientGenerator,
  'pdf-to-image': PdfToImage,
  'split-pdf': SplitPdf,
  'merge-pdf': MergePdf,
  'color-picker': ColorPicker,
  'image-to-base64': ImageBase64,
  'hindu-calendar': HinduCalendar,
  'long-weekend-planner-2027': LongWeekendPlanner,
  'mandi-bhav': MandiBhav,
  'ekadashi-dates': () => <VratList variant="ekadashi" />, 'purnima-amavasya-dates': () => <VratList variant="purnima" />, 'pradosh-sankashti-dates': () => <VratList variant="pradosh" />,
  'rashi-calculator': RashiTool,
  'naam-rashi': NaamRashiTool,
  'typing-master': TypingMaster, 'family-tree-maker': FamilyTreeMaker, 'question-paper-maker': QuestionPaperMaker, 'online-tanpura': OnlineTanpura, 'chord-transposer': ChordTransposer, 'subtitle-shifter': SubtitleShifter, 'omr-sheet-maker': OmrMaker, 'price-tag-maker': PriceTagMaker, 'hindi-tracing-worksheet-maker': TracingWorksheet, 'barcode-generator': BarcodeGenerator, 'barcode-scanner': BarcodeScanner, 'plot-area-calculator': PlotArea, 'photo-to-cross-stitch-pattern': CrossStitch,
  'add-name-date-on-photo': AddNameDate, 'photo-signature-joiner': PhotoSignatureJoiner, 'passport-photo-a4-sheet': PassportSheet, 'signature-resize': SignatureResize,
  'hide-aadhaar-number': HideAadhaar, 'screenshot-beautifier': ScreenshotBeautifier, 'heic-to-jpg-converter': HeicToJpg, 'change-image-dpi': ChangeDpi, 'instagram-grid-maker': InstagramGrid,
  'aaj-ka-panchang': () => <PanchangTool variant="today" />, 'rahu-kaal-today': () => <PanchangTool variant="rahu" />, 'choghadiya-today': () => <PanchangTool variant="chog" />,
};

export function ToolBody({ slug }: { slug: string }) {
  const Custom = CUSTOM[slug];
  return Custom ? <Custom /> : <ToolForm slug={slug} />;
}
