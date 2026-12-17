import { courses } from '../../course.mjs';

const levels = new Set(Object.values(courses).flatMap((c) => c.levels.map((l) => l.id)));
const day = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);
const gaps = [1, 3, 7, 14, 30];
const count = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
export const startStory = () => ({ step: 0, miss: 0, gap: 0, last: '', at: 0 });
export function validStories(entries) {
  return (
    !!entries &&
    typeof entries === 'object' &&
    !Array.isArray(entries) &&
    Object.entries(entries).every(
      ([id, r]) =>
        levels.has(id) &&
        r &&
        typeof r === 'object' &&
        !Array.isArray(r) &&
        Object.keys(r).length === 5 &&
        count(r.at, 8640000000000000) &&
        count(r.step, 3) &&
        count(r.miss, 7) &&
        count(r.gap, 4) &&
        (day(r.last) || (r.last === '' && r.step < 3 && r.gap === 0)),
    )
  );
}
export function reviewDay(row) {
  if (!row?.last) return '';
  return new Date(Date.parse(row.last) + gaps[row.gap] * 86400000).toISOString().slice(0, 10);
}
export const dueStory = (row, today) => !!row?.last && reviewDay(row) <= today;
export function storyMove(row, action, dayKey, at = Date.now()) {
  if (!day(dayKey)) return row;
  if (action === 'replay') return row.step === 3 ? { ...row, step: 0, miss: 0, at } : row;
  if (row.step === 3) return row;
  if (action === 'retry') return { ...row, miss: row.miss | (1 << row.step), at };
  if (action !== 'pass') return row;
  const next = { ...row, step: row.step + 1, at };
  if (next.step !== 3) return next;
  if (!row.last || dueStory(row, dayKey)) {
    next.last = dayKey;
    next.gap = row.last && !row.miss ? Math.min(row.gap + 1, gaps.length - 1) : 0;
  } else if (row.miss) {
    next.last = dayKey;
    next.gap = 0;
  }
  return next;
}
export function shuffledIndices(length, rng = Math.random) {
  const out = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function chunks(words, rng = Math.random) {
  const order = shuffledIndices(words.length, rng);
  if (order.every((x, i) => i === x)) order.push(order.shift());
  return order;
}
export function storyResult(lesson, step, answer) {
  if (step === 1)
    return (
      Array.isArray(answer) &&
      answer.length === lesson.words.length &&
      answer.every((v, i) => v === i)
    );
  return (step === 0 || step === 2) && answer === 0;
}
