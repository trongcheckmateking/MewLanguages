import test from 'node:test';
import assert from 'node:assert/strict';
import {
  newRewards,
  validRewards,
  rewardSummary,
  rewardMove,
  mergeRewards,
  startPairs,
  flipPair,
  wardrobe,
} from '../dist/client/features/rewards/rewards-model.mjs';
import { previewChanges, validDocument } from '../dist/client/features/account/transfer-model.mjs';
import { dayKey } from '../dist/client/ui.js';

const date = '2026-12-17',
  tomorrow = '2026-12-18';
const events = { 'focus-25': true, 'curriculum-toeic-t0': true, 'word:clock': true };
const days = { [date]: events };
const move = (r, action, id, time = 10) => rewardMove(r, days, date, action, id, time);
const complete = (r = newRewards()) =>
  ['start', 'challenge', 'variety'].reduce((r, id) => move(r, 'claim', id), r);
const summary = (row) => rewardSummary(days, date, row);

test('XP, level and streak come from the learning log, never from rewards', () => {
  const yesterday = '2026-12-16',
    seven = Object.fromEntries(Array.from({ length: 7 }, (_, i) => ['word:' + i, true]));
  const previous = { '2026-12-14': seven, [yesterday]: seven };
  const stats = rewardSummary(previous, date, complete());
  assert.equal(stats.xp, 100);
  assert.equal(stats.streak, 1);
  assert.equal(stats.total, 2);
  assert.equal(stats.level, 2);
  assert.equal(stats.title, 'Mew chăm chỉ');
  assert.equal(stats.todayXp, 0);
  const capped = rewardSummary({ ...previous, [date]: seven }, date);
  assert.equal(capped.todayXp, 50);
  assert.equal(capped.streak, 2);
  assert.equal(capped.ready, 2);
  assert.equal(capped.quests[1].done, false);
});

test('claim once from true events only, automatically credit the full-day chest once', () => {
  const empty = newRewards(),
    inactive = { [date]: { 'story-x': false, 'word:y': null, 'mentor-recall-abc': 'yes' } };
  assert.equal(rewardSummary(inactive, date).ready, 0);
  assert.equal(rewardMove(empty, inactive, date, 'claim', 'start'), empty);
  assert.equal(move(empty, 'claim', 'hidden'), empty);
  const first = move(empty, 'claim', 'start');
  assert.equal(summary(first).ready, 2);
  assert.equal(summary(first).coins, 5);
  assert.equal(move(first, 'claim', 'start'), first);
  const all = complete(first);
  assert.equal(summary(all).coins, 40);
  assert.equal(summary(all).ready, 0);
  assert.equal(summary(all).chest, true);
  assert.equal(complete(all), all);
  const tomorrowStats = rewardSummary(days, tomorrow, all);
  assert.equal(tomorrowStats.completed, 0);
  assert.equal(tomorrowStats.coins, 40);
  assert.equal(tomorrowStats.chest, false);
  assert.equal(rewardMove(all, days, tomorrow, 'claim', 'start'), all);
  const tomorrowDays = { ...days, [tomorrow]: { 'focus-25': true } };
  const next = rewardMove(all, tomorrowDays, tomorrow, 'claim', 'start');
  assert.equal(rewardSummary(tomorrowDays, tomorrow, next).coins, 45);
  assert.deepEqual(empty, newRewards());
});

test('challenge recognizes graded activities across tracks but the timer only advances activity count', () => {
  for (const key of [
    'curriculum-hsk-7-9',
    'curriculum-review-jlpt-n5',
    'mentor-recall-chess-ch0',
    'workshop-toeic-t400',
    'exam:01',
    'story-t0',
    'quiz:1',
    'ending-1',
    'weekly-aptis',
    'aptis:recall:1',
    'hsk:write:3',
    'lesson:listening-0',
  ]) {
    assert.equal(rewardSummary({ [date]: { [key]: true } }, date).ready, 2, key);
  }
  const timer = { 'focus-25': true };
  assert.equal(rewardSummary({ [date]: timer }, date).ready, 1);
  assert.equal(rewardSummary({ [date]: timer }, date).quests[2].current, 1);
});

test('wardrobe spending requires enough balance, repeated buys or unowned equips are inert', () => {
  const all = complete();
  assert.equal(move(all, 'buy', 'crown'), all);
  assert.equal(move(all, 'buy', '__proto__'), all);
  assert.equal(move(all, 'equip', 'cap'), all);
  const wizard = move(all, 'buy', 'wizard');
  assert.equal(wizard.outfit, 'wizard');
  assert.equal(summary(wizard).coins, 10);
  assert.equal(move(wizard, 'buy', 'wizard'), wizard);
  assert.equal(move(wizard, 'buy', 'cap'), wizard);
  assert.equal(move(wizard, 'equip', 'scarf').outfit, 'scarf');
  const chat = move(move(move(wizard, 'care'), 'play'), 'humor', false);
  assert.equal(summary(chat).coins, 10);
  assert.equal(summary(chat).xp, 30);
  assert.deepEqual(
    [summary(chat).cared, summary(chat).played, summary(chat).humor],
    [true, true, false],
  );
  assert.equal(rewardSummary(days, tomorrow, chat).played, false);
});

