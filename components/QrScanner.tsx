'use client';
import { BusinessLinks } from './BusinessLinks';
import { useEffect, useRef, useState } from 'react';
import * as Q from '@/lib/qr';

const SAFE = /^(https?:|mailto:|tel:|sms:)/i;

export function QrScanner() {
  const [result, setResult] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const loop = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);

  const stop = () => {
    cancelAnimationFrame(loop.current);
    stream.current?.getTracks().forEach(t => t.stop());
    stream.current = null;
    setCamera(false);
  };
  useEffect(() => stop, []);

  const found = (text: string) => { setResult(text); setCopied(false); setNote(''); if (navigator.vibrate) navigator.vibrate(60); };

  const start = async () => {
    setNote(''); setResult(null); setPreview(null);
    if (!navigator.mediaDevices?.getUserMedia) { setNote('This browser cannot use the camera here. Upload a photo of the code instead.'); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
      stream.current = s;
      setCamera(true);
      const v = video.current!;
      v.srcObject = s;
      await v.play();
      let last = 0;
      const tick = async (t: number) => {
        if (!stream.current) return;
        // About 6 reads a second is plenty and keeps phones cool
        if (t - last > 160 && v.readyState >= 2) {
          last = t;
          const text = await Q.decode(v).catch(() => null);
          if (text != null && stream.current) { stop(); found(text); return; }
        }
        loop.current = requestAnimationFrame(tick);
      };
      loop.current = requestAnimationFrame(tick);
    } catch (e) {
      stop();
      const name = (e as Error).name;
      setNote(name === 'NotAllowedError' ? 'Camera permission was refused. Allow it in the browser settings, or upload a photo.' : name === 'NotFoundError' ? 'No camera was found. Upload a photo of the code instead.' : 'The camera could not start. Upload a photo of the code instead.');
    }
  };

  const readFile = async (f: File | undefined | null) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setNote('Choose an image: a photo or screenshot of the code.'); return; }
    stop(); setBusy(true); setResult(null); setNote('');
    const url = URL.createObjectURL(f);
    setPreview(old => { if (old) URL.revokeObjectURL(old); return url; });
    try {
      const img = await Q.loadImage(url);
      const text = await Q.decode(img);
      if (text == null) setNote('No QR code found. Try a sharper, closer photo with the whole code in view.');
      else found(text);
    } catch { setNote('That image could not be read.'); }
    setBusy(false);
  };

  // Paste a screenshot straight in
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find(x => x.type.startsWith('image/'));
      if (f) { e.preventDefault(); readFile(f); }
    };
    addEventListener('paste', paste);
    return () => removeEventListener('paste', paste);
  });

  const info = result != null ? Q.describe(result) : null;
  const copy = (t: string) => navigator.clipboard?.writeText(t).then(() => setCopied(true), () => {});

  return (
    <div className="tool-box qr qr-scan">
      <div className="qr-grid">
        <div className="qr-form">
          <div className={`qr-cam${camera ? ' on' : ''}`} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); readFile(e.dataTransfer.files[0]); }}>
            <video ref={video} muted playsInline hidden={!camera} aria-label="Camera view" />
            {camera && <span className="qr-aim" aria-hidden="true" />}
            {!camera && (preview ? <img src={preview} alt="Picked image" /> : (
              <p className="qr-empty">Point your camera at a QR code, or upload, drop or paste a picture of one.</p>
            ))}
          </div>
          <div className="qr-row">
            {camera
              ? <button type="button" className="chip qr-main" onClick={stop}>Stop camera</button>
              : <button type="button" className="chip qr-main" onClick={start}>Scan with camera</button>}
            <button type="button" className="chip" onClick={() => fileInput.current?.click()} disabled={busy}>{busy ? 'Reading…' : 'Upload image'}</button>
            <input ref={fileInput} id="qr-scan-file" type="file" accept="image/*" hidden onChange={e => { readFile(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          <p className="qr-small">Images and camera frames are read on your device. Nothing is uploaded.</p>
        </div>

        <div className="result qr-out" aria-live="polite">
          {info ? (
            <div className="qr-found">
              <p className="qr-check qr-ok" id="qr-kind">✓ {info.kind}</p>
              {info.parts.length > 0 && <dl>{info.parts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              <pre className="qr-text" id="qr-result">{result}</pre>
            </div>
          ) : <p className="qr-empty">{note || 'The content of the code appears here.'}</p>}
          {info && note && <p className="qr-warn">{note}</p>}
        </div>
      </div>
      {info && (
        <div className="qr-after">
          <button type="button" className="chip qr-main" onClick={() => copy(result!)}>{copied ? 'Copied' : 'Copy text'}</button>
          {info.kind === 'Wi-Fi network' && info.parts[1][1] && <button type="button" className="chip" onClick={() => copy(info.parts[1][1])}>Copy password</button>}
          {info.link && SAFE.test(info.link) && <a className="chip" href={info.link} target="_blank" rel="noopener noreferrer nofollow">Open {info.kind === 'Web link' ? 'link' : info.kind.toLowerCase()}</a>}
          <button type="button" className="chip" onClick={start}>Scan another</button>
          {info.kind === 'Web link' && <span className="qr-small">Check the address before you open it: anyone can print a QR code.</span>}
        </div>
      )}
    </div>
  );
}      <BusinessLinks current="qr-code-scanner" />

