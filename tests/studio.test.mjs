import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  legal,
  check,
  play,
  replay,
  ending,
  code,
  recommend,
  validGame,
} from '../dist/client/chess-engine.mjs';
import { courses, planFor, choose } from '../dist/client/course.mjs';
import { packs } from '../dist/client/packs.mjs';
import {
  dailyPlan,
  markDay,
  validMemory,
  emptyMemory,
} from '../dist/client/features/mentor/mentor-model.mjs';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';

const perft = (s, d) => (d === 0 ? 1 : legal(s).reduce((n, m) => n + perft(play(s, m), d - 1), 0));
test('standard chess position has the expected legal move counts and both bots make legal moves', () => {
  const s = initial();
  assert.deepEqual(
    [1, 2, 3].map((d) => perft(s, d)),
    [20, 400, 8902],
  );
  for (const level of ['easy', 'coach'])
    assert.ok(
      legal(s)
        .map(code)
        .includes(code(recommend(s, level, () => 0.5))),
    );
  assert.deepEqual(s, initial());
  assert.equal(replay(['e2e5']), null);
  assert.equal(replay(['f2f3', 'e7e5', 'g2g4', 'd8h4', 'b1c3']), null);
});
test('castling, en passant and promotion work and a pinned piece cannot expose its king', () => {
  const castle = replay(['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6', 'e1g1']);
  assert.equal(castle.s.board.slice(60).join(''), '.RK.');
  const ep = replay(['e2e4', 'a7a6', 'e4e5', 'd7d5', 'e5d6']);
  assert.equal(ep.s.board[27], '.');
  assert.equal(ep.s.board[19], 'P');
  assert.equal(replay(['e2e4', 'a7a6', 'e4e5', 'd7d5', 'g1f3', 'b7b6', 'e5d6']), null);
  const s = initial();
  s.board.fill('.');
  s.rights = '';
  s.board[4] = 'k';
  s.board[60] = 'K';
  s.board[8] = 'P';
  assert.deepEqual(legal(s, 8).map(code).sort(), ['a7a8b', 'a7a8n', 'a7a8q', 'a7a8r']);
  s.board[0] = 'k';
  s.board[4] = 'r';
  s.board[52] = 'R';
  assert.ok(!legal(s, 52).map(code).includes('e2d2'));
});
test('chess replay ends at checkmate or an automatic draw, including persisted games', () => {
  const mate = replay(['f2f3', 'e7e5', 'g2g4', 'd8h4']);
  assert.ok(check(mate.s));
  assert.match(ending(mate.s), /Đen thắng do chiếu hết/);
  assert.equal(recommend(mate.s), null);
  const cycle = ['g1f3', 'g8f6', 'f3g1', 'f6g8'],
    moves = [...cycle, ...cycle];
  const game = { moves, mode: 'duo', updated: 100 };
  const draw = replay(moves);
  assert.equal(draw.repeats, 3);
  assert.match(ending(draw.s, draw.repeats), /lặp thế/);
  assert.ok(validGame(game));
  assert.equal(validGame({ ...game, moves: [...moves, 'e2e4'] }), false);
  assert.equal(validGame({ ...game, moves: [null] }), false);
  assert.equal(validGame({ ...game, board: [] }), false);
});
const day = '2026-12-16';
test('each language level has a distinct quick lesson and three time-budgeted tasks', () => {
  const ids = new Set();
  for (const [track, c] of Object.entries(courses))
    for (const { id } of c.levels) {
      for (const minutes of [15, 30, 45]) {
        const p = choose(planFor({ minutes }), track, id);
        const plan = dailyPlan(track, p, {}, day);
        assert.equal(packs[plan.id].track, track);
        assert.equal(packs[plan.id].level, id);
        ids.add(plan.id);
        assert.equal(
          plan.tasks.reduce((sum, v) => sum + v.minutes, 0),
          minutes,
        );
        assert.equal(new Set(plan.tasks.map((v) => v.url)).size, 3);
        assert.ok(plan.tasks.every((v) => !v.url.includes('undefined')));
      }
    }
  assert.equal(ids.size, 22);
  assert.equal(
    [...ids].reduce((s, id) => s + packs[id].questions.length, 0),
    93,
  );
});
test('mentor matches A2 speaking, flags a weak quiz, and uses the actual exercise order for mistakes', () => {
  const p = choose(planFor(), 'aptis', 'a2'),
    docs = { mentor: { aptis: { ...emptyMemory(), focus: 'speaking' } } };
  let a = dailyPlan('aptis', p, docs, day);
  assert.match(a.tasks[0].url, /^coach\/a21\/speaking$/);
  assert.match(a.advice, /20–30/);
  const weak = dailyPlan('aptis', p, { languages: { a21: { best: 3 } } }, day);
  assert.equal(weak.tasks[0].url, 'quiz/a21');
  const run = { order: [2, 0], votes: [(packs.meet.questions[2].right + 1) % 3] };
  a = dailyPlan('aptis', p, { journey: { runs: { meet: run } } }, day);
  assert.equal(a.attempted, 1);
  assert.deepEqual(a.lastError, { id: 'meet', idx: 2 });
  assert.equal(a.tasks[0].url, 'sprint/meet');
  assert.equal(
    dailyPlan('aptis', choose(p, 'aptis', 'a1'), { journey: { runs: { meet: run } } }, day).missed,
    0,
  );
  assert.equal(
    dailyPlan('chess', p, { mentor: { chess: { ...emptyMemory(), focus: 'play' } } }, day).tasks[0]
      .url,
    'board',
  );
});
test('daily tasks toggle independently and only 31 days of mentor ticks are kept', () => {
  let m = emptyMemory();
  for (let i = 0; i < 35; i++)
    m = markDay(m, new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10), 'sprint/office');
  assert.equal(Object.keys(m.days).length, 31);
  assert.equal(m.days['2026-10-01'], undefined);
  m = markDay(m, day, 'sprint/office');
  assert.ok(validMemory({ toeic: m }));
  assert.equal(dailyPlan('toeic', planFor(), { mentor: { toeic: m } }, day).tasks[0].checked, true);
  assert.equal(markDay(m, day, 'sprint/office').days[day], undefined);
  assert.ok(!validMemory({ toeic: { ...m, note: 'x'.repeat(181) } }));
  assert.ok(!validMemory({ chess: { ...m, focus: 'vocab' } }));
  assert.ok(!validMemory({ toeic: { ...m, days: { [day]: ['https://other.invalid/'] } } }));
});

