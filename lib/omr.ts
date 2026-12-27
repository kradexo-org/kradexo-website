export type OmrOpts = { questions: number; options: 4 | 5; cols: number; title: string; fields: boolean; rollDigits: number; setCode: boolean; numbering: 'abc' | '1234' };

const ROW = 7; // mm for one question row
export const PAGE = { w: 210, h: 297, m: 12 };

export type Page = { first: boolean; cols: number[][] }; // each column: the question numbers on it

/** Split the questions over pages and columns, filling a column from the top before starting the next. */
export function paginate(o: OmrOpts): Page[] {
  const header = (o.title || o.fields ? 26 : 8) + (o.rollDigits > 0 ? 10 * 6 + 14 : 0) + (o.setCode ? 12 : 0);
  const per = (usable: number) => Math.max(5, Math.floor(usable / ROW / 5) * 5); // whole groups of 5
  const r1 = per(PAGE.h - 2 * PAGE.m - header), rN = per(PAGE.h - 2 * PAGE.m - 8);
  const pages: Page[] = [];
  let q = 1;
  while (q <= o.questions) {
    const first = pages.length === 0, rows = first ? r1 : rN, cols: number[][] = [];
    for (let c = 0; c < o.cols && q <= o.questions; c++) { const col: number[] = []; for (let r = 0; r < rows && q <= o.questions; r++) col.push(q++); cols.push(col); }
    pages.push({ first, cols });
  }
  return pages;
}

const esc = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
const label = (i: number, n: OmrOpts['numbering']) => (n === 'abc' ? 'ABCDE'[i] : String(i + 1));

export function omrHtml(o: OmrOpts): string[] {
  return paginate(o).map((p, pi, all) => {
    let h = `<div class="page"><div class="inner">`;
    if (p.first) {
      if (o.title) h += `<div class="ttl">${esc(o.title)}</div>`;
      if (o.fields) h += `<div class="flds"><span>Name: <i></i></span><span>Class / Section: <i class="s"></i></span><span>Date: <i class="s"></i></span></div>`;
      if (o.rollDigits > 0 || o.setCode) {
        h += '<div class="top">';
        if (o.rollDigits > 0) {
          h += `<div class="roll"><b>Roll number</b><div class="rg" style="grid-template-columns:repeat(${o.rollDigits},auto)">`;
          for (let c = 0; c < o.rollDigits; c++) h += '<div class="rc"><i class="wr"></i>' + Array.from({ length: 10 }, (_, d) => `<span class="b">${d}</span>`).join('') + '</div>';
          h += '</div></div>';
        }
        if (o.setCode) h += `<div class="set"><b>Set</b><div class="sr">${['A', 'B', 'C', 'D'].map(x => `<span class="b">${x}</span>`).join('')}</div></div>`;
        h += '</div>';
      }
    }
    h += `<div class="cols" style="grid-template-columns:repeat(${o.cols},1fr)">`;
    for (const col of p.cols) {
      h += '<div class="col">';
      col.forEach((q, i) => {
        h += `<div class="q${i % 5 === 4 ? ' g' : ''}"><em>${q}</em>${Array.from({ length: o.options }, (_, k) => `<span class="b">${label(k, o.numbering)}</span>`).join('')}</div>`;
      });
      h += '</div>';
    }
    h += `</div><div class="ft">Page ${pi + 1} of ${all.length}. Fill each circle completely with a dark pen.</div></div></div>`;
    return h;
  });
}

export const omrCss = (p = '', preview = false) => `${p}.page{${preview ? 'zoom:.5;margin:0 auto 10px;border:1px solid #ccc;' : ''}width:210mm;height:297mm;padding:12mm;page-break-after:always;break-after:page;background:#fff;color:#000;position:relative;font-family:system-ui,Arial,sans-serif}
${p}.inner{height:273mm;display:flex;flex-direction:column}
${p}.ttl{font-size:6mm;font-weight:700;text-align:center;margin-bottom:3mm}
${p}.flds{display:flex;gap:6mm;font-size:3.6mm;margin-bottom:4mm}
${p}.flds span{display:flex;align-items:flex-end;gap:1mm;flex:1}
${p}.flds i{flex:1;border-bottom:.3mm solid #000;height:4mm}
${p}.flds i.s{min-width:12mm}
${p}.top{display:flex;gap:10mm;margin-bottom:4mm;align-items:flex-start}
${p}.roll b,${p}.set b{display:block;font-size:3.4mm;margin-bottom:1mm}
${p}.rg{display:grid;gap:1.4mm}
${p}.rc{display:flex;flex-direction:column;gap:.9mm;align-items:center}
${p}.wr{width:5.4mm;height:5.4mm;border:.3mm solid #000;display:block}
${p}.sr{display:flex;gap:1.4mm}
${p}.b{display:inline-flex;align-items:center;justify-content:center;width:5mm;height:5mm;border:.3mm solid #000;border-radius:50%;font-size:2.7mm;line-height:1;color:#000}
${p}.rc .b{width:4.6mm;height:4.6mm;font-size:2.6mm}
${p}.cols{display:grid;gap:6mm}
${p}.col{display:flex;flex-direction:column}
${p}.q{height:7mm;display:flex;align-items:center;gap:2mm;break-inside:avoid;page-break-inside:avoid}
${p}.q.g{margin-bottom:0;border-bottom:.15mm solid #bbb}
${p}.q em{font-style:normal;width:8mm;text-align:right;font-size:3.4mm;font-weight:600}
${p}.ft{margin-top:auto;font-size:3mm;color:#444;text-align:center}`;
