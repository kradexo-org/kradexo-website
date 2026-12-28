'use client';
import { useMemo } from 'react';
import * as S from '@/lib/svg';
import { update, useWorkspace } from './store';
import { useCopy, type Svg } from './useSvg';
import { Empty, Warnings } from './SvgWorkspace';

function Snippet({ label, value, id, copied, copy }: { label: string; value: string; id: string; copied: string; copy: (v: string, what: string) => void }) {
  return (
    <div className="svg-snippet">
      <div className="svg-snippet-head">
        <span>{label}</span>
        <button type="button" className="chip" onClick={() => copy(value, id)}>{copied === id ? 'Copied ✓' : copied === `!${id}` ? 'Copy not allowed' : 'Copy'}</button>
      </div>
      <textarea readOnly aria-label={label} value={value} rows={3} spellCheck={false} onFocus={e => e.target.select()} />
    </div>
  );
}

export function UriTab({ svg }: { svg: Svg }) {
  const { uri: o, preview } = useWorkspace();
  const [copied, copy] = useCopy();
  const hasOutside = !!svg.info?.outside.length;
  const source = useMemo(() => {
    if (!svg.parsed.ok) return '';
    const base = o.embed && hasOutside ? svg.full : new XMLSerializer().serializeToString(svg.parsed.svg);
    return o.clean ? S.clean(base) : base;
  }, [svg.parsed, svg.full, o.clean, o.embed, hasOutside]);
  const encoded = useMemo(() => (source ? S.dataUriEncoded(source) : ''), [source]);
  const base64 = useMemo(() => (source ? S.dataUriBase64(source) : ''), [source]);

  if (!svg.parsed.ok || !svg.info) return <Empty svg={svg} />;
  const set = (change: Partial<typeof o>) => update(s => ({ uri: { ...s.uri, ...change } }));
  const uri = o.kind === 'encoded' ? encoded : base64;
  const smaller = encoded.length <= base64.length ? 'encoded' : 'base64';

  return (
    <div className="svg-panel">
      <div className="svg-controls">
        <div className="ft-seg" role="group" aria-label="Encoding">
          <button type="button" aria-pressed={o.kind === 'encoded'} onClick={() => set({ kind: 'encoded' })}>URL-encoded</button>
          <button type="button" aria-pressed={o.kind === 'base64'} onClick={() => set({ kind: 'base64' })}>Base64</button>
        </div>
        <label className="svg-check"><input type="checkbox" checked={o.clean} onChange={e => set({ clean: e.target.checked })} /> Clean up first</label>
        {hasOutside && <label className="svg-check"><input type="checkbox" checked={o.embed} onChange={e => set({ embed: e.target.checked })} /> Put outside images and fonts inside</label>}
      </div>
      <p className="ft-muted svg-note">
        {o.kind === 'encoded' ? 'URL-encoded keeps the SVG readable and is usually the smallest. Best for CSS.' : 'Base64 works everywhere, but is about a third bigger than the SVG.'}
      </p>

      <div className="result svg-result">
        <dl>
          <div><dt>URL-encoded</dt><dd>{S.bytes(encoded.length)}{smaller === 'encoded' ? ' · smaller' : ''}</dd></div>
          <div><dt>Base64</dt><dd>{S.bytes(base64.length)}{smaller === 'base64' ? ' · smaller' : ''}</dd></div>
        </dl>
      </div>

      <Snippet label="Data URI" id="uri" value={uri} copied={copied} copy={copy} />
      <Snippet label="CSS background" id="css" value={`background-image: url("${uri}");`} copied={copied} copy={copy} />
      <Snippet label="HTML image" id="html" value={`<img src="${uri}" width="${svg.info.width}" height="${svg.info.height}" alt="">`} copied={copied} copy={copy} />

      <figure className="svg-uri-preview">
        <figcaption>Drawn from the data URI</figcaption>
        <div className="svg-stage svg-stage-small" data-bg={preview.bg}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={uri} alt="The SVG drawn from the data URI" data-fit />
        </div>
      </figure>
      {hasOutside && !o.embed && <p className="ft-warn">This SVG links to outside files. Browsers do not load them from a data URI, so they will be missing. Tick “Put outside images and fonts inside”.</p>}
      {o.embed && <Warnings svg={svg} where="in the data URI" />}
    </div>
  );
}
