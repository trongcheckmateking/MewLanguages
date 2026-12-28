import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import {
  recapJournal,
  changesSince,
  reconcile,
  resolveRecap,
} from '../dist/client/features/account/recap-recovery.mjs';
import { conflictOptions } from '../dist/client/features/account/recap-dialog.js';
import {
  emptyRecap,
  beginRun,
  answer,
  plusDays,
  slotLimit,
  review,
  validRecap,
} from '../dist/client/features/daily/schedule.mjs';
import { compareWeeks, matchBook, topicStats } from '../dist/client/features/daily/review.mjs';
import { deck } from '../dist/client/features/daily/deck.mjs';
import { pocketItems } from '../dist/client/room-nav.js';
import { analytics, question } from '../dist/client/features/daily/views.js';

const day = '2026-12-28',
  bank = await deck('toeic');
const [first, second] = [...bank.values()];
const note = (d, text, at = 5, card = first) => ({
  ...d,
  notes: { ...d.notes, [card.id]: { at, text } },
});
function memory() {
  const data = new Map();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
function answered() {
  const d = emptyRecap();
  d.runs.toeic = beginRun(d, bank, 'toeic', 't0', day, 15, 1, [first.id, second.id]);
  return answer(d, first, first.right, day, 2);
}
test('tab draft keeps only changed rows and belongs to its learner', () => {
  const storage = memory(),
    a = recapJournal(storage, 'A'),
    b = recapJournal(storage, 'B');
  const base = answered(),
    draft = note(base, 'Tôi nhớ rồi.');
  assert.ok(a.keep(base, draft));
  assert.equal(JSON.parse([...storage.data.values()][0]).length, 1);
  assert.equal(b.recover(base), null);
  assert.deepEqual(a.recover(base).proposed, draft);
  assert.equal(a.recover(draft), null);
  assert.equal(storage.data.size, 0);
  a.keep(emptyRecap(), draft);
  assert.deepEqual(a.recover(emptyRecap()).proposed, draft);
});
test('separate edits merge and concurrent notes require a real choice, including explicit clears', () => {
  const base = note(answered(), 'Gốc'),
    local = note(base, 'Máy A', 7),
    remote = note(base, 'Máy B', 10, second);
  const safe = reconcile(changesSince(base, local), remote);
  assert.equal(safe.conflicts.length, 0);
  assert.equal(safe.proposed.notes[first.id].text, 'Máy A');
  assert.equal(safe.proposed.notes[second.id].text, 'Máy B');
  const newer = note(remote, '', 12),
    plan = reconcile(changesSince(base, local), newer);
  assert.equal(plan.conflicts.length, 1);
  assert.throws(() => resolveRecap(plan, []));
  assert.deepEqual(resolveRecap(plan, ['remote']), newer);
  assert.deepEqual(resolveRecap(plan, ['local']), safe.proposed);
  const dangerous = note(base, '<img src=x onerror=alert(1)>', 14);
  assert.doesNotMatch(
    conflictOptions(reconcile(changesSince(base, dangerous), newer).conflicts[0], 0),
    /<img/,
  );
});
test('merge keeps another class, Japanese bookmarks and independent Aptis marks', () => {
  const base = answered(),
    phone = structuredClone(base),
    tablet = structuredClone(base);
  phone.japanese['j5-0'] = { on: true, at: 8 };
  phone.marks['w3-40-3'] = { state: 1, at: 11 };
  tablet.marks['w3-40-3'] = { state: 2, at: 12 };
  tablet.runs.hsk = { ...phone.runs.toeic, picks: [], ids: ['hsk:q-cafe:1'], level: '1' };
  const plan = reconcile(changesSince(base, phone), tablet);
  assert.equal(plan.conflicts.length, 1);
  const result = resolveRecap(plan, ['remote']);
  assert.ok(result.japanese['j5-0'].on);
  assert.equal(result.marks['w3-40-3'].state, 2);
  assert.deepEqual(result.runs.hsk, tablet.runs.hsk);
  assert.ok(validRecap(result));
});
test('malformed or missing tab data never becomes an accepted review', () => {
  const d = emptyRecap();
  assert.equal(recapJournal(null, 'x').keep(d, answered()), false);
  assert.throws(() => reconcile([['items', '__proto__', null, {}]], d));
  assert.throws(() => reconcile([['notes', first.id, null, { text: 'j'.repeat(241), at: 9 }]], d));
  assert.throws(() => reconcile([['runs', 'toeic', null, answered().runs.toeic]], d));
  assert.deepEqual(d, emptyRecap());
});
test('compare consecutive 7-day windows across a year boundary', () => {
  const now = '2027-01-02',
    days = {
      [now]: { ['daily:' + first.id]: true, 'daily:jlpt:q-tokyo:2': true },
      [plusDays(now, -6)]: { ['daily:' + second.id]: true, ['daily:' + first.id]: false },
      [plusDays(now, -7)]: { ['daily:' + first.id]: true },
      [plusDays(now, -14)]: { ['daily:' + first.id]: true },
    };
  assert.deepEqual(compareWeeks('toeic', days, now), {
    now: { active: 2, total: 2 },
    previous: { active: 1, total: 1 },
  });
  assert.equal(compareWeeks('chess', days, now).now.total, 0);
});
test('topic selection, search and incorrect-only practice all use the same cards', () => {
  const d = note(answered(), 'Ngày tháng');
  d.items[second.id] = review(null, 1, 0, day, 9);
  const rows = Object.entries(d.items);
  assert.equal(topicStats(bank, d)[0].tag, second.tag);
  const filter = (f, tag = '', q = '') =>
    matchBook(rows, bank, d, day, f, tag, q).map(([id]) => id);
  assert.deepEqual(filter('notes', first.tag, 'ngay thang'), [first.id]);
  assert.deepEqual(filter('wrong', first.tag), []);
  assert.deepEqual(filter('wrong', second.tag), [second.id]);
  assert.deepEqual(filter('due'), [second.id]);
  assert.ok(
    analytics({ t: 'toeic', doc: d, bank, day, docs: {} }).includes(
      '#today/toeic/book/' + encodeURIComponent(first.tag),
    ),
  );
  for (const [minutes, n] of [
    [15, 5],
    [30, 10],
    [45, 15],
  ])
    assert.equal(slotLimit(minutes), n);
});
test('phone navigation stays in the selected track and revisiting is read-only', () => {
  for (const t of ['toeic', 'aptis', 'hsk', 'jlpt', 'chess']) {
    assert.deepEqual(
      pocketItems('today', t, { track: 'toeic' }).map((r) => r[0]),
      ['home', 'today/' + t, 'today/' + t + '/book', 'today/' + t + '/stats'],
    );
  }
  const d = answered(),
    r = d.runs.toeic;
  assert.match(question(second, r, d, day, 1, 'Gợi ý'), /data-previous/);
  assert.match(question(first, r, d, day, 0, 'Gợi ý'), /data-add-note/);
  assert.equal(answer(d, first, 0, day, 33), d);
});
test('built entry, stylesheet and deferred chunks exist in a fresh build', () => {
  const dir = new URL('../dist/client/assets/packed/', import.meta.url);
  const read = (path) => readFileSync(new URL(path, dir), 'utf8');
  assert.match(read('ui.css'), /\.dy-forward/);
  const seen = new Set();
  function walk(file, includeLazy) {
    if (seen.has(file)) return;
    seen.add(file);
    const src = read(file);
    for (const [, type, rel] of src.matchAll(
      /(from|import\(?)[ ]*["'](\.\/part-[A-Z0-9]+\.js)["']/g,
    )) {
      if (type !== 'import(' || includeLazy) walk(rel, includeLazy);
    }
  }
  walk('app.js', false);
  const initial = seen.size;
  seen.clear();
  walk('app.js', true);
  assert.ok(initial < 40 && initial > 0);
  assert.ok(seen.size > initial);
});
function fixture(t) {
  const { db, binding } = openDatabase(),
    origin = 'https://mew.test';
  const old = Object.getOwnPropertyDescriptors(globalThis);
  let fail = false,
    user = 'A',
    lost = false,
    i = 0;
  const storage = memory();
  const env = {
    window: { addEventListener() {} },
    document: { addEventListener() {}, querySelectorAll: () => [], querySelector: () => null },
    sessionStorage: storage,
    fetch: async (path, opts = {}) => {
      if (fail) throw Error('offline');
      const res = await handleApi(
        new Request(origin + path, { ...opts, headers: { origin, ...opts.headers } }),
        binding,
        user,
      );
      if (opts.method === 'PUT' && lost) throw Error('lost response');
      return res;
    },
  };
  for (const [k, v] of Object.entries(env))
    Object.defineProperty(globalThis, k, { value: v, writable: true, configurable: true });
  t.after(() => {
    db.close();
    for (const k of Object.keys(env))
      if (old[k]) Object.defineProperty(globalThis, k, old[k]);
      else delete globalThis[k];
  });
  return {
    storage,
    offline: (v) => (fail = v),
    change: (v) => (user = v),
    loss: (v) => (lost = v),
    load: async () => {
      const a = await import(
        '../dist/client/features/account/account.js?mobile=' + t.name + '-' + i++
      );
      await a.loadAccount();
      return a;
    },
  };
}
test('interruption across a reload is scoped by learner and retried once', async (t) => {
  const f = fixture(t),
    mobile = await f.load();
  const d = note(answered(), 'Giữ sau khi tải lại');
  f.offline(true);
  mobile.saveDoc('recap', d);
  assert.equal(await mobile.flush(), false);
  assert.match(mobile.recapStatus(), /Chưa đồng bộ/);
  f.offline(false);
  f.change('B');
  assert.equal((await f.load()).readDoc('recap'), undefined);
  f.change('A');
  const again = await f.load();
  assert.deepEqual(again.readDoc('recap'), d);
  assert.ok(await again.flush());
  assert.equal(f.storage.data.size, 0);
  const remote = await f.load();
  assert.deepEqual(remote.readDoc('recap'), d);
  assert.equal(remote.snapshot().revisions.recap, 1);
});
test('a lost server response does not double-count an answer', async (t) => {
  const f = fixture(t),
    a = await f.load();
  f.loss(true);
  a.saveDoc('recap', answered());
  assert.equal(await a.flush(), false);
  f.loss(false);
  const b = await f.load();
  assert.ok(await b.flush());
  assert.equal(b.snapshot().revisions.recap, 1);
  assert.equal(b.readDoc('recap').items[first.id].tries, 1);
  assert.equal(f.storage.data.size, 0);
});
test('two live clients editing the same note block overwrite after 409 even after reload', async (t) => {
  const f = fixture(t),
    a = await f.load(),
    b = await f.load();
  a.saveDoc('recap', note(answered(), 'Từ máy tính'));
  assert.ok(await a.flush());
  b.saveDoc('recap', note(answered(), 'Từ điện thoại', 55));
  assert.equal(await b.flush(), false);
  assert.match(b.recapStatus(), /kiểm tra/);
  const again = await f.load();
  assert.equal(again.readDoc('recap').notes[first.id].text, 'Từ điện thoại');
  assert.match(again.recapStatus(), /kiểm tra/);
  assert.equal(await again.flush(), false);
  const me = await (await fetch('/api/me')).json();
  assert.equal(me.docs.recap.data.notes[first.id].text, 'Từ máy tính');
  assert.equal(me.docs.recap.revision, 1);
});

test('two signed-in clients merge separate answers and notes on the first 409 without repeating either change', async (t) => {
  const f = fixture(t),
    seed = await f.load();
  seed.saveDoc('recap', answered());
  assert.ok(await seed.flush());
  const phone = await f.load(),
    desktop = await f.load();
  const other = answer(desktop.readDoc('recap'), second, second.right, day, 25);
  desktop.saveDoc('recap', other);
  assert.ok(await desktop.flush());
  const mine = note(phone.readDoc('recap'), 'Ghi chú từ điện thoại', 36);
  phone.saveDoc('recap', mine);
  assert.ok(await phone.flush());
  const expected = note(other, 'Ghi chú từ điện thoại', 36);
  assert.equal(phone.snapshot().revisions.recap, 3);
  assert.deepEqual(phone.readDoc('recap'), expected);
  assert.deepEqual((await f.load()).readDoc('recap'), expected);
  assert.equal(f.storage.data.size, 0);
});

test('a second race in a single flush is bounded and visible, including a later retry and reload', async (t) => {
  const f = fixture(t),
    one = await f.load(),
    two = await f.load();
  one.saveDoc('recap', answered());
  assert.ok(await one.flush());
  const send = globalThis.fetch;
  let n = 0;
  globalThis.fetch = async (path, opts) => {
    const response = await send(path, opts);
    if (opts?.method === 'PUT' && ++n === 1) {
      const third = await f.load();
      third.saveDoc('recap', note(third.readDoc('recap'), 'Bản mới', 58));
      await third.flush();
    }
    return response;
  };
  const saved = emptyRecap();
  saved.japanese['j5-0'] = { at: 50, on: true };
  two.saveDoc('recap', saved);
  assert.equal(await two.flush(), false);
  assert.equal(n, 3);
  assert.match(two.recapStatus(), /kiểm tra/);
  assert.equal(await two.flush(), false);
  assert.equal(n, 3);
  const again = await f.load();
  assert.ok(await again.flush());
  assert.equal(again.readDoc('recap').notes[first.id].text, 'Bản mới');
  assert.equal(again.readDoc('recap').japanese['j5-0'].on, true);
});

test('a learner can explicitly keep both short notes while clears and oversized combinations require a choice', () => {
  const base = answered(),
    mine = note(base, 'Dấu hiệu A', 7);
  function change(other) {
    return reconcile(changesSince(base, mine), note(base, other, 11));
  }
  const plan = change('Dấu hiệu B');
  assert.match(conflictOptions(plan.conflicts[0], 0), /value="both"/);
  assert.equal(resolveRecap(plan, ['both']).notes[first.id].text, 'Dấu hiệu A\nDấu hiệu B');
  for (const other of ['', 'a'.repeat(240), 'Dấu hiệu A']) {
    const different = change(other);
    assert.doesNotMatch(conflictOptions(different.conflicts[0], 0), /value="both"/);
    assert.throws(() => resolveRecap(different, ['both']));
  }
});

test('storage quota failure preserves the last recoverable note', () => {
  const storage = memory(),
    j = recapJournal(storage, 'student');
  const original = answered(),
    draft = note(original, 'Dữ liệu tạm');
  assert.ok(j.keep(original, draft));
  storage.setItem = () => {
    throw Error('quota');
  };
  assert.equal(j.keep(original, note(original, 'Bản cập nhật')), false);
  assert.deepEqual(j.recover(original).proposed, draft);
});

test('incoming review updates never replace an active editor and the local draft stays available', async (t) => {
  const f = fixture(t),
    a = await f.load(),
    b = await f.load();
  a.saveDoc('recap', answered());
  await a.flush();
  const d = emptyRecap();
  d.japanese['j5-0'] = { at: 80, on: true };
  document.activeElement = { matches: () => true };
  b.saveDoc('recap', d);
  assert.equal(await b.flush(), false);
  assert.deepEqual(b.readDoc('recap'), d);
  assert.match(b.recapStatus(), /kiểm tra/);
  assert.equal(f.storage.data.size, 1);
  document.activeElement = null;
  const next = await f.load();
  assert.ok(await next.flush());
  assert.deepEqual(next.readDoc('recap').items, answered().items);
  assert.ok(next.readDoc('recap').japanese['j5-0'].on);
});
