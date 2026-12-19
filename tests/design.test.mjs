import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, planFor } from '../dist/client/course.mjs';
import { buildNavigation, findLinks, pocketItems, subjectOf } from '../dist/client/room-nav.js';
import { newRewards } from '../dist/client/features/rewards/rewards-model.mjs';
import {
  beginRound,
  submitAnswer,
  curricula,
} from '../dist/client/features/curriculum/curriculum-model.mjs';

globalThis.document = {
  addEventListener() {},
  querySelectorAll: () => [],
  querySelector: () => null,
};
globalThis.window = { addEventListener() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { courseState, courseTools, dayBoard } = await import('../dist/client/design.js');
const { saveDoc, profile } = await import('../dist/client/features/account/account.js');
const { languageHome, dashboard, navigation } = await import('../dist/client/shell.js');
const { hskHome } = await import('../dist/client/hsk.js');
const { schoolHome } = await import('../dist/client/features/chess/school.js');
const p = choose(planFor(), 'hsk', '2'),
  today = '2026-12-17';

test('community and administration stay outside any subject, and admin is not a public menu item', () => {
  const { side, entries } = buildNavigation('community', undefined, p);
  assert.equal(subjectOf('community', undefined, p), null);
  assert.equal(subjectOf('admin', undefined, p), null);
  assert.match(side, /href="#community"[^>]*aria-current="page"/);
  assert.doesNotMatch(side, /href="#admin"|href="#curriculum\//);
  assert.equal(findLinks(entries, 'cong dong')[0][0], 'community');
  assert.equal(buildNavigation('admin', undefined, p).subject, null);
});
test('desktop, compact search and handsets link to the same course-aware curriculum', () => {
  for (const t of Object.keys(curricula)) {
    const user = t === 'chess' ? p : choose(p, t);
    if (['aptis', 'chess'].includes(t)) {
      const home = t === 'aptis' ? 'keys' : 'chess';
      const { side, subject } = buildNavigation(home, undefined, user);
      assert.equal(subject, t);
      assert.ok(side.includes('href="#' + home + '"'));
      assert.equal(pocketItems(home, undefined, user)[1][0], home);
      assert.ok(!side.includes('curriculum/' + t));
      assert.equal((side.match(/aria-current="page"/g) || []).length, 1);
      continue;
    }
    for (const page of ['curriculum', 'workshop']) {
      const { side, entries, subject } = buildNavigation(page, t, user, 'chess');
      assert.equal(subject, t);
      assert.equal(findLinks(entries, 'chuong trinh hoc')[0][0], 'curriculum/' + t);
      assert.equal((side.match(/aria-current="page"/g) || []).length, 1);
      assert.ok(side.includes('href="#curriculum/' + t + '"'));
      assert.equal(pocketItems(page, t, user, 'chess')[1][0], 'curriculum/' + t);
      assert.equal(pocketItems(page, t, user, 'chess')[2][0], 'mentor/' + t);
      assert.equal(entries.filter((x) => x[0] === 'goals/' + t).length, 1);
      assert.ok(!side.includes('href="#community"'));
    }
  }
});
test('the mission card counts real events, pending rewards and the new day independently', () => {
  const events = { [today]: { one: true, 'curriculum-t0': true, another: true } };
  const fresh = dayBoard({}, today, null);
  assert.match(fresh, /href="#pet"/);
  assert.match(fresh, /0\/3/);
  assert.doesNotMatch(fresh, /day-claim/);
  const earned = dayBoard(events, today, null);
  assert.match(earned, /3\/3/);
  assert.match(earned, /30 XP/);
  assert.match(earned, /Nhận 3 phần thưởng/);
  const claimed = { ...newRewards(), claims: { [today]: 7 } };
  const done = dayBoard(events, today, claimed);
  assert.doesNotMatch(done, /day-claim/);
  assert.match(done, /Ghé thăm Mew/);
  assert.match(dayBoard(events, '2026-12-18', claimed), /0\/3/);
  assert.match(dayBoard({ [today]: { one: true } }, today, null), /Hoàn thành một thử thách/);
});
test('the room shows its selected level while the dashboard can reopen a more recent paused level in the same course', () => {
  const attempt = (at) => submitAnswer('1', beginRound(null, false, at, 1), 0, at);
  const progress = { 1: attempt(100), 4: attempt(50), t0: attempt(200) };
  const room = courseState('hsk', p, null, progress);
  assert.equal(room.title, 'HSK 2');
  assert.equal(room.href, 'curriculum/hsk');
  assert.equal(room.paused, false);
  const dashboard = courseState('hsk', p, null, progress, true);
  assert.equal(dashboard.href, 'curriculum/hsk/1');
  assert.equal(dashboard.status, 'Đã trả lời 1/6 câu');
  assert.equal(
    courseState('chess', p, { start: 'ch1' }, progress, true).title,
    'Cờ vua · Chiến thuật',
  );
  assert.equal(
    courseState('hsk', p, null, { 2: { wrong: [1, 3], run: { review: true, answers: [2] } } })
      .status,
    'Đã trả lời 1/2 câu',
  );
});
test('dashboard, course landing pages and chess offer usable actions and hide foreign subjects', () => {
  const pathway = { resume: () => ({ done: 0, total: 1, title: 'Giới thiệu', url: 'plan' }) };
  for (const track of Object.keys(curricula)) {
    const user = track === 'chess' ? p : choose(p, track);
    saveDoc('plan', user);
    if (track === 'chess') {
      const html = schoolHome();
      assert.match(html, /Lộ trình học cờ/);
      assert.match(html, /href="#chess\/squares"/);
      assert.match(html, /href="#chess\/smother"/);
      continue;
    }
    const html = languageHome(pathway, () => '');
    for (const route of ['curriculum', 'mentor'])
      assert.ok(html.includes('href="#' + route + '/' + track + '"'));
    assert.match(html, /Chương trình học/);
    assert.doesNotMatch(html, /NaN|undefined/);
    assert.doesNotMatch(
      courseTools(track, ['quick', 'zap', '<img onerror>', '<script>']),
      /<img onerror>|<script>/,
    );
  }
  const home = dashboard(pathway, () => '');
  for (const route of ['pet', 'community', 'learn/en', 'learn/zh', 'learn/ja', 'chess'])
    assert.ok(home.includes('href="#' + route + '"'));
  assert.equal((home.match(/<h1>/g) || []).length, 1);
});

test('a direct curriculum link reflects the actual level without changing the account plan', () => {
  saveDoc('plan', p);
  const menu = navigation('curriculum', 'hsk', undefined, '4');
  assert.match(menu.top, /HSK 4/);
  assert.equal(profile().levels.hsk, '2');
  assert.match(navigation('curriculum', 'hsk', undefined, 'invalid').top, /HSK 2/);
  assert.doesNotMatch(navigation('curriculum', 'chess', undefined, 'ch0').top, /HSK/);
});
test('advanced learners retain keyboard access to optional beginner material', () => {
  saveDoc('plan', choose(p, 'jlpt', 'n3'));
  const advanced = languageHome(null, () => '');
  assert.match(advanced, /<details class="foundation-review"><summary>Ôn lại Kana/);
  assert.equal((advanced.match(/class="found-stop"/g) || []).length, 4);
  saveDoc('plan', choose(p, 'jlpt', 'n5'));
  assert.doesNotMatch(
    languageHome(null, () => ''),
    /foundation-review/,
  );
});

test('HSK level changes retain one set of course actions, and chess opens the configured level', () => {
  saveDoc('plan', p);
  for (const html of [languageHome(null, () => ''), hskHome('2')]) {
    assert.equal((html.match(/href="#curriculum\/hsk"/g) || []).length, 1);
    assert.ok(html.indexOf('class="hz-levels"') < html.indexOf('href="#curriculum/hsk"'));
  }
  saveDoc('goals', { chess: { start: 'ch2', minutes: 15 } });
  const chess = schoolHome({ rook: 1 }, { minutes: 15 });
  assert.match(chess, /Tàn cuộc/);
  assert.match(chess, /1\/32 bài/);
  assert.match(chess, /15 phút hôm nay/);
  assert.match(chess, /href="#board"/);
  assert.doesNotMatch(chess, /HSK|JLPT|TOEIC|Aptis/);
});
