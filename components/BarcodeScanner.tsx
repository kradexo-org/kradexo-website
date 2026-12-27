'use client';
import { BusinessLinks } from './BusinessLinks';
import { useEffect, useRef, useState } from 'react';

type Hit = { text: string; format: string; at: number };
const FORMATS = ['Code128', 'EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code39', 'Code93', 'ITF', 'Codabar', 'DataBar'] as const;

type Reader = (img: ImageData) => Promise<{ text: string; format: string }[]>;
let reader: Promise<Reader> | null = null;
// zxing-cpp compiled to WebAssembly (MIT / Apache-2.0). Loaded only when the page is used, and the wasm file comes from this site.
function loadReader(): Promise<Reader> {
  reader ??= import('zxing-wasm/reader').then(async z => {
    z.setZXingModuleOverrides({ locateFile: (p: string, prefix: string) => (p.endsWith('.wasm') ? '/vendor/zxing-wasm/zxing_reader.wasm' : prefix + p) });
    return async (img: ImageData) => (await z.readBarcodes(img, { formats: [...FORMATS], tryHarder: true, maxNumberOfSymbols: 5 })).filter(r => r.isValid).map(r => ({ text: r.text, format: r.format }));
  });
  return reader;
}

export function BarcodeScanner() {
  const [hits, setHits] = useState<Hit[]>([]);
  const [msg, setMsg] = useState('');
  const [cam, setCam] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const add = (r: { text: string; format: string }[]) => setHits(h => { const out = [...h]; for (const x of r) if (!out.some(y => y.text === x.text && y.format === x.format)) out.unshift({ ...x, at: Date.now() }); return out.slice(0, 50); });

  const fromFile = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = [...files]; // the input is cleared right after this call, which empties the live FileList
    setMsg('Reading…');
    const read = await loadReader();
    let found = 0; const bad: string[] = [];
    for (const f of list.slice(0, 20)) {
      try {
        const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
        const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
        const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(bmp, 0, 0); bmp.close();
        let r = await read(g.getImageData(0, 0, c.width, c.height));
        if (!r.length) { // a big photo may need a smaller copy to find the bars
          const k = 1200 / Math.max(c.width, c.height);
          if (k < 1) { const s = document.createElement('canvas'); s.width = c.width * k; s.height = c.height * k; const sg = s.getContext('2d', { willReadFrequently: true })!; sg.drawImage(c, 0, 0, s.width, s.height); r = await read(sg.getImageData(0, 0, s.width, s.height)); }
        }
        found += r.length; add(r);
        if (!r.length) bad.push(f.name);
      } catch { bad.push(f.name); }
    }
    setMsg(found ? `Found ${found} barcode${found > 1 ? 's' : ''}.${bad.length ? ` Nothing found in ${bad.join(', ')}.` : ''}` : `No barcode found in ${bad.join(', ') || 'the picture'}. Try a sharper, closer, well-lit photo with the whole barcode in view.`);
  };

  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; setCam(false); };
  const start = async () => {
    setMsg('Starting the camera…');
    try {
      const read = await loadReader();
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
      stream.current = s; setCam(true);
      await new Promise(r => setTimeout(r, 50));
      const v = video.current!; v.srcObject = s; await v.play();
      setMsg('Point the camera at a barcode.');
      const c = document.createElement('canvas'); let busy = false;
      timer.current = setInterval(async () => {
        if (busy || !v.videoWidth) return; busy = true;
        c.width = v.videoWidth; c.height = v.videoHeight;
        const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(v, 0, 0);
        try { const r = await read(g.getImageData(0, 0, c.width, c.height)); if (r.length) { add(r); setMsg(`Found: ${r[0].text}`); } } catch { /* next frame */ }
        busy = false;
      }, 250);
    } catch (e) {
      setMsg(e instanceof DOMException && e.name === 'NotAllowedError' ? 'The camera was blocked. Allow it in the browser address bar, or upload a photo instead.' : 'The camera could not be started on this device. Upload a photo instead.');
      stop();
    }
  };
  useEffect(() => stop, []);

  return (
    <div className="tool-box">
      <div className="row" style={{ marginTop: 0 }}>
        {!cam ? <button type="button" className="tap" onClick={start}>Scan with camera</button> : <button type="button" className="tap" onClick={stop}>Stop camera</button>}
      </div>
      {cam && <video ref={video} className="pv plain" playsInline muted style={{ width: 'min(480px,100%)' }} aria-label="Camera view" />}
      <label className="drop" style={{ marginTop: 12 }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); fromFile(e.dataTransfer.files); }}>
        Or choose or drop a photo or screenshot of a barcode
        <input type="file" accept="image/*" multiple onChange={e => { fromFile(e.target.files); e.target.value = ''; }} />
        <small>Reads Code 128, EAN-13, EAN-8, UPC-A, UPC-E, Code 39, Code 93, ITF, Codabar and DataBar. Pictures and camera frames are read on this device and never uploaded.</small>
      </label>
      <p className="hint" role="status">{msg}</p>
      <div className="result">
        {hits.length > 0 && <dl>{hits.map(h => <div key={h.text + h.format}><dt>{h.format}</dt><dd>{h.text} <button type="button" className="chip" onClick={() => navigator.clipboard?.writeText(h.text)}>Copy</button></dd></div>)}</dl>}
        {hits.length > 0 && <button type="button" className="chip" onClick={() => setHits([])}>Clear results</button>}
      </div>
      <p className="hint">This page reads one-line barcodes. For QR codes use the <a href="/business/qr-code-scanner">QR Code Scanner</a>, and to make barcodes use the <a href="/business/barcode-generator">Barcode Generator</a>.</p>
      <BusinessLinks current="barcode-scanner" />
    </div>
  );
}