async function fixture(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const origin = 'https://mew.test';
  const request = (who, path, ns, data, env = {}, source = origin) =>
    handleApi(
      new Request(origin + '/api/' + path, {
        method: data === undefined ? 'GET' : path.startsWith('progress/') ? 'PUT' : 'POST',
        headers: {
          origin: source,
          'x-mochi-learner': ns || '',
          'content-type': 'application/json',
        },
        body: JSON.stringify(data),
      }),
      binding,
      who,
      env,
    );
  const user = async (who) => (await request(who, 'me')).json();
  const { namespace: a } = await user('A'),
    { namespace: b } = await user('B');
  return { request, user, a, b };
}
const payload = {
  consent: true,
  track: 'aptis',
  level: 'a2',
  focus: 'speaking',
  question: 'Cho mình một ví dụ.',
  example: { id: 'meet', index: 0 },
};
const privateNote = { aptis: { ...emptyMemory(), note: 'local-private-memo' } };
test('overview and progress are scoped to a learner, and only a server-designated admin sees totals', async (t) => {
  const { request, user, a, b } = await fixture(t),
    env = { MEW_ADMIN_NAMESPACE: a };
  assert.equal((await request(null, 'account/overview', a)).status, 401);
  assert.equal((await request('B', 'account/overview', a)).status, 403);
  assert.equal((await request('A', 'admin/overview', a)).status, 403);
  assert.equal((await request('B', 'admin/overview', a, undefined, env)).status, 403);
  assert.equal((await request('B', 'admin/overview', b, undefined, env)).status, 403);
  const put = (kind, data) => request('A', 'progress/' + kind, a, { revision: 0, data });
  assert.equal((await put('mentor', { admin: true })).status, 400);
  assert.equal((await put('mentor', privateNote)).status, 200);
  const game = { moves: ['e2e4'], mode: 'easy', updated: 12 };
  assert.equal((await put('chess', { ...game, moves: ['e2e6'] })).status, 400);
  assert.equal((await put('chess', game)).status, 200);
  assert.deepEqual((await user('A')).docs.chess.data, game);
  assert.deepEqual((await user('B')).docs, {});
  const overview = async (who, ns) =>
    (await request(who, 'account/overview', ns, undefined, env)).json();
  const mine = await overview('A', a);
  assert.ok(mine.admin && mine.bytes > 0 && mine.updated);
  assert.equal(mine.groups, 2);
  assert.equal((await overview('B', b)).bytes, 0);
  const admin = await (await request('A', 'admin/overview', a, undefined, env)).json();
  assert.deepEqual(admin, {
    learners: 2,
    active: 1,
    reports: 0,
    calls: 0,
    backups: 0,
    rooms: 0,
    plans: 0,
    games: 0,
    global: 100,
    ai: false,
  });
});
test('AI requires account, origin, consent, valid lesson and narrow optional context', async (t) => {
  const { request, a, b } = await fixture(t),
    env = { OPENAI_API_KEY: 'mock' };
  assert.equal((await request('A', 'mentor', a, payload)).status, 503);
  assert.equal((await request(null, 'mentor', a, payload, env)).status, 401);
  assert.equal((await request('A', 'mentor', b, payload, env)).status, 403);
  assert.equal((await request('A', 'mentor', a, payload, env, 'https://example.org')).status, 403);
  t.mock.method(globalThis, 'fetch', async () => assert.fail('no request should be sent'));
  for (const changes of [
    { consent: false },
    { level: 'b2' },
    { level: 'c2' },
    { focus: 'play' },
    { question: ' ' },
    { question: 'x'.repeat(601) },
    { example: { id: 'meet', index: 42 } },
    { stats: { attempted: 1, missed: 2 } },
    { note: 'secret' },
  ]) {
    assert.equal((await request('A', 'mentor', a, { ...payload, ...changes }, env)).status, 400);
  }
});
test('mocked AI receives verified material without learner notes and shares grading limits', async (t) => {
  const { request, a, b } = await fixture(t),
    env = { OPENAI_API_KEY: 'mock', MEW_AI_PER_DAY: 1, MEW_AI_TOTAL_PER_DAY: 2 };
  await request('A', 'progress/mentor', a, { revision: 0, data: privateNote });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
    calls.push(JSON.parse(body));
    return Response.json({ choices: [{ message: { content: 'Gợi ý A2.' } }] });
  });
  const send = (who, ns) =>
    request(who, 'mentor', ns, { ...payload, stats: { attempted: 2, missed: 1 } }, env);
  assert.deepEqual(await (await send('A', a)).json(), { answer: 'Gợi ý A2.' });
  assert.equal(calls[0].store, false);
  assert.ok(calls[0].messages[0].content.includes(packs.meet.questions[0].why));
  assert.ok(!JSON.stringify(calls).includes('local-private-memo'));
  const grade = {
    unit: 'a21',
    kind: 'writing',
    text: 'Can we meet at the library on Tuesday?',
    consent: true,
  };
  assert.equal((await request('A', 'grade/ai', a, grade, env)).status, 429);
  assert.equal((await send('A', a)).status, 429);
  assert.equal((await send('B', b)).status, 200);
  assert.equal(calls.length, 2);
  const info = await (await request('A', 'account/overview', a, undefined, env)).json();
  assert.deepEqual(info.ai, { enabled: true, limit: 1, used: 1, remaining: 0 });
});
