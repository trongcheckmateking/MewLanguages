import { curricula } from './curriculum-model.mjs';
const uuid = (id) =>
  typeof id === 'string' &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
const localIds = new Set(
  Object.values(curricula)
    .flat()
    .flatMap((level) => [1, 2].map((n) => 'mew-' + level + '-' + n)),
);
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const limit = 1000;
export function validWorkshop(data) {
  return (
    object(data) &&
    Object.keys(data).length <= limit &&
    Object.entries(data).every(
      ([id, r]) =>
        object(r) &&
        Object.keys(r).length === 3 &&
        ['at', 'v', 'ok'].every((k) => Object.hasOwn(r, k)) &&
        Number.isSafeInteger(r.at) &&
        r.at >= 0 &&
        r.at <= 8640000000000000 &&
        typeof r.ok === 'boolean' &&
        (localIds.has(id) ? r.v === 1 : uuid(id) && Number.isSafeInteger(r.v) && r.v >= 3),
    )
  );
}
// A late upload of an answer to a retired edition must not overwrite the new result.
export function mergeWorkshop(a = {}, b = {}) {
  const out = { ...a };
  for (const [id, r] of Object.entries(b)) {
    const x = a[id];
    if (!x || r.v > x.v || (r.v === x.v && r.at > x.at)) out[id] = r;
  }
  const entries = Object.entries(out);
  return entries.length <= limit
    ? out
    : Object.fromEntries(
        entries.sort(([i, x], [j, y]) => y.at - x.at || (i < j ? -1 : 1)).slice(0, limit),
      );
}
export function saveResponse(rows, { id, version, answer }, choice, at = Date.now()) {
  const update = { [id]: { at, v: version, ok: choice === answer } };
  if (!validWorkshop(update)) throw new RangeError('Invalid workshop ID or version');
  return mergeWorkshop(update, rows);
}
export function workQueue(items, rows = {}) {
  const fresh = [],
    mistakes = [],
    done = [];
  for (const q of items) {
    const row = rows[q.id];
    if (row?.v !== q.version) fresh.push(q);
    else (row.ok ? done : mistakes).push(q);
  }
  return { fresh, mistakes, done };
}
export function validPage(data, track, level, offset, checkEditorial) {
  if (
    !Array.isArray(data?.items) ||
    data.items.length > 20 ||
    new Set(data.items.map((x) => x?.id)).size !== data.items.length
  )
    return false;
  if (data.nextOffset !== null && (data.items.length !== 20 || data.nextOffset !== offset + 20))
    return false;
  return data.items.every((q) => {
    if (
      !q ||
      q.track !== track ||
      q.level !== level ||
      !uuid(q.id) ||
      !Number.isSafeInteger(q.version) ||
      q.version < 3
    )
      return false;
    const { id, version, ...item } = q;
    return !!checkEditorial({ ...item, source: 'Biên soạn' }).value;
  });
}
