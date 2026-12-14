'use client';
import { useState } from 'react';
import { ITEMS, TOPICS, type Topic } from '@/lib/site';
import { ToolCard } from './ToolCard';

// /tools: pehli line topic, topic chunne par hi uske group. List: topic -> group -> cards.
export function Directory() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<Topic | ''>('');
  const [group, setGroup] = useState('');
  const topics = Object.keys(TOPICS) as Topic[];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = ITEMS.filter(i => {
    const text = `${i.name} ${i.description} ${i.group} ${TOPICS[i.topic].name} ${i.words ?? ''}`.toLowerCase();
    return words.every(w => text.includes(w)) && (!topic || i.topic === topic) && (!group || i.group === group);
  });
  const chip = (label: string, on: boolean, pick: () => void) => (
    <button key={label} type="button" className="chip" aria-pressed={on} onClick={pick}>{label}</button>
  );
  return (
    <div className="container directory">
      <label className="search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools, e.g. concrete or JSON" aria-label="Filter tools" />
      </label>
      <div className="chips topic-chips" role="group" aria-label="Topic">
        {chip('All', !topic, () => { setTopic(''); setGroup(''); })}
        {topics.map(t => chip(TOPICS[t].name, topic === t, () => { setTopic(t); setGroup(''); }))}
      </div>
      {topic && TOPICS[topic].groups.length > 0 && (
        <div className="chips group-chips" role="group" aria-label={`${TOPICS[topic].name} groups`}>
          {chip(`All ${TOPICS[topic].name.toLowerCase()}`, !group, () => setGroup(''))}
          {TOPICS[topic].groups.map(g => chip(g, group === g, () => setGroup(g)))}
        </div>
      )}
      {topics.map(t => {
        const items = shown.filter(i => i.topic === t);
        if (!items.length) return null;
        const groups = TOPICS[t].groups.length ? TOPICS[t].groups : [''];
        return (
          <section key={t} className="group">
            <div className="group-head"><h2>{TOPICS[t].name}</h2><a href={TOPICS[t].href}>See all →</a></div>
            {groups.map(g => {
              const list = items.filter(i => i.group === g);
              if (!list.length) return null;
              return (
                <div key={g}>
                  {g && <h3 className="group-label">{g}</h3>}
                  <div className="grid">{list.map(i => <ToolCard key={i.slug} item={i} />)}</div>
                </div>
              );
            })}
          </section>
        );
      })}
      {!shown.length && <p className="empty">No tool matches “{query}”. Try another word.</p>}
    </div>
  );
}
