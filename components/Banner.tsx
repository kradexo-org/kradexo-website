import type { CSSProperties, ReactNode } from 'react';
import { resolveTheme } from '@/lib/themes';
import { bannerArt } from '@/lib/art';

// Har section/topic/group/tool ki apni rangeen patti, apne akshar aur scene ke saath.
export function Banner({ section = 'tools', topic, group, slug, children }: { section?: string; topic?: string; group?: string; slug?: string; children: ReactNode }) {
  const th = resolveTheme(section, topic, group, slug);
  return (
    <div className={`banner scene-${th.scene}`} style={{ '--from': th.from, '--to': th.to } as CSSProperties}>
      <span className="art-wrap" dangerouslySetInnerHTML={{ __html: bannerArt(th, slug) }} />
      <div className="banner-text">{children}</div>
    </div>
  );
}
