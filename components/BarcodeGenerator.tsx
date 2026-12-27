'use client';
import { BusinessLinks } from './BusinessLinks';
import { useMemo, useState } from 'react';
import { KINDS, encode, svgOf, type Kind } from '@/lib/barcode';
import { barcodeCanvas } from '@/lib/barcodeImage';
import { download, toBlob } from '@/lib/imageTools';
import { zip } from '@/lib/zip';

const SAMPLE: Record<Kind, string> = { code128: 'KRADEXO-2026', ean13: '590123412345', ean8: '9638507', upca: '03600029145', code39: 'KRADEXO 26', itf: '12345678' };

export function BarcodeGenerator() {
  const [kind, setKind] = useState<Kind>('code128');
  const [text, setText] = useState(SAMPLE.code128);
  const [bulk, setBulk] = useState(false);
  const [mw, setMw] = useState(2), [h, setH] = useState(90);
  const [label, setLabel] = useState(true);
  const [note, setNote] = useState('');
  const lines = useMemo(() => (bulk ? text.split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 200) : [text]), [text, bulk]);
  const results = useMemo(() => lines.map(l => ({ line: l, r: encode(kind, l) })), [lines, kind]);
  const look = { moduleW: mw, height: h, text: label };
  const first = results[0]?.r;
  const okAll = results.length > 0 && results.every(x => typeof x.r !== 'string');

  const one = async (type: 'png' | 'svg') => {
    if (!first || typeof first === 'string') return;
    const name = `barcode-${kind}-${first.text.replace(/[^\w-]+/g, '_')}`;
    if (type === 'svg') download(new Blob([svgOf(first, kind, look).svg], { type: 'image/svg+xml' }), `${name}.svg`);
    else download(await toBlob(await barcodeCanvas(first, kind, look, 2), 'image/png'), `${name}.png`);
  };
  const all = async (type: 'png' | 'svg') => {
    setNote('Making the files…');
    const files = [];
    for (const { r } of results) {
      if (typeof r === 'string') continue;
      const name = `${kind}-${r.text.replace(/[^\w-]+/g, '_')}.${type}`;
      files.push({ name, blob: type === 'svg' ? new Blob([svgOf(r, kind, look).svg], { type: 'image/svg+xml' }) : await toBlob(await barcodeCanvas(r, kind, look, 2), 'image/png') });
    }
    download(await zip(files), `barcodes-${kind}.zip`);
    setNote(`Saved ${files.length} barcode${files.length > 1 ? 's' : ''} in a ZIP.`);
  };

  return (
    <div className="tool-box">
      <div className="fields sm">
        <label><span>Barcode type</span><select value={kind} onChange={e => { const k = e.target.value as Kind; setKind(k); if (!bulk) setText(SAMPLE[k]); }}>{KINDS.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</select></label>
        <label className="tick"><input type="checkbox" checked={bulk} onChange={e => setBulk(e.target.checked)} /><span>Make many (one per line)</span></label>
      </div>
      <p className="hint">{KINDS.find(k => k.id === kind)!.hint}</p>
      <label className="fields wide"><span>{bulk ? 'Text or numbers, one per line (up to 200)' : 'Text or number'}</span>
        {bulk ? <textarea rows={6} value={text} onChange={e => setText(e.target.value)} /> : <input value={text} onChange={e => setText(e.target.value)} />}
      </label>
      <div className="fields sm" style={{ marginTop: 10 }}>
        <label><span>Bar width ({mw} px per module)</span><input type="range" min={1} max={6} value={mw} onChange={e => setMw(Number(e.target.value))} /></label>
        <label><span>Height ({h} px)</span><input type="range" min={30} max={250} value={h} onChange={e => setH(Number(e.target.value))} /></label>
        <label className="tick"><input type="checkbox" checked={label} onChange={e => setLabel(e.target.checked)} /><span>Print the text under the bars</span></label>
      </div>
      <div className="result" role="status" aria-live="polite">
        {results.map(({ line, r }, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            {typeof r === 'string' ? <p className="hint err" role="alert">{bulk ? `"${line}": ` : ''}{r}</p> : (i < 6 && <>
              {/* eslint-disable-next-line react/no-danger */}
              <div style={{ overflow: 'auto', background: '#fff', borderRadius: 8, border: '1px solid var(--line)', padding: 6, textAlign: 'center' }} aria-label={`Barcode for ${r.text}`} role="img" dangerouslySetInnerHTML={{ __html: svgOf(r, kind, look).svg }} />
              {r.note && <p className="hint">{r.note}</p>}
            </>)}
          </div>
        ))}
        {bulk && results.length > 6 && <p className="hint">Showing the first 6 of {results.length}. All are in the download.</p>}
      </div>
      <div className="row">
        {!bulk ? <><button type="button" className="tap" disabled={!okAll} onClick={() => one('png')}>Download PNG</button><button type="button" className="btn2" disabled={!okAll} onClick={() => one('svg')}>SVG</button></>
          : <><button type="button" className="tap" disabled={!results.some(x => typeof x.r !== 'string')} onClick={() => all('png')}>All as PNG (ZIP)</button><button type="button" className="btn2" disabled={!results.some(x => typeof x.r !== 'string')} onClick={() => all('svg')}>All as SVG (ZIP)</button></>}
      </div>
      <p className="hint" role="status">{note}</p>
      <p className="hint"><b>Real products need real numbers.</b> A shop or marketplace will only accept an EAN-13 or UPC-A whose number was issued to your business by GS1 (in India, GS1 India). This page makes a correctly built barcode from any number, which is fine for your own stock, for practice and for internal labels, but it does not give you the right to use that number on a product you sell. Print at a size your scanner can read and test it before printing many.</p>
      <BusinessLinks current="barcode-generator" />
    </div>
  );
}
