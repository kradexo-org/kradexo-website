// SVG to a React or React Native component. Works on a parsed SVG element (from lib/svg parse).

export type JsxOptions = { name: string; typescript: boolean; props: boolean; currentColor: boolean; removeSize: boolean; native: boolean };
export type JsxResult = { code: string; notes: string[]; components: string[] };

/** "arrow-left.svg" → "ArrowLeft"; falls back to "Icon". */
export function componentName(file: string): string {
  const words = file.replace(/\.[^.]+$/, '').split(/[^A-Za-z0-9]+/).filter(Boolean);
  let name = words.map(w => w[0].toUpperCase() + w.slice(1)).join('');
  if (!name) return 'Icon';
  if (/^\d/.test(name)) name = `Svg${name}`;
  // Names taken by react-native-svg or the browser (Image, Text, Path…) get "Icon" added
  if (RESERVED.has(name)) name = `${name}Icon`;
  return name;
}
const RESERVED = new Set(['Svg', 'G', 'Path', 'Rect', 'Circle', 'Ellipse', 'Line', 'Polyline', 'Polygon', 'Text', 'TSpan', 'TextPath', 'Defs', 'LinearGradient', 'RadialGradient', 'Stop', 'ClipPath', 'Mask', 'Pattern', 'Use', 'Symbol', 'Image', 'Marker', 'ForeignObject', 'Filter', 'Option', 'Audio', 'Object', 'Function', 'Map', 'Set', 'Array', 'String', 'Number', 'Date', 'Error', 'Element', 'Node', 'Document', 'Window', 'Event', 'Proxy', 'Promise', 'React', 'Fragment', 'Component']);

