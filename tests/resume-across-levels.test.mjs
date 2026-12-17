import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, planFor, courses, levelOf } from '../dist/client/course.mjs';
import {
  draftStore,
  talkKey,
  checkKey,
  checkSlot,
  pendingDrafts,
} from '../dist/client/return-point.js';
import { studyCard } from '../dist/client/home-study.js';
import { buildNavigation, pocketItems } from '../dist/client/room-nav.js';

function storage() {
  const data = new Map();
  return {
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i],
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
}
const day = '2026-12-16',
  p = choose(planFor(), 'hsk', '2');
const check = (level) => ({ level, seed: 2, round: 0, method: 'mixed', votes: [0, -1] });
const text = { first: '', current: 'Nội dung riêng tư', turns: [{ text: '请加冰。', first: '' }] };
const timed = {
  mode: 'full',
  section: 'listening',
  deadline: 100000,
  ids: ['q'],
  answers: { q: 1 },
};
const recent = { track: 'chess', route: 'board', time: 2 };
const card = (store, exam) =>
  studyCard(p, {}, exam, recent, { title: 'Bàn cờ' }, false, null, '', 20, store);

test('Alpha v7 drafts remain readable, migrate on edit and never overwrite another level', () => {
  const data = storage(),
    store = draftStore(data, 'alice', day);
  store.put(checkKey('hsk', false), check('1'));
  const a = checkSlot(store, 'hsk', false, '1'),
    b = checkSlot(store, 'hsk', false, '2');
  assert.equal(b.read(), null);
  b.put({ ...check('2'), votes: [1] });
  assert.deepEqual(a.read().votes, [0, -1]);
  assert.deepEqual(
    pendingDrafts(p, {}, store)
      .map((r) => r.href)
      .sort(),
    ['checkup/hsk', 'checkup/hsk/entry/1'],
  );
  a.put({ ...check('1'), votes: [0, -1, 2] });
  assert.equal(store.get(checkKey('hsk', false)), null);
  assert.deepEqual(
    checkSlot(draftStore(data, 'alice', day), 'hsk', false, '1').read().votes,
    [0, -1, 2],
  );
  b.remove();
  assert.deepEqual(a.read().votes, [0, -1, 2]);
  assert.equal(checkSlot(store, 'hsk', true, '1').read(), null);
  assert.equal(pendingDrafts(p, {}, draftStore(data, 'bob', day)).length, 0);
  assert.equal(pendingDrafts(p, {}, draftStore(data, 'alice', '2026-12-17')).length, 0);
});

test('every level and conversation has a distinct link, and the list never exposes an answer', () => {
  const store = draftStore(storage(), 'alice', day),
    expected = [];
  for (const [t, c] of Object.entries(courses))
    for (const { id } of c.levels)
      for (const scene of ['cafe', 'meet', 'lesson']) {
        store.put(talkKey(t, id, scene), text);
        expected.push('talk/' + t + '/' + id + '/' + scene);
      }
  const rows = pendingDrafts(p, {}, store);
  assert.deepEqual(rows.map((r) => r.href).sort(), expected.sort());
  assert.ok(
    rows.every((row) => row.detail.includes('Lượt 2/4') && !row.detail.includes('HSK HSK')),
  );
  const { copy, paused } = card(store, timed);
  assert.equal((paused.match(/class="pending-link"/g) || []).length, 66);
  assert.doesNotMatch(JSON.stringify(rows) + paused + copy, /请加冰|Nội dung riêng tư/);
  assert.match(paused, /Bài đang dở/);
});

test('timed exam, current draft and earlier game give the same tutor on every home shortcut', () => {
  const store = draftStore(storage(), 'alice', day);
  for (const [t, exam] of [
    ['chess', null],
    ['toeic', timed],
    ['hsk', null],
  ]) {
    if (t === 'hsk') store.put(talkKey('hsk', '2', 'meet'), text);
    const { hero, focus, paused } = card(store, exam);
    assert.equal(focus, t);
    assert.equal(hero.t, t);
    const menu = buildNavigation('home', undefined, p, focus);
    assert.ok(menu.side.includes('href="#mentor/' + t + '"'));
    assert.equal(pocketItems('home', undefined, p, focus)[2][0], 'mentor/' + t);
    assert.equal(paused, '');
  }
  assert.match(card(store, timed).paused, /#talk\/hsk\/2\/meet/);
  const untimed = card(store, { ...timed, deadline: 0 });
  assert.match(untimed.paused, /#exams\/run/);
  assert.equal(untimed.hero.t, 'hsk');
});

const status = {};
globalThis.document = {
  addEventListener() {},
  querySelector() {
    return null;
  },
  querySelectorAll() {
    return [status];
  },
};
globalThis.window = { addEventListener() {} };
globalThis.sessionStorage = storage();
const { saveDoc, profile } = await import('../dist/client/features/account/account.js');
const { syncTrack } = await import('../dist/client/languages.js');
test('conversation switches levels but viewing or resuming an assessment leaves the current plan alone', () => {
  saveDoc('plan', p);
  syncTrack(['talk', 'hsk', '1', 'cafe']);
  assert.equal(levelOf(profile()), '1');
  syncTrack(['talk', 'hsk', 'n4', 'meet']);
  assert.equal(levelOf(profile()), '1');
  syncTrack(['checkup', 'hsk', 'entry', '2']);
  assert.equal(levelOf(profile()), '1');
  saveDoc('goals', { hsk: { start: '3' } });
  syncTrack(['checkup', 'hsk', 'weekly', '2']);
  assert.equal(levelOf(profile()), '1');
  syncTrack(['talk', 'jlpt', 'n4', 'lesson']);
  assert.equal(levelOf(profile()), 'n4');
  assert.equal(levelOf(profile(), 'hsk'), '1');
});

test('a guest can still study and export in memory when browser storage is blocked', async (t) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  t.after(() => Object.defineProperty(globalThis, 'sessionStorage', before));
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    get() {
      throw new DOMException('Disabled', 'SecurityError');
    },
  });
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ signedIn: false, provider: 'supabase' }),
  );
  const guest = await import('../dist/client/features/account/account.js?storage-test');
  await guest.loadAccount();
  assert.equal(guest.signedIn(), false);
  assert.match(status.textContent, /không lưu được tiến độ/);
  guest.saveDoc('plan', p);
  assert.deepEqual(guest.snapshot().data.plan, p);
  assert.equal(guest.tabStore().put('key', text), false);
  assert.deepEqual(pendingDrafts(p, {}, guest.tabStore()), []);
});
