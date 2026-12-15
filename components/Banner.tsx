import type { CSSProperties, ReactNode } from 'react';
import { resolveTheme } from '@/lib/themes';
import { bannerArt } from '@/lib/art';

// Har section/topic/group/tool ki apni rangeen patti, apne akshar aur scene ke saath.
export function Banner({ section = 'tools', topic, group, slug, scene3d, children }: { section?: string; topic?: string; group?: string; slug?: string; scene3d?: boolean; children: ReactNode }) {
  const th = resolveTheme(section, topic, group, slug);
  return (
    <div className={`banner scene-${th.scene}`} style={{ '--from': th.from, '--to': th.to } as CSSProperties}>
      <span className="art-wrap" dangerouslySetInnerHTML={{ __html: bannerArt(th, slug) }} />
      {scene3d && <span className="scene3d" data-scene="#ffffff,#fde68a" aria-hidden="true" />}
      <div className="banner-text">{children}</div>
    </div>
  );
}
