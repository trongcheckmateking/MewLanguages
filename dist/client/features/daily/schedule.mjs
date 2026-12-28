// Dates are the learner's local calendar days. Arithmetic uses UTC solely
// to avoid adding/subtracting an hour at a daylight-saving boundary.
export const subjects = {
  toeic: 'TOEIC',
  aptis: 'Aptis Key',
  hsk: 'HSK',
  jlpt: 'JLPT',
  chess: 'Cờ vua',
};
export const intervals = [0, 1, 3, 7, 14, 30];
export const emptyRecap = () => ({ items: {}, runs: {}, notes: {}, marks: {}, japanese: {} });
export function plusDays(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const exact = (o, fields) =>
  !!o &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  Object.keys(o).length === fields.length &&
  fields.every((k) => Object.hasOwn(o, k));
const entries = (o, n, test) =>
  !!o &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  Object.keys(o).length <= n &&
  Object.entries(o).every(([k, v]) => test(k, v));
const date = (d) =>
  typeof d === 'string' &&
  /^20\d\d-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  plusDays(d, 0) === d;
const time = (n) => Number.isSafeInteger(n) && n > 0 && n < 9e12;
const pick = (v) => Number.isInteger(v) && v >= 0 && v < 10;
const key = (k) =>
  typeof k === 'string' && /^(?:toeic|aptis|hsk|jlpt|chess):[a-z][a-z0-9-]{0,32}:\d{1,3}$/.test(k);
const count = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e8;
export function validRecap(d) {
  return (
    exact(d, ['items', 'runs', 'notes', 'marks', 'japanese']) &&
    entries(
      d.japanese,
      225,
      (id, r) =>
        /^j[1-5][a-i]?-[0-4]$/.test(id) &&
        exact(r, ['at', 'on']) &&
        time(r.at) &&
        typeof r.on === 'boolean',
    ) &&
    entries(
      d.items,
      1700,
      (id, r) =>
        key(id) &&
        exact(r, ['at', 'day', 'due', 'stage', 'tries', 'hits', 'pick', 'miss']) &&
        time(r.at) &&
        date(r.day) &&
        date(r.due) &&
        Number.isInteger(r.stage) &&
        r.stage >= 0 &&
        r.stage < intervals.length &&
        r.due === plusDays(r.day, intervals[r.stage]) &&
        count(r.tries) &&
        r.tries > 0 &&
        count(r.hits) &&
        r.hits <= r.tries &&
        pick(r.pick) &&
        (r.miss === null || pick(r.miss)),
    ) &&
    entries(
      d.runs,
      5,
      (t, r) =>
        Object.hasOwn(subjects, t) &&
        exact(r, ['at', 'day', 'level', 'ids', 'picks', 'minutes', 'seed']) &&
        time(r.at) &&
        time(r.seed) &&
        date(r.day) &&
        typeof r.level === 'string' &&
        /^[a-z0-9-]{1,10}$/.test(r.level) &&
        [15, 30, 45].includes(r.minutes) &&
        Array.isArray(r.ids) &&
        r.ids.length >= 1 &&
        r.ids.length <= 15 &&
        new Set(r.ids).size === r.ids.length &&
        r.ids.every((id) => key(id) && id.startsWith(t + ':')) &&
        Array.isArray(r.picks) &&
        r.picks.length <= r.ids.length &&
        r.picks.every(pick) &&
        r.ids.slice(0, r.picks.length).every((id) => Object.hasOwn(d.items, id)),
    ) &&
    entries(
      d.notes,
      1700,
      (id, r) =>
        key(id) &&
        exact(r, ['at', 'text']) &&
        time(r.at) &&
        typeof r.text === 'string' &&
        r.text.length <= 240,
    ) &&
    entries(
      d.marks,
      1145,
      (id, r) =>
        /^(?:(?:short|pairs|speakers|long|gaps|order|people|headings)-\d{1,3}|[ws][1-4]-\d\d-[1-5])$/.test(
          id,
        ) &&
        exact(r, ['at', 'state']) &&
        time(r.at) &&
        [0, 1, 2].includes(r.state),
    )
  );
}
export function mergeRecap(a, b) {
  const out = emptyRecap();
  for (const name of Object.keys(out)) {
    out[name] = { ...a[name] };
    for (const [k, v] of Object.entries(b[name]))
      if (!out[name][k] || v.at > out[name][k].at) out[name][k] = v;
  }
  return out;
}
export function review(old, choice, right, day, at) {
  const correct = choice === right;
  // Rehearsing a card early never advances the scheduled date.
  const early = correct && old?.stage > 0 && old.due > day;
  const stage = !correct ? 0 : early ? old.stage : Math.min(5, (old?.stage || 0) + 1);
  const base = early ? old.day : day;
  return {
    at,
    day: base,
    due: plusDays(base, intervals[stage]),
    stage,
    tries: (old?.tries || 0) + 1,
    hits: (old?.hits || 0) + Number(correct),
    pick: choice,
    miss: correct ? (old?.miss ?? null) : choice,
  };
}
export function dueItems(doc, t, day) {
  return Object.entries(doc.items)
    .filter(([id, r]) => id.startsWith(t + ':') && r.due <= day)
    .sort(
      ([, a], [, b]) =>
        Number(a.stage !== 0) - Number(b.stage !== 0) || a.due.localeCompare(b.due) || a.at - b.at,
    )
    .map(([id]) => id);
}
export function currentRun(doc, t, day) {
  const r = doc.runs[t];
  return r?.day === day && r.picks.length < r.ids.length ? r : null;
}
export const slotLimit = (minutes) => ({ 15: 5, 30: 10, 45: 15 })[minutes] || 5;
export function beginRun(doc, bank, t, level, day, minutes, at, only = [], legacy = []) {
  const list = [...bank.values()].filter((c) => c.track === t && c.level === level);
  const size = slotLimit(minutes);
  const due = dueItems(doc, t, day);
  const rotate = Math.floor(Date.parse(day) / 86400000) % Math.max(1, list.length);
  const ordered = [...list.slice(rotate), ...list.slice(0, rotate)].map((c) => c.id);
  const fresh = ordered.filter((id) => !doc.items[id]);
  // Keep follow-up parts for later when a fresh Aptis set can span several passages.
  if (t === 'aptis') {
    const used = new Set();
    const samePassage = new Set();
    for (const id of fresh) {
      const passage = bank.get(id).link;
      if (used.has(passage)) samePassage.add(id);
      used.add(passage);
    }
    fresh.sort((a, b) => Number(samePassage.has(a)) - Number(samePassage.has(b)));
  }
  const extra = ordered
    .filter((id) => doc.items[id])
    .sort((x, y) => doc.items[x].due.localeCompare(doc.items[y].due));
  const pool = only.length
    ? only
    : [
        ...due,
        ...legacy.filter((id) => !doc.items[id] && bank.get(id)?.level === level),
        ...fresh,
        ...extra,
      ];
  const ids = [...new Set(pool)].filter((id) => bank.get(id)?.track === t).slice(0, size);
  if (!ids.length) return null;
  return { at, day, minutes, level, ids, picks: [], seed: at };
}
export function choiceOrder(card, seed) {
  let n = seed % 2147483647;
  for (const c of card.id) n = (n * 31 + c.charCodeAt(0)) % 2147483647;
  const order = card.choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    n = (n * 48271) % 2147483647;
    const j = n % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export function answer(doc, card, choice, day, at) {
  const t = card.track,
    run = doc.runs[t];
  if (
    !run ||
    run.ids[run.picks.length] !== card.id ||
    !pick(choice) ||
    choice >= card.choices.length
  )
    return doc;
  const row = review(doc.items[card.id], choice, card.right, day, at);
  return {
    ...doc,
    items: { ...doc.items, [card.id]: row },
    runs: { ...doc.runs, [t]: { ...run, at, picks: [...run.picks, choice] } },
  };
}
export function summary(doc, t) {
  const rows = Object.entries(doc.items)
    .filter(([id]) => id.startsWith(t + ':'))
    .map(([, r]) => r);
  return {
    total: rows.length,
    errors: rows.filter((r) => !r.stage).length,
    fixed: rows.filter((r) => r.stage > 0 && r.miss !== null).length,
    tries: rows.reduce((n, r) => n + r.tries, 0),
    hits: rows.reduce((n, r) => n + r.hits, 0),
  };
}
