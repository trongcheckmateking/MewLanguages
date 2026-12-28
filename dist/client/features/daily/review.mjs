import { fold } from '../../ui.js';
import { plusDays } from './schedule.mjs';
import { activityTrack } from '../study-progress/calendar.mjs';

export function activityWeek(track, days, last) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = plusDays(last, i - 6);
    const n = Object.entries(days?.[date] || {}).filter(
      ([k, v]) => v === true && activityTrack(k) === track,
    ).length;
    return { date, n };
  });
}
export function compareWeeks(track, days, last) {
  const period = (end) =>
    activityWeek(track, days, end).reduce(
      (a, row) => ({ active: a.active + Number(row.n > 0), total: a.total + row.n }),
      { active: 0, total: 0 },
    );
  return { now: period(last), previous: period(plusDays(last, -7)) };
}
export function topicStats(bank, doc) {
  const topics = new Map();
  for (const [id, row] of Object.entries(doc.items)) {
    const card = bank.get(id);
    if (!card) continue;
    const tag = card.tag;
    if (!topics.has(tag)) topics.set(tag, { tag, total: 0, wrong: 0, hits: 0, tries: 0 });
    const topic = topics.get(tag);
    topic.total++;
    if (row.stage === 0) topic.wrong++;
    topic.hits += row.hits;
    topic.tries += row.tries;
  }
  return [...topics.values()].sort(
    (a, b) => b.wrong - a.wrong || b.total - a.total || a.tag.localeCompare(b.tag, 'vi'),
  );
}
export function matchBook(rows, bank, doc, day, filter, topic, query) {
  const text = fold(query.trim());
  return rows.filter(([id, r]) => {
    const c = bank.get(id);
    if (!c || (topic && c.tag !== topic)) return false;
    const note = doc.notes[id]?.text || '';
    const hit =
      filter === 'all' ||
      (filter === 'wrong' && !r.stage) ||
      (filter === 'fixed' && r.stage && r.miss !== null) ||
      (filter === 'due' && r.due <= day) ||
      (filter === 'notes' && note);
    return (
      hit &&
      (!text ||
        fold([c.body, c.ask, c.sound, c.from, c.tag, c.why, ...c.choices, note].join(' ')).includes(
          text,
        ))
    );
  });
}
