import type { CSSProperties } from 'react';
import { resolveTheme } from '@/lib/themes';
import { Icon } from './Icons';

// Page ka accent rang aur peeche ka art. Header aur logo wahi rehte hain.
export function Themed({ section = 'tools', topic, group, slug }: { section?: string; topic?: string; group?: string; slug?: string }) {
  const th = resolveTheme(section, topic, group, slug);
  const soft = (c: string) => `color-mix(in srgb,${c} 13%,transparent)`;
  const css = `:root{--accent:${th.light};--accent-ink:#fff;--accent-soft:${soft(th.light)};--glow:${th.glow}}:root[data-theme=dark]{--accent:${th.dark};--accent-ink:#0a0f1c;--accent-soft:${soft(th.dark)}}`;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className={`backdrop ${th.pattern} ${th.anim}`} data-topic={topic ?? section} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} style={{ '--i': i, '--x': `${(i * 41 + 4) % 96}%`, '--y': `${(i * 29 + 12) % 88}%` } as CSSProperties}>
            <Icon name={th.motifs[i % th.motifs.length]} />
          </span>
        ))}
      </div>
    </>
  );
}
