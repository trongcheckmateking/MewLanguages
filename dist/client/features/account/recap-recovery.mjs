import { emptyRecap, validRecap } from '../daily/schedule.mjs';

// Keep only changed records, scoped to the signed-in learner and the current tab.
const fields = Object.keys(emptyRecap());
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const value = (doc, field, id) => (Object.hasOwn(doc[field], id) ? doc[field][id] : null);
export function changesSince(base, local) {
  const rows = [];
  for (const field of fields) {
    if (base[field] === local[field]) continue;
    const ids = new Set([...Object.keys(base[field]), ...Object.keys(local[field])]);
    for (const id of ids) {
      const before = value(base, field, id),
        after = value(local, field, id);
      if (!same(before, after)) rows.push([field, id, before, after]);
    }
  }
  return rows;
}
function copy(doc) {
  return Object.fromEntries(fields.map((field) => [field, { ...doc[field] }]));
}
function set(doc, field, id, row) {
  if (row === null) delete doc[field][id];
  else doc[field][id] = row;
}
// Compare both versions with their common base before choosing what to keep.
export function reconcile(rows, remote) {
  const proposed = copy(remote),
    original = copy(remote);
  const conflicts = [],
    seen = new Set();
  if (!Array.isArray(rows) || rows.length > 6000) throw Error('pending');
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 4) throw Error('row');
    const [field, id, before, after] = row;
    if (
      !fields.includes(field) ||
      typeof id !== 'string' ||
      !/^[a-z0-9:-]{1,60}$/.test(id) ||
      Object.hasOwn(Object.prototype, id) ||
      seen.has(field + '/' + id)
    )
      throw Error('key');
    seen.add(field + '/' + id);
    const saved = value(remote, field, id);
    if (same(after, saved)) continue;
    set(original, field, id, before);
    set(proposed, field, id, after);
    if (!same(before, saved)) conflicts.push({ field, id, local: after, remote: saved });
  }
  if (!validRecap(proposed)) throw Error('draft');
  return { proposed, original, conflicts };
}
export function combinedNote({ field, local, remote }) {
  if (
    field !== 'notes' ||
    !local?.text?.trim() ||
    !remote?.text?.trim() ||
    local.text === remote.text
  )
    return null;
  const text = local.text + '\n' + remote.text;
  return text.length <= 240 ? text : null;
}
export function resolveRecap(plan, choices) {
  const result = copy(plan.proposed);
  for (const [i, row] of plan.conflicts.entries()) {
    const use = choices[i];
    if (use === 'both') {
      const text = combinedNote(row);
      if (!text) throw Error('choice');
      set(result, row.field, row.id, { text, at: Date.now() });
      continue;
    }
    if (use !== 'local' && use !== 'remote') throw Error('choice');
    set(result, row.field, row.id, row[use]);
  }
  if (!validRecap(result)) throw Error('incompatible');
  return result;
}
export function recapJournal(storage, scope) {
  if (!scope) throw Error('scope');
  const key = 'mew-recap-pending-v1:' + scope;
  return {
    keep(base, local) {
      try {
        const rows = changesSince(base, local);
        if (!rows.length) storage.removeItem(key);
        else storage.setItem(key, JSON.stringify(rows));
        return true;
      } catch {
        // setItem is atomic. Leave the last recoverable snapshot intact on quota errors.
        return false;
      }
    },
    recover(remote) {
      if (!storage) return null;
      const text = storage.getItem(key);
      if (!text) return null;
      const result = reconcile(JSON.parse(text), remote);
      // An interrupted response does not imply that the server failed to commit.
      if (!changesSince(remote, result.proposed).length) {
        storage.removeItem(key);
        return null;
      }
      return result;
    },
  };
}