test('schema checks all values, rejects invalid calendar dates, negative balances and large ledgers', () => {
  const r = newRewards();
  assert.ok(validDocument('rewards', r));
  for (const invalid of [
    { coins: 999 },
    { outfit: 'cap' },
    { outfit: '<b>' },
    { humor: 1 },
    { at: -1 },
    { at: Infinity },
    { play: '2026-04-31' },
    { owned: ['scarf', 'sprout'] },
    { owned: ['scarf', 'scarf'] },
    { owned: [] },
    { claims: [] },
    { claims: { '2026-02-29': 2 } },
    { claims: { [date]: 0 } },
    { claims: { [date]: 8 } },
    { claims: { [date]: 2.1 } },
  ]) {
    assert.equal(validRewards({ ...r, ...invalid }), false);
  }
  const claims = Object.fromEntries(
    Array.from({ length: 3650 }, (_, i) => [
      new Date(Date.UTC(2016, 0, i + 1)).toISOString().slice(0, 10),
      7,
    ]),
  );
  const max = { ...r, claims, owned: wardrobe.map((m) => m.id) };
  assert.ok(validDocument('rewards', max));
  assert.equal(validRewards({ ...max, claims: { ...claims, [date]: 1 } }), false);
});

test('import combines same-day claims once, preserves local items when offline copies overspend', () => {
  const a = move(newRewards(), 'claim', 'start');
  const b = move(move(newRewards(), 'claim', 'challenge'), 'claim', 'variety');
  const joined = mergeRewards(a, b);
  assert.equal(summary(joined).earned, 40);
  assert.deepEqual(mergeRewards(joined, joined), joined);
  const local = move(joined, 'buy', 'wizard', 20);
  const other = move(move(joined, 'buy', 'cap', 30), 'humor', false, 31);
  const merged = mergeRewards(local, other);
  assert.equal(summary(merged).coins, 10);
  assert.equal(merged.outfit, 'wizard');
  assert.equal(merged.humor, false);
  assert.ok(validRewards(merged));
  const [row] = previewChanges({ rewards: local }, { rewards: other });
  assert.equal(row.mode, 'merge');
  assert.deepEqual(row.combined, merged);
  assert.equal(mergeRewards(local, { tampered: true }), local);
});

test('memory game ignores repeat flips and leaves misses visible until the next turn', () => {
  const g = startPairs(() => 0.999),
    one = flipPair(g, 0);
  assert.equal(flipPair(one, 0), one);
  assert.equal(flipPair(one, -1), one);
  const miss = flipPair(one, 1);
  assert.deepEqual(miss.revealed, [0, 1]);
  const two = flipPair(miss, 2);
  assert.deepEqual(two.revealed, [2]);
  const hit = flipPair(two, 5);
  assert.equal(flipPair(hit, 5), hit);
  const won = [0, 3, 1, 4].reduce(flipPair, hit);
  assert.equal(won.tries, 4);
  assert.equal(new Set(won.paired).size, 6);
  assert.deepEqual(g.paired, []);
});

test('guest #pet uses account storage, localizes mission links and never logs a game or purchase', async (t) => {
  const storage = new Map(),
    toast = { classList: { add() {}, remove() {} } };
  globalThis.document = {
    addEventListener() {},
    querySelectorAll: () => [],
    querySelector: (selector) => (selector === '#toast' ? toast : null),
  };
  globalThis.window = { addEventListener() {} };
  globalThis.sessionStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  };
  const { saveDoc, readDoc } = await import('../dist/client/features/account/account.js');
  const { mountRewards } = await import('../dist/client/features/rewards/rewards.js');
  t.mock.method(globalThis, 'setTimeout', () => 0);
  t.mock.method(Math, 'random', () => 0.999);
  saveDoc('plan', { track: 'hsk' });
  const study = { days: { [dayKey()]: { 'word:hi': true } } };
  saveDoc('study', study);
  let dispatch;
  const body = { querySelectorAll: () => [], contains: () => true };
  const root = {
    firstElementChild: {
      firstElementChild: body,
      addEventListener(_, handler) {
        dispatch = handler;
      },
    },
  };
  function click(rw, id = '') {
    assert.ok(body.innerHTML.includes(`data-rw="${rw}" data-id="${id}"`), rw);
    dispatch({ target: { closest: () => ({ dataset: { rw, id: String(id) } }) } });
  }
  const mount = () => mountRewards(root, ['pet'], () => assert.fail('unexpected learning log'));
  mount();
  assert.match(body.innerHTML, /#curriculum\/hsk/);
  assert.match(body.innerHTML, /Bước đầu tiên/);
  assert.match(body.innerHTML, /Ba ngày liền/);
  assert.match(body.innerHTML, /Bảy ngày học/);
  assert.match(body.innerHTML, /300 XP/);
  click('pet');
  assert.match(body.innerHTML, /鱼/);
  click('claim', 'start');
  assert.match(toast.textContent, /\+5 xu/);
  click('preview', 'sprout');
  click('buy', 'sprout');
  click('humor');
  click('pet');
  assert.doesNotMatch(body.innerHTML, /鱼|Rừ rừ|giỏi đi/);
  click('care');
  click('game');
  for (const i of [0, 3, 1, 4, 2, 5]) click('flip', i);
  assert.match(body.innerHTML, /Đã tìm đủ ba cặp/);
  click('back');
  const persisted = JSON.parse(storage.get('mochi-guest-4:rewards'));
  assert.equal(persisted.outfit, 'sprout');
  assert.equal(persisted.humor, false);
  assert.equal(persisted.play, dayKey());
  assert.deepEqual(persisted, readDoc('rewards'));
  assert.deepEqual(study, readDoc('study'));
  mount();
  assert.match(body.innerHTML, /aria-checked="false"/);
  assert.doesNotMatch(body.innerHTML, /data-rw="claim"/);
  assert.match(body.innerHTML, /#community\/focus/);
  saveDoc('study', { days: { [dayKey()]: { 'focus-25': true } } });
  mount();
  assert.match(body.innerHTML, /#stories\/hsk/);
  assert.doesNotMatch(body.innerHTML, /#community\/focus/);
});
