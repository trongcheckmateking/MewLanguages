import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import { delta } from '../server/rooms.mjs';
const origin = 'https://mew.test';
async function fixture(t, track = 'chess') {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const names = {};
  for (const u of ['a', 'b', 'c']) {
    const r = await handleApi(new Request(origin + '/api/me'), binding, u);
    names[u] = (await r.json()).namespace;
  }
  function send(who, payload, settings = {}) {
    const { ns = names[who] || '', source = origin, path = 'rooms', env = {} } = settings;
    return handleApi(
      new Request(origin + '/api/' + path, {
        method: 'POST',
        headers: { 'x-mochi-learner': ns, origin: source, 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      }),
      binding,
      who,
      env,
    );
  }
  let token;
  const request = (who, action, data = {}, settings) =>
    send(who, { action, track, token, ...data }, settings);
  const ok = async (...args) => {
    const r = await request(...args);
    assert.ok(r.ok, JSON.stringify(args) + ' ' + r.status);
    const result = await r.json();
    assert.ok(!Object.values(names).some((ns) => JSON.stringify(result).includes(ns)));
    if (args[1] === 'create') token = result.token;
    return result;
  };
  return { request, ok, db, send, names };
}
test('private rooms reject guests without login, changed accounts, other tracks and a third learner', async (t) => {
  const { request, ok, db, names } = await fixture(t);
  assert.equal((await request(null, 'create')).status, 401);
  assert.equal((await request('a', 'create', {}, { ns: names.b })).status, 403);
  assert.equal((await request('b', 'create', {}, { source: 'https://other.test' })).status, 403);
  const host = await ok('a', 'create');
  assert.equal(host.paired, false);
  assert.equal((await request('b', 'poll')).status, 404);
  assert.equal((await request('b', 'join', { track: 'hsk' })).status, 404);
  const join = await Promise.all([request('b', 'join'), request('c', 'join')]);
  assert.deepEqual(join.map((r) => r.status).sort(), [200, 404]);
  const other = join[0].ok ? 'c' : 'b';
  assert.equal((await ok(other, 'list')).recent.length, 0);
  assert.equal((await request(other, 'poll')).status, 404);
  db.exec('UPDATE study_rooms SET expires=0');
  assert.equal((await request('a', 'poll')).status, 404);
  await ok('a', 'create');
  assert.equal(db.prepare('SELECT count(*) AS n FROM study_rooms').get().n, 1);
});
test('server validates chess turns, checks revision and settles a mate exactly once', async (t) => {
  const { request, ok, db } = await fixture(t);
  await ok('a', 'create');
  await ok('b', 'join');
  assert.equal((await request('b', 'move', { revision: 1, move: 'f2f3' })).status, 400);
  assert.equal((await request('a', 'move', { revision: 1, move: 'e1e4' })).status, 400);
  await ok('a', 'move', { revision: 1, move: 'f2f3' });
  assert.equal((await request('a', 'move', { revision: 1, move: 'f2f3' })).status, 409);
  await ok('b', 'move', { revision: 2, move: 'e7e5' });
  await ok('a', 'move', { revision: 3, move: 'g2g4' });
  const mate = () => request('b', 'move', { revision: 4, move: 'd8h4' });
  assert.deepEqual((await Promise.all([mate(), mate()])).map((r) => r.status).sort(), [200, 409]);
  const white = await ok('a', 'poll'),
    black = await ok('b', 'poll');
  assert.match(black.end, /Đen thắng/);
  assert.equal(black.points, 1012);
  assert.equal(white.points, 988);
  assert.equal((await request('a', 'resign', { revision: 5 })).status, 409);
  assert.equal(db.prepare('SELECT count(*) AS n FROM chess_results').get().n, 1);
  assert.equal(delta(1000, 1000, 0.5), 0);
  assert.ok(delta(900, 1200, 1) > delta(1200, 900, 1));
});
test('quiz progress is private until both participants submit, with no answers in the initial response', async (t) => {
  const { request, ok } = await fixture(t, 'aptis');
  await ok('a', 'create');
  const r = await ok('b', 'join');
  assert.equal(r.question.right, undefined);
  assert.equal(r.review, undefined);
  assert.equal((await request('b', 'answer', { index: 0, answer: 8 })).status, 400);
  for (let i = 0; i < 6; i++) await ok('a', 'answer', { index: i, answer: 0 });
  const waiting = await ok('a', 'poll');
  assert.equal(waiting.scores, undefined);
  assert.equal((await request('a', 'answer', { index: 5, answer: 0 })).status, 400);
  for (let i = 0; i < 6; i++) await ok('b', 'answer', { index: i, answer: 0 });
  const done = await ok('a', 'poll');
  assert.ok(done.end);
  assert.equal(done.scores[0], done.scores[1]);
  assert.equal(done.review.length, 6);
  assert.ok(done.review.every((q) => q.correct && q.why));
});
test('room creation bounded per learner', async (t) => {
  const { ok, request } = await fixture(t, 'jlpt');
  for (let i = 0; i < 12; i++) await ok('a', 'create');
  assert.equal((await request('a', 'create')).status, 429);
  assert.equal((await request('b', 'create')).status, 201);
});
test('dialogue AI checks consent and scene, then uses verified prompt and shared quota', async (t) => {
  const { send } = await fixture(t);
  const env = { OPENAI_API_KEY: 'mock', MEW_AI_PER_DAY: 2 };
  const mentor = (body) => send('a', body, { path: 'mentor', env }),
    grade = (body) => send('a', body, { path: 'grade/ai', env });
  const payload = {
    consent: true,
    track: 'aptis',
    level: 'a2',
    focus: 'speaking',
    question: 'Coffee please.',
    role: { scene: 'cafe', step: 0 },
  };
  const writing = {
    consent: true,
    kind: 'writing',
    level: 'a2',
    scene: 'meet',
    step: 0,
    text: 'I have a call.',
  };
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    const req = JSON.parse(body);
    calls.push(req);
    const content = req.response_format
      ? JSON.stringify({
          criteria: Array(4).fill({ points: 5, evidence: 'ok', advice: 'ok' }),
          revision: 'Good',
          next: 'Ask a question',
        })
      : 'Coffee or tea?';
    return Response.json({ choices: [{ message: { content } }] });
  });
  assert.equal((await mentor({ ...payload, consent: false })).status, 400);
  assert.equal((await grade({ ...writing, step: 6 })).status, 400);
  assert.equal((await grade({ ...writing, scene: 'other' })).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await mentor(payload)).status, 200);
  assert.match(calls[0].messages[0].content, /What would you like to drink/);
  assert.equal((await (await grade(writing)).json()).score, 100);
  assert.match(calls[1].messages[0].content, /Monday morning/);
  assert.equal((await grade(writing)).status, 429);
});
