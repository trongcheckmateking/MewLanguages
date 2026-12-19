import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, planFor } from '../dist/client/course.mjs';
import { buildNavigation, pocketItems, findLinks, subjectOf } from '../dist/client/room-nav.js';
import {
  checkKey,
  readyCheck,
  readyDialogue,
  talkKey,
  draftStore,
  latestDraft,
  examSummary,
  goalSummary,
  timeLeft,
} from '../dist/client/return-point.js';
import { studyCard } from '../dist/client/home-study.js';

const day = '2026-12-16';
const p = choose(planFor(), 'hsk', '1');
const recent = { route: 'board', time: 100, track: 'chess', level: 'basic' };
const active = {
  title: 'Đề 02',
  mode: 'full',
  section: 'listening',
  deadline: 500000,
  ids: ['q1', 'q2', 'q3'],
  answers: { q1: 0, q2: 2 },
};
const room = () => {
  const cache = new Map();
  return {
    getItem: (k) => cache.get(k) ?? null,
    setItem: (k, v) => cache.set(k, v),
    removeItem: (k) => cache.delete(k),
  };
};
const testGoal = {
  start: '1',
  target: '3',
  days: [3, 5],
  method: 'mixed',
  round: 0,
  by: '',
  minutes: 15,
  focus: 'auto',
  at: 100,
};
test('mobile and desktop follow the current subject even after a recent chess game', () => {
  for (const t of ['toeic', 'hsk', 'aptis', 'jlpt', 'chess']) {
    const s = t === 'chess' ? p : choose(p, t);
    if (t === 'aptis') {
      for (const [page, tab] of [
        ['keys', 'reading'],
        ['keys', 'listening'],
        ['keys', 'speaking'],
        ['studio'],
      ]) {
        const { side, top, subject } = buildNavigation(page, tab, s);
        assert.equal(subject, t);
        assert.equal(pocketItems(page, tab, s, 'chess')[2][0], 'keys/round');
        assert.doesNotMatch(side + top, /mentor|curriculum|A1|A2|B1|B2|Grammar/);
        assert.equal((side.match(/aria-current="page"/g) || []).length, 1);
      }
      continue;
    }
    for (const page of [
      'goals',
      'mentor',
      'arena',
      'checkup',
      t === 'chess' ? 'endgame' : 'talk',
    ]) {
      const { side, subject } = buildNavigation(page, t, s);
      assert.equal(subject, t);
      assert.equal(pocketItems(page, t, s, 'chess')[2][0], t === 'chess' ? 'board' : 'mentor/' + t);
      assert.equal((side.match(/aria-current="page"/g) || []).length, 1, page + '/' + t);
      assert.ok(side.includes('href="#' + page + '/' + t + '"'));
    }
  }
  assert.equal(subjectOf('goals', undefined, p), null);
  assert.equal(subjectOf('sprint', 'pieces', p), 'chess');
  assert.equal(pocketItems('home', undefined, p, 'chess')[2][0], 'mentor/chess');
});
test('HSK menu is grouped and can be searched without diacritics, foreign links or hidden content loss', () => {
  const { side, entries } = buildNavigation('learn', 'zh', p);
  const outside = side.replace(/<details[\s\S]*?<\/details>/g, '');
  assert.equal((outside.match(/<a /g) || []).length, 5);
  assert.equal((side.match(/<details /g) || []).length, 4);
  assert.equal(findLinks(entries, 'viet chu han')[0][0], 'hsk/write');
  assert.equal(findLinks(entries, 'đối THOẠI')[0][0], 'talk/hsk');
  assert.match(buildNavigation('hsk', 'write', p).side, /data-menu-group="hsk-1" open/);
  assert.equal(findLinks(entries, 'aptis').length, 0);
  assert.equal(new Set(entries.map((v) => v[0])).size, entries.length);
  assert.doesNotMatch(side, /JLPT|Aptis|TOEIC|#learn\/en|#learn\/ja/);
});
test('a running timed paper takes priority over a more recent unrelated activity and uses actual answer count', () => {
  const home = studyCard(p, {}, active, recent, { title: 'Ván cờ' }, false, null, '', 200000);
  assert.match(home.copy, /Đề 02/);
  assert.match(home.copy, /05:00/);
  assert.match(home.copy, /2\/3/);
  assert.match(home.copy, /href="#exams\/run"/);
  assert.equal(home.hero.t, 'toeic');
  const other = studyCard(
    p,
    {},
    { ...active, deadline: 0 },
    recent,
    { title: 'Bàn cờ' },
    false,
    null,
    '',
    200000,
  );
  assert.equal(other.hero.href, 'resume/0');
  assert.ok(!examSummary({ ...active, end: 2000 }));
  assert.match(examSummary(active, 500001).detail, /Đọc/);
  assert.ok(examSummary(active, 500000 + 75 * 60000).expired);
  assert.equal(timeLeft(75 * 60000), '1:15:00');
});
test('a goal planned today comes before a more recent goal on a rest day', () => {
  const goals = {
    hsk: testGoal,
    aptis: { ...testGoal, target: 'b2', start: 'a1', days: [2], at: 200 },
  };
  assert.equal(goalSummary(goals, 'aptis', day).t, 'hsk');
  assert.equal(goalSummary(goals, 'hsk', '2026-12-22').t, 'aptis');
  assert.equal(goalSummary({}, 'toeic', day), null);
});
test('drafts are scoped by account, level, mode, round and date, invalid answers are ignored', () => {
  const storage = room(),
    a = draftStore(storage, 'one', day),
    b = draftStore(storage, 'two', day),
    key = checkKey('hsk', true);
  const v = { seed: 2, level: '1', method: 'mixed', round: 0, votes: [2, 0, -1] };
  assert.equal(a.put(key, v), true);
  assert.deepEqual(a.get(key).votes, v.votes);
  assert.equal(b.get(key), null);
  assert.equal(a.get(checkKey('hsk', false)), null);
  assert.equal(latestDraft(p, { hsk: testGoal }, a).href, 'checkup/hsk/weekly');
  assert.equal(latestDraft(p, { hsk: { ...testGoal, round: 1 } }, a), undefined);
  assert.ok(!readyCheck({ ...v, votes: [7] }, testGoal, true));
  assert.ok(!readyCheck(v, { ...testGoal, start: '2' }, true));
  assert.equal(draftStore(storage, 'one', '2026-12-17').get(key), null);
});
test('dialogue drafts resume only the matching topic and level, clearing removes the home shortcut', () => {
  const storage = room(),
    d = draftStore(storage, 'guest', day);
  const key = talkKey('hsk', '1', 'meet');
  const v = { current: '我想', first: '', turns: [{ text: '好的', first: '' }] };
  d.put(key, v);
  assert.match(latestDraft(p, {}, d).detail, /Lượt 2\/4/);
  assert.equal(latestDraft(choose(p, 'hsk', '2'), {}, d), undefined);
  assert.ok(!readyDialogue({ ...v, turns: new Array(5).fill(v.turns[0]) }));
  assert.ok(!readyDialogue({ ...v, current: 'x'.repeat(381) }));
  d.remove(key);
  assert.equal(latestDraft(p, {}, d), undefined);
  assert.equal(draftStore(null, 'guest').put(key, v), false);
});
test('The active Aptis skill follows the route even with another profile track', () => {
  for (const [part, path] of [
    ['s1', 'speaking'],
    ['s3', 'speaking'],
    ['w1', 'writing'],
    ['w4', 'writing'],
    [undefined, 'topics'],
  ]) {
    const { side } = buildNavigation('keys', 'topics', p, 'hsk', part);
    assert.match(side, new RegExp('href="#keys/' + path + '"[^>]*aria-current="page"'));
  }
});