const SPECIAL: Record<string, string> = { class: 'className', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xml:lang': 'xmlLang', 'xmlns:xlink': 'xmlnsXlink', 'xlink:title': 'xlinkTitle', 'xlink:role': 'xlinkRole', 'xlink:show': 'xlinkShow', 'xlink:actuate': 'xlinkActuate', 'xlink:arcrole': 'xlinkArcrole', 'xlink:type': 'xlinkType', tabindex: 'tabIndex', for: 'htmlFor' };
const camel = (s: string) => s.replace(/[-:]([a-z])/g, (_, c: string) => c.toUpperCase());
export const attrName = (n: string) => SPECIAL[n] ?? (/^(data|aria)-/.test(n) ? n : camel(n));

/** "fill: red; stroke-width: 2" → [["fill","red"],["strokeWidth","2"]] */
function styleParts(style: string): [string, string][] {
  return style.split(';').map(d => d.split(/:(.*)/s)).filter(([k, v]) => k?.trim() && v?.trim())
    .map(([k, v]) => [k.trim().startsWith('--') ? k.trim() : camel(k.trim().toLowerCase().replace(/^-(webkit|moz|ms)-/, (_, p: string) => `${p}-`)).replace(/^(webkit|moz)/, m => m[0].toUpperCase() + m.slice(1)), v.trim()]);
}

const NATIVE: Record<string, string> = {
  svg: 'Svg', g: 'G', path: 'Path', rect: 'Rect', circle: 'Circle', ellipse: 'Ellipse', line: 'Line', polyline: 'Polyline', polygon: 'Polygon',
  text: 'Text', tspan: 'TSpan', textPath: 'TextPath', defs: 'Defs', linearGradient: 'LinearGradient', radialGradient: 'RadialGradient', stop: 'Stop',
  clipPath: 'ClipPath', mask: 'Mask', pattern: 'Pattern', use: 'Use', symbol: 'Symbol', image: 'Image', marker: 'Marker', foreignObject: 'ForeignObject',
  filter: 'Filter', feGaussianBlur: 'FeGaussianBlur', feOffset: 'FeOffset', feBlend: 'FeBlend', feColorMatrix: 'FeColorMatrix', feComposite: 'FeComposite',
  feFlood: 'FeFlood', feMerge: 'FeMerge', feMergeNode: 'FeMergeNode', feDropShadow: 'FeDropShadow',
};
const PAINT = new Set(['fill', 'stroke']);
const isColour = (v: string) => !/^(none|transparent|currentColor|inherit)$/i.test(v.trim()) && !/^url\(/i.test(v.trim());
const jsxValue = (v: string) => (/["{}\\\n]/.test(v) ? `{${JSON.stringify(v)}}` : `"${v}"`);

export function toJsx(svg: Element, o: JsxOptions): JsxResult {
  const notes = new Set<string>();
  const used = new Set<string>();
  let recoloured = 0;
  const root = svg.cloneNode(true) as Element;

  if (o.removeSize) {
    if (!root.getAttribute('viewBox')) {
      const w = parseFloat(root.getAttribute('width') ?? ''), h = parseFloat(root.getAttribute('height') ?? '');
      if (w > 0 && h > 0) root.setAttribute('viewBox', `0 0 ${w} ${h}`);
    }
    root.removeAttribute('width');
    root.removeAttribute('height');
  }

  const paint = (name: string, value: string) => {
    if (o.currentColor && PAINT.has(name) && isColour(value)) { recoloured++; return 'currentColor'; }
    return value;
  };

  const attrs = (el: Element, isRoot: boolean): string[] => {
    const out: string[] = [];
    for (const a of [...el.attributes]) {
      const n = a.name;
      if (/^on/i.test(n)) { notes.add('Event attributes such as onclick were removed.'); continue; }
      if (n === 'version' || n === 'xmlns' && o.native || n.startsWith('xmlns:') && o.native) continue;
      if (/^(inkscape|sodipodi|sketch):/.test(n) || /^xmlns:(inkscape|sodipodi|sketch)$/.test(n)) continue;
      if (n === 'style') {
        const parts = styleParts(a.value).map(([k, v]) => [k, paint(k, v)] as [string, string]);
        if (!parts.length) continue;
        if (o.native) for (const [k, v] of parts) out.push(`${k}=${jsxValue(v)}`);
        else out.push(`style={{ ${parts.map(([k, v]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')} }}`);
        continue;
      }
      if (o.native && n === 'class') { notes.add('CSS classes are not supported in React Native and were removed.'); continue; }
      const name = o.native && n === 'xlink:href' ? 'href' : attrName(n);
      out.push(`${name}=${jsxValue(paint(n, a.value))}`);
    }
    if (isRoot && o.props) out.push('{...props}');
    return out;
  };

  const lines: string[] = [];
  const walk = (el: Element, depth: number) => {
    const pad = '  '.repeat(depth);
    const local = el.localName;
    if (['metadata', 'script'].includes(local) || el.prefix && /^(inkscape|sodipodi|sketch)$/.test(el.prefix)) {
      if (local === 'script') notes.add('Scripts inside the SVG were removed.');
      return;
    }
    let tag = local;
    if (o.native) {
      if (local === 'style') { notes.add('CSS in a <style> block is not supported in React Native and was removed. Move colours into fill and stroke.'); return; }
      if (local === 'title' || local === 'desc') return;
      if (!NATIVE[local]) { notes.add(`<${local}> is not supported by react-native-svg and was removed.`); return; }
      tag = NATIVE[local];
      if (tag !== 'Svg') used.add(tag);
    }
    const a = attrs(el, depth === 2);
    const open = `${pad}<${tag}${a.length ? ` ${a.join(' ')}` : ''}`;
    if (local === 'style' && !o.native) {
      const css = (el.textContent ?? '').trim().replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
      lines.push(`${open}>{\`${css}\`}</${tag}>`);
      return;
    }
    const kids = [...el.childNodes].filter(c => c.nodeType === 1 || (c.nodeType === 3 && c.textContent!.trim()) || c.nodeType === 4);
    if (!kids.length) { lines.push(`${open} />`); return; }
    const onlyText = kids.every(c => c.nodeType !== 1);
    if (onlyText) {
      const t = kids.map(c => c.textContent).join('').replace(/\s+/g, ' ').trim();
      lines.push(`${open}>${/[{}<>]/.test(t) ? `{${JSON.stringify(t)}}` : t}</${tag}>`);
      return;
    }
    lines.push(`${open}>`);
    for (const c of kids) {
      if (c.nodeType === 1) walk(c as Element, depth + 1);
      else { const t = c.textContent!.replace(/\s+/g, ' ').trim(); if (t) lines.push(`${pad}  ${/[{}<>]/.test(t) ? `{${JSON.stringify(t)}}` : t}`); }
    }
    lines.push(`${pad}</${tag}>`);
  };
  walk(root, 2);

  if (recoloured) notes.add(`${recoloured} fixed colour${recoloured === 1 ? ' was' : 's were'} changed to currentColor, so the icon takes the text colour.`);
  const name = o.name.trim().replace(/[^A-Za-z0-9_$]/g, '') || 'Icon';
  const safe = /^[A-Z]/.test(name) ? name : name[0].toUpperCase() + name.slice(1);
  const param = o.props ? (o.typescript ? `props: ${o.native ? 'SvgProps' : 'SVGProps<SVGSVGElement>'}` : 'props') : '';
  const head: string[] = [];
  if (o.native) {
    const list = [...used].sort();
    head.push(`import Svg${list.length ? `, { ${list.join(', ')} }` : ''} from 'react-native-svg';`);
    if (o.typescript && o.props) head.push(`import type { SvgProps } from 'react-native-svg';`);
  } else if (o.typescript && o.props) head.push(`import type { SVGProps } from 'react';`);
  const code = `${head.length ? `${head.join('\n')}\n\n` : ''}export default function ${safe}(${param}) {\n  return (\n${lines.join('\n')}\n  );\n}\n`;
  return { code, notes: [...notes], components: [...used] };
}
