import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  curricula,
  validCurriculum,
  mergeCurriculum,
  passScore,
  scoreSize,
  levelStatus,
  beginRound,
  remainingSet,
  submitAnswer,
  nextQuestion,
} from '../dist/client/features/curriculum/curriculum-model.mjs';
import { lessons, companions } from '../dist/client/features/curriculum/curriculum-lessons.mjs';
import { stages } from '../dist/client/goals-model.mjs';
import { stories } from '../dist/client/features/stories/story-content.mjs';
import { chapters } from '../dist/client/phrases.mjs';
import { packs } from '../dist/client/packs.mjs';
import { code, legal, check, play } from '../dist/client/chess-engine.mjs';

test('25 stable levels each have objectives, prerequisites, 6 explained exercises and a transfer task', () => {
  const prompts = new Set();
  for (const [track, ids] of Object.entries(curricula)) {
    assert.deepEqual(
      ids,
      stages(track).map((x) => x.id),
    );
    for (const level of ids) {
      const l = lessons[level];
      assert.equal(l.track, track);
      for (const k of ['ready', 'goal', 'phrase', 'meaning', 'title', 'create'])
        assert.ok(l[k]?.trim(), level + ' ' + k);
      if (track === 'hsk' || track === 'jlpt') assert.ok(l.reading);
      assert.equal(l.questions.length, scoreSize);
      const types = l.questions.map((q) => q.kind);
      assert.deepEqual(
        types,
        track === 'chess'
          ? Array(6).fill('board')
          : ['listen', 'pick', 'pick', 'order', 'pick', 'listen'],
      );
      if (track !== 'chess') assert.ok(l.questions[1].source.includes('___'));
      for (const q of l.questions) {
        assert.ok(q.ask && q.why?.length > 15 && q.skill, level + ' ' + q.ask);
        const signature = q.position?.board.join('') || q.source || q.ask;
        assert.ok(!prompts.has(signature), 'Duplicate ' + signature);
        prompts.add(signature);
        assert.equal(q.options.length, q.kind === 'order' ? 4 : 3);
        assert.equal(new Set(q.options.map((o) => o.trim())).size, q.options.length);
        assert.ok(q.options.every((o) => o.length));
      }
    }
  }
  assert.equal(Object.keys(lessons).length, 25);
  assert.equal(prompts.size, 150);
});

test('every companion link targets a matching course, pack, skill or chapter', () => {
  for (const lesson of Object.values(lessons)) {
    const { track, level } = lesson;
    for (const [path, name] of companions(lesson)) {
      assert.ok(name && path.startsWith('#'));
      const [page, id, param] = path.slice(1).split('/');
      if (page === 'sprint') {
        assert.equal(packs[id].track, track);
        if (track !== 'chess') assert.equal(packs[id].level, level);
      } else if (page === 'stories') {
        assert.equal(id, track);
        assert.equal(stories[param].level, level);
      } else if (page === 'sentences') {
        assert.equal(chapters[id].track, track);
        assert.equal(id, level);
        assert.ok(chapters[id].items[Number(param)]);
      } else
        assert.ok(
          {
            chess: ['#endgame/chess', '#board'],
            aptis: ['#keys/order/1'],
            toeic: ['#exams/parts'],
          }[track]?.includes(path),
          path,
        );
    }
  }
});

test('all diagrams start outside check, ch0 has one legal option, ch1 moves are legal, ch2 has one forced mate', () => {
  for (const level of curricula.chess)
    for (const { moves, position: s } of lessons[level].questions) {
      assert.equal(check(s) || check(s, -1), false);
      const all = legal(s);
      const options = moves.map((k) => all.find((m) => code(m) === k)).filter(Boolean);
      assert.deepEqual(options.map(code), level === 'ch0' ? [moves[0]] : moves);
      if (level === 'ch2') {
        const mates = all.filter((m) => {
          const next = play(s, m);
          return check(next) && legal(next).length === 0;
        });
        assert.deepEqual(mates.map(code), [moves[0]]);
      }
    }
});

const answer = (level, i, good = true) =>
  lessons[level].questions[i].kind === 'order'
    ? good
      ? [0, 1, 2, 3]
      : [0, 3, 2, 1]
    : good
      ? 0
      : 2;
