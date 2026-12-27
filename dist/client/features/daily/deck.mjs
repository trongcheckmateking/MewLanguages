import { packs } from '../../packs.mjs';
import { modules } from '../../modules.mjs';
import { partFive } from './part-five.mjs';
import { courses, levelOf } from '../../course.mjs';
import { subjects } from './schedule.mjs';

export function band(t, p) {
  if (t === 'aptis') return 'keys';
  if (t === 'chess') return 'basic';
  return levelOf(p, t);
}
export function heading(t, level) {
  const name = courses[t]?.levels.find((l) => l.id === level)?.name;
  return (t === 'hsk' && name) || subjects[t] + (name ? ' · ' + name : '');
}
export const quickId = (t, key, i) => t + ':q-' + key + ':' + i;
function packCards(t) {
  return Object.entries(packs)
    .filter(([, pack]) => pack.track === t)
    .flatMap(([id, p]) =>
      p.questions.map((q, i) => ({
        id: quickId(t, id, i),
        track: t,
        level: p.level,
        from: p.title,
        tag: q.piece ? 'Bắt quân' : p.title,
        body: q.piece ? '' : q.text,
        reading: q.reading,
        ask: q.piece ? `${q.text} trắng tại ${q.from} bắt được tốt đen ở ô nào?` : q.ask,
        diagram: q.piece ? q : null,
        choices: q.piece ? q.targets : q.answers,
        right: q.piece ? q.targets.indexOf(q.right) : q.right,
        why: q.why,
        link: 'sprint/' + id,
      })),
    );
}
function unitCards(t) {
  return modules
    .filter((u) => u.track === t)
    .flatMap((u) =>
      u.questions.map((q, i) => ({
        id: t + ':u-' + u.id + ':' + i,
        track: t,
        level: u.level,
        tag: i < 5 ? 'Từ vựng' : i === 5 ? 'Đọc hiểu' : 'Mẫu câu',
        from: u.title,
        sound: q.sound,
        voice: u.locale,
        body: i === 5 ? u.source : '',
        reading: i === 5 ? u.reading : '',
        ask: q.label,
        choices: q.choices,
        right: q.answer,
        why: q.why,
        link: 'unit/' + u.id,
      })),
    );
}
export async function deck(t) {
  const cards =
    t === 'aptis'
      ? (await import('./key-deck.mjs')).keyCards()
      : [...(t === 'toeic' ? partFive : unitCards(t)), ...packCards(t)];
  return new Map(cards.map((c) => [c.id, c]));
}
// Use the last recorded choices to seed the first session, without modifying any source attempt.
export function earlierErrors(bank, doc, journey, units, aptis, level) {
  const errors = [];
  for (const [id, run] of Object.entries(journey?.runs || {})) {
    const p = Object.hasOwn(packs, id) && packs[id];
    if (!p || !Array.isArray(run.votes) || !Array.isArray(run.order)) continue;
    run.votes.forEach((choice, i) => {
      const index = run.order[i],
        q = p.questions[index];
      if (q && choice !== q.right) errors.push(quickId(p.track, id, index));
    });
  }
  for (const u of modules) {
    const votes = units?.[u.id]?.last;
    if (Array.isArray(votes))
      votes.forEach((v, i) => {
        if (u.questions[i] && u.questions[i].answer !== v)
          errors.push(u.track + ':u-' + u.id + ':' + i);
      });
  }
  for (const [k, v] of Object.entries(aptis || {}))
    if (k.startsWith('result-') && v === false) errors.push('aptis:a-' + k.slice(7) + ':0');
  return errors.filter(
    (id) => bank.has(id) && !doc.items[id] && (!level || bank.get(id).level === level),
  );
}
export function ready(run, bank) {
  return (
    !!run &&
    run.ids.every(
      (id, i) =>
        bank.has(id) && (i >= run.picks.length || run.picks[i] < bank.get(id).choices.length),
    )
  );
}
export function insight(doc, bank, t) {
  const tags = new Map();
  for (const [id, r] of Object.entries(doc.items)) {
    const c = bank.get(id);
    if (!c || c.track !== t || r.stage !== 0) continue;
    if (!tags.has(c.tag)) tags.set(c.tag, []);
    tags.get(c.tag).push(c);
  }
  const top = [...tags].sort((a, b) => b[1].length - a[1].length)[0];
  if (!top) return null;
  const [name, errors] = top;
  const newExample = [...bank.values()].find(
    (c) => c.tag === name && !doc.items[c.id] && c.level === errors[0].level,
  );
  return { name, ids: errors.map((c) => c.id), next: newExample?.id };
}
