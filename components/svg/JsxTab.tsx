'use client';
import { useMemo, useState } from 'react';
import * as S from '@/lib/svg';
import { componentName, toJsx } from '@/lib/svgJsx';
import { update, useWorkspace } from './store';
import { saveFile, useCopy, useSvgUrl, type Svg } from './useSvg';
import { Empty } from './SvgWorkspace';

export function JsxTab({ svg, native }: { svg: Svg; native: boolean }) {
  const { jsx: o, name, preview } = useWorkspace();
  const [copied, copy] = useCopy();
  const [colour, setColour] = useState('#6366f1');
  const comp = o.name || componentName(name);
  const result = useMemo(() => {
    if (!svg.parsed.ok) return null;
    const cleaned = S.parse(S.clean(new XMLSerializer().serializeToString(svg.parsed.svg)));
    return toJsx(cleaned.ok ? cleaned.svg : svg.parsed.svg, { name: comp, typescript: o.typescript, props: o.props, currentColor: o.currentColor, removeSize: o.removeSize, native });
  }, [svg.parsed, comp, o.typescript, o.props, o.currentColor, o.removeSize, native]);

  // Preview: the same changes applied to the SVG itself (currentColor shown in a sample colour)
  const previewCode = useMemo(() => {
    if (!svg.parsed.ok || !svg.info) return null;
    const el = svg.parsed.svg.cloneNode(true) as Element;
    if (o.currentColor) {
      for (const e of [el, ...el.querySelectorAll('*')]) {
        for (const a of ['fill', 'stroke']) { const v = e.getAttribute(a); if (v && !/^(none|transparent|currentColor|inherit)$/i.test(v) && !/^url\(/i.test(v)) e.setAttribute(a, 'currentColor'); }
        const st = e.getAttribute('style');
        if (st) e.setAttribute('style', st.replace(/(^|;)\s*(fill|stroke)\s*:\s*(?!none|transparent|currentColor|url\()[^;]+/gi, '$1$2:currentColor'));
      }
      el.setAttribute('color', colour);
    }
    if (o.removeSize && !el.getAttribute('viewBox')) el.setAttribute('viewBox', `0 0 ${svg.info.width} ${svg.info.height}`);
    el.setAttribute('width', String(svg.info.width));
    el.setAttribute('height', String(svg.info.height));
    return new XMLSerializer().serializeToString(el);
  }, [svg.parsed, svg.info, o.currentColor, o.removeSize, colour]);
  const url = useSvgUrl(previewCode);

  if (!svg.parsed.ok || !result) return <Empty svg={svg} />;
  const set = (change: Partial<typeof o>) => update(s => ({ jsx: { ...s.jsx, ...change } }));
  const ext = o.typescript ? 'tsx' : 'jsx';
  const file = `${comp}.${ext}`;

  return (
    <div className="svg-panel">
      <div className="svg-settings">
        <label className="ft-wide"><span>Component name</span>
          <input type="text" aria-label="Component name" value={o.name} placeholder={componentName(name)} spellCheck={false} autoComplete="off"
            onChange={e => set({ name: e.target.value.replace(/[^A-Za-z0-9_$]/g, '') })} />
        </label>
        <div className="ft-wide"><span>Language</span>
          <div className="ft-seg" role="group" aria-label="Language">
            <button type="button" aria-pressed={o.typescript} onClick={() => set({ typescript: true })}>TypeScript</button>
            <button type="button" aria-pressed={!o.typescript} onClick={() => set({ typescript: false })}>JavaScript</button>
          </div>
        </div>
      </div>
      <div className="svg-checks">
        <label className="svg-check"><input type="checkbox" checked={o.props} onChange={e => set({ props: e.target.checked })} /> Pass props through <small>(set size, colour and more from outside)</small></label>
        <label className="svg-check"><input type="checkbox" checked={o.currentColor} onChange={e => set({ currentColor: e.target.checked })} /> Use currentColor <small>(the icon takes the text colour)</small></label>
        <label className="svg-check"><input type="checkbox" checked={o.removeSize} onChange={e => set({ removeSize: e.target.checked })} /> Remove fixed width and height <small>(size it with CSS{native ? ' or props' : ''})</small></label>
      </div>
      {native && <p className="ft-muted svg-note">Needs the react-native-svg package: <code>npx expo install react-native-svg</code> or <code>npm install react-native-svg</code>.</p>}

      <div className="result svg-result">
        <div className="svg-snippet">
          <div className="svg-snippet-head">
            <span>{file}</span>
            <span className="chips">
              <button type="button" className="chip ft-main" onClick={() => copy(result.code, 'code')}>{copied === 'code' ? 'Copied ✓' : copied === '!code' ? 'Copy not allowed' : 'Copy code'}</button>
              <button type="button" className="chip" onClick={() => saveFile(new Blob([result.code], { type: 'text/plain' }), file)}>Download {ext}</button>
            </span>
          </div>
          <textarea readOnly aria-label={`${native ? 'React Native' : 'React'} component code`} className="svg-jsx" value={result.code} spellCheck={false} rows={Math.min(22, result.code.split('\n').length + 1)} />
        </div>
      </div>
      {result.notes.length > 0 && <ul className="ft-warn svg-notes">{result.notes.map(n => <li key={n}>{n}</li>)}</ul>}

      <figure className="svg-uri-preview">
        <figcaption>
          Preview{o.currentColor && <> in <label className="svg-inline-colour"><input type="color" aria-label="Preview text colour" value={colour} onChange={e => setColour(e.target.value)} /> this colour</label></>}
        </figcaption>
        <div className="svg-stage svg-stage-small" data-bg={preview.bg}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {url && <img src={url} alt="Preview of the component" data-fit />}
        </div>
      </figure>
    </div>
  );
}
