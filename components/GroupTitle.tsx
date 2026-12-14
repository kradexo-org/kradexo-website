import type { CSSProperties } from 'react';
import { groupColours, resolveTheme } from '@/lib/themes';
import { Icon } from './Icons';

// Group/subgroup ka apna rang aur icon.
export function GroupTitle({ section = 'tools', topic, group }: { section?: string; topic?: string; group: string }) {
  return (
    <h2 className="group-title" style={groupColours(section, topic, group) as CSSProperties}>
      <span className="group-icon" aria-hidden="true"><Icon name={resolveTheme(section, topic, group).motifs[0]} /></span>
      {group}
    </h2>
  );
}
