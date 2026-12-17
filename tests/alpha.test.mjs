import test from 'node:test';
import assert from 'node:assert/strict';
import { packs } from '../dist/client/packs.mjs';
import {
  newJourney,
  freshRun,
  wrongItems,
  move,
  checkpoint,
  validJourney,
} from '../dist/client/journey.mjs';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';
import { modules } from '../dist/client/modules.mjs';
import { checklist, targetFor } from '../dist/client/targets.mjs';

test('each quick exercise can be completed and replayed, with one vote per item', () => {
  let all = 0;
  for (const [id, pack] of Object.entries(packs)) {
    let run = freshRun(id);
    assert.equal(move(id, run, 'next'), run);
    for (const q of pack.questions) {
      all++;
      assert.ok(q.why && q.text && q.ask);
      if (!q.piece) {
        assert.equal(new Set(q.answers).size, 3);
        assert.ok(q.answers[q.right] && pack.voice);
      }
      assert.equal(move(id, run, 'answer', 'x'), run);
      run = move(id, run, 'answer', q.right);
      assert.equal(move(id, run, 'answer', q.right), run);
      assert.ok(validJourney({ ...newJourney(), runs: { [id]: run } }));
      run = move(id, run, 'next');
    }
    assert.equal(run.best, pack.questions.length);
    assert.deepEqual(wrongItems(id, run), []);
    assert.equal(move(id, run, 'again').at, 0);
    assert.equal(move(id, run, 'wrong'), run);
  }
  assert.equal(all, 104);
});

test('geometry of each chess puzzle allows exactly one capture without jumping blockers', () => {
  const coord = (s) => [s.charCodeAt(0) - 97, Number(s[1])];
  let total = 0;
  for (const id of ['pieces', 'capture'])
    for (const q of packs[id].questions) {
      total++;
      assert.equal(new Set([q.from, q.block, ...q.targets]).size, 5);
      for (const s of [q.from, q.block, ...q.targets]) assert.match(s, /^[a-h][1-8]$/);
      const [x, y] = coord(q.from);
      const ok = q.targets.filter((s) => {
        const [u, v] = coord(s),
          dx = u - x,
          dy = v - y,
          a = Math.abs(dx),
          b = Math.abs(dy);
        if (q.piece === 'N') return a * b === 2;
        if (q.piece === 'P') return a === 1 && dy === 1;
        if (q.piece === 'K')
          return (
            Math.max(a, b) === 1 &&
            !q.targets.some((t) => {
              const [i, j] = coord(t);
              return j === v + 1 && Math.abs(i - u) === 1;
            })
          );
        if (
          (q.piece === 'B' && a !== b) ||
          (q.piece === 'R' && a * b !== 0) ||
          (q.piece === 'Q' && a * b !== 0 && a !== b)
        )
          return false;
        for (let i = 1; i < Math.max(a, b); i++) {
          const next = 'abcdefgh'[x + i * Math.sign(dx)] + (y + i * Math.sign(dy));
          if ([q.block, ...q.targets].includes(next)) return false;
        }
        return true;
      });
      assert.deepEqual(ok, [q.right], q.text + ' ' + q.from);
    }
  assert.equal(total, 11);
});

test('retrying one missed item preserves the full exercise score', () => {
  let r = freshRun('office');
  const next = (answer) => {
    r = move('office', move('office', r, 'answer', answer), 'next');
  };
  for (const [i, q] of packs.office.questions.entries()) next(i === 1 ? 1 : q.right);
  assert.equal(r.best, 4);
  r = move('office', r, 'wrong');
  assert.deepEqual(r.order, [1]);
  next(0);
  assert.equal(r.best, 4);
  assert.deepEqual(wrongItems('office', r), []);
  assert.ok(validJourney({ ...newJourney(), runs: { office: r } }));
});

test('history remains bounded and never accepts an invalid navigation target', () => {
  const point = { track: 'toeic', level: 't0', route: 'word/0', time: 1000 };
  let data = newJourney();
  for (let i = 0; i < 35; i++) data = checkpoint(data, { ...point, route: 'word/' + i });
  assert.equal(data.recent.length, 16);
  data = checkpoint(data, { ...point, route: 'word/22' });
  assert.equal(data.recent[0].route, 'word/22');
  assert.equal(data.recent.filter((x) => x.route === 'word/22').length, 1);
  assert.ok(validJourney(data));
  for (const route of [
    'https://example.org',
    'account',
    'lesson/nope/0',
    'sprint/office',
    'quiz/constructor',
    'learn/ja',
    'home',
  ])
    assert.equal(checkpoint(data, { ...point, route }), data);
  for (const bad of [
    { pins: ['fake'] },
    { pins: ['club', 'club'] },
    { recent: [null] },
    { runs: { pieces: { order: [2, 0], at: 0, votes: [] } } },
    { runs: { tokyo: { order: [1], at: 3, votes: [] } } },
    { runs: { office: { order: [4], at: 1, votes: [9], best: 4 } } },
  ]) {
    assert.equal(validJourney({ ...data, ...bad }), false);
  }
});

test('the three C1 modules support speaking, writing and coached vocabulary practice', () => {
  const units = modules.filter((u) => u.level === 'c1');
  assert.equal(units.length, 3);
  assert.equal(new Set(units.flatMap((u) => u.words.map((w) => w[0]))).size, 15);
  for (const unit of units)
    for (const kind of ['speaking', 'writing', 'vocab']) {
      const task = targetFor(unit.id, kind);
      assert.equal(task.target, 'C1');
      assert.ok(task.prompt && task.goal);
      assert.doesNotMatch(JSON.stringify(checklist(task, unit.source)), /undefined/);
    }
});

