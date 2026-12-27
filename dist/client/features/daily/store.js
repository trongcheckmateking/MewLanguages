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
