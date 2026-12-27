import { encode, svgOf, type Kind } from './barcode';

export type Tag = { name: string; mrp: number | null; price: number | null; code: string; copies: number };
export type TagLayout = { id: string; label: string; cols: number; rows: number; w: number; h: number; big: number };
// A4 is 210 x 297 mm. Each tag is w x h mm; the grid is centred on the page.
export const LAYOUTS: TagLayout[] = [
  { id: 'xl', label: '2 × 5 (90 × 50 mm), large shelf tag', cols: 2, rows: 5, w: 95, h: 54, big: 11 },
  { id: 'l', label: '3 × 8 (65 × 33 mm), standard tag', cols: 3, rows: 8, w: 66, h: 34, big: 8 },
  { id: 'm', label: '4 × 10 (48 × 27 mm), small tag', cols: 4, rows: 10, w: 48, h: 28, big: 6 },
  { id: 's', label: '5 × 13 (38 × 21 mm), jewellery / sticker', cols: 5, rows: 13, w: 38, h: 22, big: 4.6 },
];

export const rupee = (n: number) => '₹' + (Number.isInteger(n) ? n.toString() : n.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d)(?!\.))/g, ',');
const num = (s: string) => { const v = Number(s.replace(/[₹,\s]|rs\.?/gi, '')); return s.trim() && Number.isFinite(v) && v >= 0 ? v : null; };

/** One line each: name, MRP, selling price, barcode (optional), copies (optional). Comma, tab or semicolon. */
export function parseTags(text: string): { tags: Tag[]; problems: string[] } {
  const tags: Tag[] = [], problems: string[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim(); if (!line) return;
    const cells = line.includes('\t') ? line.split('\t') : line.includes(';') ? line.split(';') : line.split(',');
    const c = cells.map(x => x.trim().replace(/^"|"$/g, ''));
    if (i === 0 && /^(item|name|product)/i.test(c[0]) && num(c[1] ?? '') === null) return; // header row
    const mrp = num(c[1] ?? ''), price = num(c[2] ?? '');
    if (!c[0]) { problems.push(`Line ${i + 1}: the item name is empty.`); return; }
    if (c[1] && mrp === null) problems.push(`Line ${i + 1} (${c[0]}): "${c[1]}" is not a price.`);
    if (c[2] && price === null) problems.push(`Line ${i + 1} (${c[0]}): "${c[2]}" is not a price.`);
    if (mrp !== null && price !== null && price > mrp) problems.push(`Line ${i + 1} (${c[0]}): the selling price is higher than the MRP.`);
    const copies = Math.min(200, Math.max(1, Math.floor(Number(c[4])) || 1));
    tags.push({ name: c[0], mrp, price, code: c[3] ?? '', copies });
  });
  return { tags, problems };
}

const esc = (s: string) => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]!));

export function barcodeSvg(code: string): { svg: string; note?: string } | null {
  const t = code.trim(); if (!t) return null;
  const kind: Kind = /^\d{13}$/.test(t) ? 'ean13' : /^\d{8}$/.test(t) ? 'ean8' : /^\d{12}$/.test(t) ? 'upca' : 'code128';
  const e = encode(kind, t);
  if (typeof e === 'string') { const f = encode('code128', t); if (typeof f === 'string') return null; return { svg: svgOf(f, 'code128', { moduleW: 1, height: 40, text: true }).svg, note: e }; }
  return { svg: svgOf(e, kind, { moduleW: 1, height: 40, text: true }).svg };
}

export function tagHtml(t: Tag, L: TagLayout, shop: string, showSave: boolean) {
  const cut = t.mrp !== null && t.price !== null && t.mrp > t.price;
  const small = cut ? `MRP <s>${rupee(t.mrp!)}</s>${showSave ? ` · You save ${rupee(t.mrp! - t.price!)} (${Math.round((1 - t.price! / t.mrp!) * 100)}%)` : ''}` : '';
  const bc = barcodeSvg(t.code);
  const main = t.price ?? t.mrp;
  return `<div class="tag"><div class="shop">${esc(shop)}</div><div class="nm">${esc(t.name)}</div>`
    + (main !== null ? `<div class="pr">${t.price === null ? 'MRP ' : ''}${rupee(main)}</div>` : '')
    + (small ? `<div class="sv">${small}</div>` : '')
    + (bc ? `<div class="bc">${bc.svg.replace('<svg', '<svg preserveAspectRatio="none"')}</div>` : '') + '</div>';
}

export function sheetCss(L: TagLayout, p = '', preview = false) {
  const f = L.big;
  return `${p}.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:repeat(${L.cols},${L.w}mm);grid-template-rows:repeat(${L.rows},${L.h}mm);justify-content:center;align-content:center;${preview ? 'zoom:.42;margin:0 auto 10px;border:1px solid #ccc;' : 'page-break-after:always;break-after:page;'}background:#fff}
${p}.tag{width:${L.w}mm;height:${L.h}mm;border:.2mm dashed #999;padding:${Math.max(.8, f / 6)}mm;overflow:hidden;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#000;break-inside:avoid;line-height:1.15;font-family:system-ui,'Nirmala UI','Noto Sans Devanagari',Arial,sans-serif}
${p}.shop{font-size:${f * 0.38}mm;color:#444;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:${f*0.38}mm}
${p}.nm{font-size:${f * 0.55}mm;font-weight:700;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${p}.pr{font-size:${f * 0.9}mm;font-weight:800}${p}.sv{font-size:${f * 0.4}mm;color:#166534;font-weight:600;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}${p}.sv s{color:#555;font-weight:400}
${p}.bc{width:80%;height:${Math.max(3.5, f * 1)}mm;margin-top:.6mm}${p}.bc svg{width:100%;height:100%;display:block}`;
}

export function pagesHtml(tags: Tag[], L: TagLayout, shop: string, showSave: boolean): string[] {
  const flat: string[] = [];
  for (const t of tags) { const h = tagHtml(t, L, shop, showSave); for (let i = 0; i < t.copies; i++) flat.push(h); }
  const per = L.cols * L.rows, pages: string[] = [];
  for (let i = 0; i < flat.length; i += per) pages.push(`<div class="sheet">${flat.slice(i, i + per).join('')}</div>`);
  return pages;
}
