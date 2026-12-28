import { readDoc, saveDoc } from '../account/account.js';
import { dayKey } from '../../ui.js';
import { emptyRecap, review, validRecap } from './schedule.mjs';
const checked = new WeakSet();
export function recap() {
  const d = readDoc('recap');
  if (!d || typeof d !== 'object') return emptyRecap();
  if (!checked.has(d)) {
    if (!validRecap(d)) return emptyRecap();
    checked.add(d);
  }
  return d;
}
export const persist = (d) => saveDoc('recap', d);
export function saveNote(id, text) {
  const d = recap();
  if (!Object.hasOwn(d.items, id)) return false;
  const updated = {
    ...d,
    notes: { ...d.notes, [id]: { text: text.slice(0, 240), at: Date.now() } },
  };
  // Only a bounded note on a validated card changed. Skip a full scan on each keystroke.
  if (Object.hasOwn(d.notes, id) || Object.keys(d.notes).length < 1700) checked.add(updated);
  return persist(updated);
}
export function captureQuick(track, key, index, q, vote) {
  if (track === 'aptis') return;
  const d = recap(),
    id = track + ':q-' + key + ':' + index;
  const choice = q.piece ? q.targets.indexOf(vote) : vote;
  const right = q.piece ? q.targets.indexOf(q.right) : q.right;
  const row = review(d.items[id], choice, right, dayKey(), Date.now());
  persist({ ...d, items: { ...d.items, [id]: row } });
}
export function updateMark(id, state) {
  const d = recap();
  return persist({ ...d, marks: { ...d.marks, [id]: { state, at: Date.now() } } });
}