function setup(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const origin = 'https://mew.test';
  const request = (who, url, method = 'GET', data, namespace = '', source = origin, env = {}) =>
    handleApi(
      new Request(origin + url, {
        method,
        headers: {
          origin: source,
          'x-mochi-learner': namespace,
          'content-type': 'application/json',
        },
        body: JSON.stringify(data),
      }),
      binding,
      who,
      env,
    );
  const user = async (who) => (await request(who, '/api/me')).json();
  return { request, user, db };
}

test('replaying after login keeps pins, position and answers restricted to their owner', async (t) => {
  const { request, user } = setup(t),
    a = await user('A'),
    b = await user('B');
  const run = move('cafe', freshRun('cafe'), 'answer', 1);
  const step = { track: 'hsk', level: '1', time: 42, route: 'sprint/cafe' };
  const data = checkpoint({ ...newJourney(), pins: ['cafe'], runs: { cafe: run } }, step);
  const put = (person, ns, data, rev = 0) =>
    request(person, '/api/progress/journey', 'PUT', { revision: rev, data }, ns);
  assert.equal((await put('B', a.namespace, data)).status, 403);
  assert.equal((await put('A', a.namespace, data)).status, 200);
  assert.equal((await put('A', a.namespace, data)).status, 200);
  assert.equal((await put('A', a.namespace, newJourney())).status, 409);
  assert.equal((await put('B', b.namespace, { ...data, pins: ['../../bad'] })).status, 400);
  assert.deepEqual((await user('A')).docs.journey.data, data);
  assert.deepEqual((await user('B')).docs, {});
});

test('a partially answered lesson is saved as a draft, never as a graded test', async (t) => {
  const { user, request } = setup(t),
    me = await user('A');
  const put = (pending) =>
    request(
      'A',
      '/api/progress/languages',
      'PUT',
      { revision: 0, data: { c11: { pending } } },
      me.namespace,
    );
  for (const bad of [
    [1, 2],
    [-1, 1, 1, 1, 1, 1, null],
    [0, 1, 0, 2, '0', 0, 0],
  ])
    assert.equal((await put(bad)).status, 400);
  const draft = [1, null, null, 2, 0, null, null];
  assert.equal((await put(draft)).status, 200);
  assert.deepEqual((await user('A')).docs.languages.data.c11, { pending: draft });
});

test('reports are opt-in, per-account, idempotent and reject incomplete content', async (t) => {
  const { user, request } = setup(t),
    a = await user('A'),
    b = await user('B');
  const report = { ticket: crypto.randomUUID(), category: 'bug', content: 'Màn hình luyện tập' };
  const post = (r, id = 'A', ns = a.namespace, origin) =>
    request(id, '/api/reports', 'POST', r, ns, origin);
  const list = (id, ns) => request(id, '/api/reports', 'GET', undefined, ns);
  assert.equal((await post(report, null)).status, 401);
  assert.equal((await post(report, 'B')).status, 403);
  assert.equal((await list('B', a.namespace)).status, 403);
  assert.equal((await post(report, 'A', a.namespace, 'https://other.example')).status, 403);
  for (const bad of [
    { content: '   ' },
    { category: 'other' },
    { elapsed_ms: -1 },
    { elapsed_ms: 1.2 },
    { extra: 'no' },
  ])
    assert.equal((await post({ ...report, ...bad })).status, 400);
  assert.equal((await post(report)).status, 201);
  assert.equal((await post(report)).status, 200);
  assert.equal((await post({ ...report, content: 'Thay nội dung' })).status, 409);
  const rows = (await (await list('A', a.namespace)).json()).reports;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].elapsed_ms, null);
  assert.equal(rows[0].learner_id, undefined);
  assert.deepEqual((await (await list('B', b.namespace)).json()).reports, []);
  for (let i = 0; i < 19; i++)
    assert.equal(
      (await post({ ...report, ticket: crypto.randomUUID(), elapsed_ms: 532 })).status,
      201,
    );
  assert.equal((await post({ ...report, ticket: crypto.randomUUID() })).status, 429);
  assert.equal((await (await list('A', a.namespace)).json()).reports.length, 10);
});

test('Free AI is disabled without credentials and defaults to three requests per day with a configured mock', async (t) => {
  const { request, user } = setup(t),
    me = await user('A');
  const sub = {
    kind: 'writing',
    unit: 'c11',
    text: 'Although the cause is uncertain, we could test this.',
    consent: true,
  };
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    ++calls;
    const data = {
      criteria: Array.from({ length: 4 }, () => ({
        points: 4,
        evidence: 'Test',
        advice: 'Try again',
      })),
      revision: 'Example',
      next: 'Test',
    };
    return Response.json({ choices: [{ message: { content: JSON.stringify(data) } }] });
  });
  async function send(env) {
    const res = await request('A', '/api/grade/ai', 'POST', sub, me.namespace, undefined, env);
    return res.status;
  }
  assert.equal(await send({}), 503);
  for (let i = 0; i < 3; i++) assert.equal(await send({ OPENAI_API_KEY: 'mock' }), 200);
  assert.equal(await send({ OPENAI_API_KEY: 'mock' }), 429);
  assert.equal(calls, 3);
});
