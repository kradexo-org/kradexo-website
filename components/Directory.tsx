'use client';
import { useState } from 'react';
import { ITEMS, LIVE_TOPICS, TOPICS, groupsOf, type Topic } from '@/lib/site';
import { ToolCard } from './ToolCard';

// /tools: pehli line topic, topic chunne par hi uske group. List: topic -> group -> cards.
export function Directory({ head }: { head: React.ReactNode }) {
  const [topic, setTopic] = useState<Topic | ''>('');
  const [group, setGroup] = useState('');
  const topics = LIVE_TOPICS;
  const shown = ITEMS.filter(i => {
    return (!topic || i.topic === topic) && (!group || i.group === group);
  });
  return (
    <>
    <section className="top directory-top"><div className="container">
      {head}
      <label className="pick"><span className="vh">Topic</span>
        <select value={topic} onChange={e => { setTopic(e.target.value as Topic | ''); setGroup(''); }}>
          <option value="">All topics</option>
          {topics.map(t => <option key={t} value={t}>{TOPICS[t].name}</option>)}
        </select>
      </label>
      {topic && groupsOf(topic).length > 1 && (
        <label className="pick"><span className="vh">Group</span>
          <select value={group} onChange={e => setGroup(e.target.value)}>
            <option value="">{`All ${TOPICS[topic].name.toLowerCase()}`}</option>
            {groupsOf(topic).map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
      )}
    </div></section>
    <div className="container directory">
      {topics.map(t => {
        const items = shown.filter(i => i.topic === t);
        if (!items.length) return null;
        const groups = groupsOf(t);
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
    </div>
    </>
  );
}
