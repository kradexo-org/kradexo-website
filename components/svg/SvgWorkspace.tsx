'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import * as S from '@/lib/svg';
import { update, useWorkspace } from './store';
import { useSvg, type Svg } from './useSvg';
import { PreviewTab } from './PreviewTab';
import { PngTab } from './PngTab';
import { UriTab } from './UriTab';
import { JsxTab } from './JsxTab';

export type Tab = 'preview' | 'png' | 'uri' | 'react' | 'native';
export const TABS: { id: Tab; label: string; href: string }[] = [
  { id: 'preview', label: 'Preview', href: '/files/svg-viewer' },
  { id: 'png', label: 'PNG', href: '/files/svg-to-png' },
  { id: 'uri', label: 'Data URI', href: '/files/svg-to-data-uri' },
  { id: 'react', label: 'React', href: '/files/svg-to-react' },
  { id: 'native', label: 'React Native', href: '/files/svg-to-react-native' },
];

/** What the SVG links to or uses that may not show up, said once for every tab. */
export function Warnings({ svg, where }: { svg: Svg; where: string }) {
  const out: React.ReactNode[] = [];
  if (svg.embedding) out.push(<p key="e" className="ft-muted svg-note">Fetching outside images and fonts…</p>);
  if (svg.failed.length) out.push(
    <div key="f" className="ft-warn" role="alert">
      <strong>Not included {where}:</strong>
      <ul className="svg-links">{svg.failed.map(u => <li key={u}>{u}</li>)}</ul>
      The site that hosts {svg.failed.length === 1 ? 'it' : 'them'} does not allow downloads from other websites, or the link is relative. Put the file inside the SVG (as a data URI) to include it.
    </div>,
  );
  if (svg.embedded.length) out.push(<p key="ok" className="ft-muted svg-note">✓ {svg.embedded.length} outside {svg.embedded.length === 1 ? 'file was' : 'files were'} downloaded and put inside, so {svg.embedded.length === 1 ? 'it shows' : 'they show'} {where}.</p>);
  if (svg.missing.length) out.push(<p key="m" className="ft-warn">Font{svg.missing.length === 1 ? '' : 's'} not on this device: <strong>{svg.missing.join(', ')}</strong>. A similar font is used instead, so text may look different. Convert text to outlines in your design app, or link the font from Google Fonts.</p>);
  if (svg.info?.scripts) out.push(<p key="s" className="ft-muted svg-note">Scripts and click actions inside the SVG do not run here or in images.</p>);
  return out.length ? <div className="svg-warnings">{out}</div> : null;
}

export function SvgWorkspace({ tab }: { tab: Tab }) {
  const ws = useWorkspace();
  const svg = useSvg(ws.code);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  const open = async (f: File | null | undefined) => {
    if (!f) return;
    if (f.size > S.MAX_SVG) { setError(`${f.name} is ${S.bytes(f.size)}. The limit is 5 MB.`); return; }
    const text = await f.text();
    if (!/<svg[\s>]/i.test(text)) { setError(`${f.name} is not an SVG file.`); return; }
    setError('');
    update(s => ({ code: text, name: f.name, jsx: { ...s.jsx, name: '' } }));
  };

  const problem = svg.parsed.ok || !svg.ready ? null : svg.parsed.problem;
  const goLine = () => {
    const t = area.current;
    if (!t || !problem?.line) return;
    const lines = t.value.split('\n');
    const start = lines.slice(0, problem.line - 1).reduce((n, l) => n + l.length + 1, 0);
    t.focus();
    t.setSelectionRange(start, start + (lines[problem.line - 1]?.length ?? 0));
  };
  const i = svg.info;

  return (
    <div className="tool-box ft svg-ws">
      <div className="svg-grid">
        <section className="svg-input" aria-label="Your SVG"
          onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={e => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]); }} data-over={over || undefined}>
          <div className="svg-input-bar">
            <button type="button" className="chip ft-main" onClick={() => file.current?.click()}>Open SVG</button>
            <input ref={file} id="svg-file" type="file" accept=".svg,image/svg+xml" hidden onChange={e => { open(e.target.files?.[0]); e.target.value = ''; }} />
            <button type="button" className="chip" disabled={!svg.parsed.ok} onClick={() => update({ code: S.clean(ws.code) })} title="Remove comments, editor data and extra spaces">Clean up</button>
            <button type="button" className="chip" onClick={() => { setError(''); update(s => ({ code: S.SAMPLE, name: 'image.svg', jsx: { ...s.jsx, name: '' } })); }}>Sample</button>
            <button type="button" className="chip" onClick={() => { setError(''); update({ code: '', name: 'image.svg' }); area.current?.focus(); }}>Clear</button>
          </div>
          <textarea ref={area} className="svg-code" aria-label="SVG code" spellCheck={false} autoComplete="off" autoCapitalize="off"
            value={ws.code} aria-invalid={!!problem && !!ws.code.trim()} placeholder="Paste SVG code here, or drop an .svg file"
            onChange={e => { setError(''); update({ code: e.target.value }); }} />
          <p className="svg-status" aria-live="polite">
            {error ? <span className="ft-error">{error}</span>
              : problem ? (ws.code.trim() ? <span className="ft-error">{problem.line ? <button type="button" className="svg-line" onClick={goLine}>Line {problem.line}{problem.column ? `, column ${problem.column}` : ''}</button> : null} {problem.message}</span> : <span>{problem.message}</span>)
                : i && <span>{i.width} × {i.height} · {S.bytes(i.bytes)} · {i.counts.total} element{i.counts.total === 1 ? '' : 's'}</span>}
          </p>
        </section>

        <section className="svg-output" aria-label="Output">
          <nav className="svg-tabs" aria-label="SVG tools">
            {TABS.map(t => <Link key={t.id} href={t.href} scroll={false} aria-current={t.id === tab ? 'page' : undefined}>{t.label}</Link>)}
          </nav>
          {tab === 'preview' && <PreviewTab svg={svg} />}
          {tab === 'png' && <PngTab svg={svg} />}
          {tab === 'uri' && <UriTab svg={svg} />}
          {(tab === 'react' || tab === 'native') && <JsxTab svg={svg} native={tab === 'native'} />}
        </section>
      </div>
    </div>
  );
}

/** Output area every tab shows when the SVG cannot be read. */
export function Empty({ svg }: { svg: Svg }) {
  const p = svg.parsed.ok ? null : svg.parsed.problem;
  return <div className="result svg-result"><p className="hint">{!p ? 'Reading the SVG…' : p.line || /valid|tag|attribute|quote|closed|extra|ends/i.test(p.message) ? 'Fix the SVG code to see the result here.' : p.message}</p></div>;
}
