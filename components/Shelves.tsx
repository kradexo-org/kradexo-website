import type { CSSProperties } from 'react';
import { groupColours } from '@/lib/themes';
import { topicOf, type Entry } from '@/lib/entries';
import { GAME_SHELVES } from '@/lib/site';
import { EntryCard } from './EntryCard';
import { GroupTitle } from './GroupTitle';

export const slugId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Ek list ko uske group ke shelves mein dikhata hai; khaali group nahi dikhta.
export function Shelves({ section = 'tools', topic, entries, prefix = '' }: { section?: string; topic?: string; entries: Entry[]; prefix?: string }) {
  const order: string[] = topic ? topicOf(topic).groups : section === 'games' ? GAME_SHELVES : [];
  const groups = [...new Set([...order, ...entries.map(e => e.group)])].filter(g => entries.some(e => e.group === g));
  return (
    <>
      {groups.map(g => (
        <section key={g} id={prefix + slugId(g)} className="group" style={groupColours(section, topic, g) as CSSProperties}>
          <GroupTitle section={section} topic={topic} group={g} />
          <div className="grid">{entries.filter(e => e.group === g).map(e => <EntryCard key={e.href} entry={e} />)}</div>
        </section>
      ))}
    </>
  );
}
