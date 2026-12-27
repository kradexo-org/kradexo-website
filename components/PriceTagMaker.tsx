'use client';
import { BusinessLinks } from './BusinessLinks';
import { useMemo, useState } from 'react';
import { LAYOUTS, pagesHtml, parseTags, sheetCss } from '@/lib/pricetag';
import { printHtml } from '@/lib/printKit';

const SAMPLE = 'Item, MRP, Price, Barcode, Copies\nBasmati rice 5 kg, 650, 599, 8901234567892, 3\nMustard oil 1 L, 190, 175, , 2\nSteel bottle, 450, 450, SB-450';

export function PriceTagMaker() {
  const [text, setText] = useState(SAMPLE);
  const [shop, setShop] = useState('');
  const [lay, setLay] = useState(1);
  const [save, setSave] = useState(true);
  const L = LAYOUTS[lay];
  const { tags, problems } = useMemo(() => parseTags(text), [text]);
  const pages = useMemo(() => pagesHtml(tags, L, shop, save), [tags, L, shop, save]);
  const css = sheetCss(L);
  const total = tags.reduce((a, t) => a + t.copies, 0);

  const file = async (f?: File) => { if (f) setText(await f.text()); };
  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>Shop name (optional, printed on each tag)</span><input value={shop} maxLength={40} onChange={e => setShop(e.target.value)} /></label>
        <label><span>Tags on an A4 sheet</span><select value={lay} onChange={e => setLay(Number(e.target.value))}>{LAYOUTS.map((l, i) => <option key={l.id} value={i}>{l.label}</option>)}</select></label>
        <label className="tick"><input type="checkbox" checked={save} onChange={e => setSave(e.target.checked)} /><span>Show &quot;You save&quot; when the price is below MRP</span></label>
      </div>
      <label className="fields wide" style={{ marginTop: 10 }}><span>Items: one per line as name, MRP, selling price, barcode (optional), copies (optional). You can paste from Excel or Google Sheets.</span>
        <textarea rows={7} value={text} onChange={e => setText(e.target.value)} spellCheck={false} /></label>
      <div className="row"><label className="chip">Open a CSV file<input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={e => { file(e.target.files?.[0]); e.target.value = ''; }} /></label></div>
      {problems.length > 0 && <ul className="hint err" role="alert">{problems.slice(0, 8).map(p => <li key={p}>{p}</li>)}{problems.length > 8 && <li>…and {problems.length - 8} more.</li>}</ul>}
      {tags.length === 0 ? <p className="hint">Add at least one item to see the tags.</p> : (
        <>
          <p className="hint" role="status">{total} tag{total > 1 ? 's' : ''} on {pages.length} A4 page{pages.length > 1 ? 's' : ''} ({L.cols * L.rows} per page).</p>
          <style>{sheetCss(L, '.pv-sheet ', true)}</style>
          <div data-result className="pv-sheet" style={{ overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: pages.slice(0, 2).join('') }} />
          {pages.length > 2 && <p className="hint">Showing the first 2 of {pages.length} pages. Print includes all of them.</p>}
          <div className="row"><button type="button" className="tap" onClick={() => printHtml('Price tags', pages.join(''), css)}>Print or save as PDF</button></div>
          <p className="hint">In the print dialog choose A4, scale 100% (Actual size) and no headers or footers. To get a PDF, choose Save as PDF as the printer. The dashed lines are cut lines.</p>
        </>
      )}
      <BusinessLinks current="price-tag-maker" />
    </div>
  );
}
