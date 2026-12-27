// Browser helpers for barcode pictures.
import { svgOf, type Encoded, type Kind } from './barcode';

export type Look = { moduleW: number; height: number; text: boolean };

export async function svgToCanvas(svg: string, w: number, h: number, scale = 1): Promise<HTMLCanvasElement> {
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('draw failed')); img.src = url; });
  const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c;
}
export const barcodeCanvas = async (e: Encoded, kind: Kind, look: Look, scale = 1) => {
  const s = svgOf(e, kind, { moduleW: look.moduleW, height: look.height, text: look.text });
  return svgToCanvas(s.svg, s.width, s.height, scale);
};
