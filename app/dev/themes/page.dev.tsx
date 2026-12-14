import type { CSSProperties } from 'react';
import { TOPICS, type Topic } from '@/lib/site';
import { TOPIC_THEMES, resolveTheme } from '@/lib/themes';
import { Banner } from '@/components/Banner';
import { Icon } from '@/components/Icons';

export const metadata = { title: 'Theme review (local only)', robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className="container">
      <h1>Saare topic themes (sirf local review)</h1>
      {(Object.keys(TOPIC_THEMES) as Topic[]).map(t => {
        const th = resolveTheme('tools', t);
        const side = (dark: boolean) => {
          const accent = dark ? th.dark : th.light;
          const vars = {
            background: dark ? `color-mix(in srgb,${th.from} 34%,#080b14)` : `color-mix(in srgb,${th.to} 10%,#fbfbfe)`,
            '--card': dark ? `color-mix(in srgb,${th.from} 28%,#121829)` : '#ffffff',
            '--ink': dark ? '#eef2ff' : '#0f172a', '--muted': dark ? '#a5b0cc' : '#475569',
            '--accent': accent, '--from': th.from, '--to': th.to, color: 'var(--ink)', padding: 12, borderRadius: 16,
          } as CSSProperties;
          return (
            <div style={vars}>
              <Banner topic={t}><h2>{TOPICS[t].name}</h2></Banner>
              <span className="card tool-card"><span className="icon tinted"><Icon name={TOPICS[t].icon} /></span><span><h3>{dark ? 'Dark' : 'Light'} card</h3><p>Sample text in this theme.</p></span></span>
              <button type="button" style={{ marginTop: 10, font: 'inherit', fontWeight: 700, padding: '8px 18px', borderRadius: 10, border: 0, background: accent, color: dark ? '#0a0f1c' : '#fff' }}>Button</button>
            </div>
          );
        };
        return <section key={t} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(340px,100%),1fr))', gap: 12, marginTop: 18 }}>{side(false)}{side(true)}</section>;
      })}
    </div>
  );
}