function run(level, row, wrong = [], review = false) {
  let r = beginRound(row, review);
  assert.equal(r.run.review, review);
  const order = remainingSet(r);
  for (const i of order) {
    assert.ok(validCurriculum({ [level]: r }));
    const checked = submitAnswer(level, r, answer(level, i, !wrong.includes(i)));
    assert.ok(validCurriculum({ [level]: checked }));
    assert.equal(levelStatus(checked), 'resume');
    assert.equal(submitAnswer(level, checked, 0), checked);
    r = nextQuestion(structuredClone(checked));
  }
  assert.ok(validCurriculum({ [level]: r }));
  return r;
}
test('reviews target actual missed prompts and never rewrite full scores or credit retries', () => {
  const d = {};
  for (const id of Object.keys(lessons)) {
    let r = run(id, null, [1, 3, 5]);
    assert.equal(r.last, 3);
    assert.equal(levelStatus(r), 'review');
    r = run(id, r, [3], true);
    assert.deepEqual(r.wrong, [3]);
    r = run(id, r, [], true);
    assert.equal(levelStatus(r), 'practice');
    assert.equal(r.last, 3);
    assert.equal(r.attempts, 1);
    assert.equal(beginRound(r, true), r);
    r = run(id, r, [0]);
    assert.equal(r.best, passScore);
    assert.equal(levelStatus(r), 'review');
    r = run(id, r, [], true);
    assert.equal(levelStatus(r), 'complete');
    r = run(id, r, []);
    assert.equal(r.best, scoreSize);
    d[id] = r;
  }
  assert.ok(validCurriculum(d));
  assert.ok(Buffer.byteLength(JSON.stringify(d)) < 26000);
});

test('schema rejects unknown levels, invalid ordinals, invalid runs, arbitrary strings and repeated order fragments', () => {
  const row = beginRound(null);
  const bad = [
    null,
    [],
    { constructor: row },
    { ch3: row },
    { a1: { ...row, notes: 'x' } },
    { a1: { ...row, best: 10 } },
    { a1: { ...row, attempts: 1, wrong: [0, 0] } },
    { a1: { ...row, wrong: [1] } },
    { a1: { ...row, at: NaN } },
  ];
  for (const patch of [
    { review: true },
    { checked: true },
    { answers: ['a'] },
    { answers: [3] },
    { answers: [0, 0, 0, [0, 1, 2, 2]] },
    { answers: [0, 0, 0, 1] },
    { answers: [0, 0, 0, [0, 1, 2, 3], 0, 1] },
  ]) {
    bad.push({ a1: { ...row, run: { ...row.run, ...patch } } });
  }
  bad.forEach((data) => assert.equal(validCurriculum(data), false, JSON.stringify(data)));
  assert.equal(submitAnswer('a1', row, '0'), row);
  assert.equal(nextQuestion(row), row);
});

test('transfers keep a newer draft, previous best, and unrelated tracks', () => {
  const a = run('a2', null, []),
    b = beginRound(null, false, a.at + 100);
  const result = mergeCurriculum({ a2: a, t0: a }, { a2: b, n2: b });
  assert.ok(validCurriculum(result));
  assert.equal(result.a2.best, 6);
  assert.deepEqual(result.a2.run, b.run);
  assert.deepEqual(result.t0, a);
  assert.deepEqual(result.n2, b);
});

test('guest UI renders isolated courses, resumes, scores, reviews and logs only at completion', async () => {
  globalThis.window = { addEventListener() {} };
  globalThis.document = {
    addEventListener() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  };
  const { mountCurriculum } = await import('../dist/client/features/curriculum/curriculum.js');
  const { readDoc } = await import('../dist/client/features/account/account.js');
  const root = {
    querySelector() {
      return null;
    },
  };
  const click = (cu, id) => root.onclick({ target: { closest: () => ({ dataset: { cu, id } }) } });
  const events = [];
  for (const lesson of Object.values(lessons)) {
    const { track, level } = lesson,
      prior = events.length;
    const mount = () => mountCurriculum(root, ['curriculum', track, level], (e) => events.push(e));
    mount();
    const html = root.innerHTML;
    assert.ok(html.includes('#workshop/' + track + '/' + level));
    for (const other of Object.keys(curricula))
      if (track !== other) assert.ok(!html.includes('#curriculum/' + other + '/'));
    click('go');
    if (track !== 'chess') {
      const locale = { hsk: 'zh-CN', jlpt: 'ja-JP', toeic: 'en-US', aptis: 'en-GB' }[track];
      assert.ok(
        root.innerHTML.includes(`data-voice="${locale}"`) &&
          root.innerHTML.includes('data-slow="true"'),
      );
    } else assert.ok(root.innerHTML.includes('mini-board'));
    click('back');
    assert.match(root.innerHTML, /Học tiếp/);
    click('go');
    for (const [i, q] of lesson.questions.entries()) {
      if (q.kind === 'order') {
        click('add', '2');
        click('drop', '2');
        for (let n = 0; n < 4; n++) click('add', String(n));
        click('check');
      } else click('pick', i === 0 ? '2' : '0');
      const before = root.innerHTML;
      mount();
      assert.equal(root.innerHTML, before);
      assert.match(before, /cu-feedback/);
      assert.equal(events.length, prior);
      click('next');
    }
    assert.equal(events.at(-1), 'curriculum-' + track + '-' + level);
    assert.ok(root.innerHTML.includes('Sửa 1 câu sai'));
    click('review');
    click('pick', '0');
    click('next');
    assert.equal(events.at(-1), 'curriculum-review-' + track + '-' + level);
    assert.equal(levelStatus(readDoc('curriculum')[level]), 'complete');
  }
  assert.equal(events.length, 50);
  mountCurriculum(root, ['curriculum', 'constructor', 'x']);
  assert.match(root.innerHTML, /#home/);
});
