import { chapters } from './phrases.mjs';

export const isLevel = (l) => typeof l === 'string' && Object.hasOwn(chapters, l);
const obj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const exact = (x, names) =>
  obj(x) && Object.keys(x).length === names.length && names.every((n) => Object.hasOwn(x, n));
const stamp = (x) => Number.isSafeInteger(x) && x >= 0 && x < 8640000000000000;
const calendarDay = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const order = (v, n) =>
  Array.isArray(v) &&
  v.length === n &&
  new Set(v).size === n &&
  v.every((k) => Number.isInteger(k) && k >= 0 && k < n);
export const correct = (v) => v.every((n, i) => n === i);
export const firstDiff = (v) => v.findIndex((n, i) => n !== i);
export function shuffle(n, random = Math.random) {
  const ids = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[j], ids[i]] = [ids[i], ids[j]];
  }
  if (correct(ids)) ids.push(ids.shift());
  return ids;
}
export const freshSet = () => ({ cards: {}, exam: null });
export function validSentences(d) {
  return (
    obj(d) &&
    Object.entries(d).every(([key, g]) => {
      if (!isLevel(key) || !exact(g, ['cards', 'exam']) || !obj(g.cards)) return false;
      const { items } = chapters[key],
        ex = g.exam;
      if (
        ex !== null &&
        (!exact(ex, ['orders', 'at']) ||
          !stamp(ex.at) ||
          !Array.isArray(ex.orders) ||
          ex.orders.length > items.length ||
          !ex.orders.every((v, i) => order(v, items[i].parts.length)))
      )
        return false;
      return Object.entries(g.cards).every(
        ([k, c]) =>
          /^[0-9]$/.test(k) &&
          items[k] &&
          exact(c, ['at', 'stage', 'due', 'choice', 'help']) &&
          stamp(c.at) &&
          Number.isInteger(c.stage) &&
          c.stage >= 0 &&
          c.stage <= 4 &&
          typeof c.help === 'boolean' &&
          calendarDay(c.due) &&
          order(c.choice, items[k].parts.length) &&
          (c.stage === 0 ? c.help || !correct(c.choice) : !c.help && correct(c.choice)),
      );
    })
  );
}
export function reviewCard(old, choice, help, day, at = Date.now()) {
  const win = !help && correct(choice);
  const stage = win ? Math.min(4, (old?.stage || 0) + (old?.due > day && old.stage ? 0 : 1)) : 0;
  const date = new Date(day + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + [0, 1, 3, 7, 14][stage]);
  return { choice: [...choice], help, stage, at, due: date.toISOString().slice(0, 10) };
}
export function sessionInfo(level, group, day) {
  const g = group || freshSet(),
    ids = chapters[level].items.map((_, i) => i);
  const due = ids.filter((i) => g.cards[i]?.due <= day),
    todo = ids.filter((i) => !g.cards[i]);
  const pending = g.exam?.orders.length || 0;
  return {
    due,
    todo,
    count: ids.length - todo.length,
    independent: ids.filter((i) => g.cards[i]?.stage > 0).length,
    next: due[0] ?? todo[0] ?? 0,
    exam: pending === ids.length ? 'result' : pending ? 'resume' : 'start',
    pending,
    score: g.exam?.orders.filter(correct).length || 0,
  };
}
export function submitOrder(group, level, index, choice, help, test, day, at = Date.now()) {
  const g = group || freshSet(),
    row = chapters[level]?.items[index];
  if (
    !row ||
    !order(choice, row.parts.length) ||
    (test && (index !== (g.exam?.orders.length || 0) || help))
  )
    return g;
  const card = reviewCard(g.cards[index], choice, help, day, at);
  return {
    cards: { ...g.cards, [index]: card },
    exam: test ? { orders: [...(g.exam?.orders || []), choice], at } : g.exam,
  };
}
export function mergeSentences(a, b) {
  const out = { ...a };
  for (const [k, g] of Object.entries(b)) {
    const current = out[k] || freshSet(),
      cards = { ...current.cards };
    for (const [i, c] of Object.entries(g.cards)) if (!cards[i] || cards[i].at < c.at) cards[i] = c;
    out[k] = { cards, exam: !current.exam || g.exam?.at > current.exam.at ? g.exam : current.exam };
  }
  return out;
}
