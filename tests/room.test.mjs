import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters } from '../dist/client/phrases.mjs';
import { courses, choose, planFor } from '../dist/client/course.mjs';
import { dailyPlan } from '../dist/client/features/mentor/mentor-model.mjs';
import {
  firstDiff,
  correct,
  shuffle,
  reviewCard,
  sessionInfo,
  submitOrder,
  validSentences,
  mergeSentences,
  freshSet,
} from '../dist/client/sentence-model.mjs';
import { checkpoint, newJourney, validJourney } from '../dist/client/journey.mjs';
import { replay, validGame } from '../dist/client/chess-engine.mjs';
import { openings, botTurn, undoGame, findOpening } from '../dist/client/openings.mjs';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';

const good = [0, 1, 2, 3],
  bad = [0, 2, 1, 3],
  today = '2026-12-16';
test('all 22 chapters have original sentence sets, matching language, model, translations and reading aids', () => {
  const texts = new Set(),
    levels = new Set();
  for (const [track, c] of Object.entries(courses))
    for (const { id } of c.levels) {
      const x = chapters[id];
      assert.equal(x.track, track);
      assert.equal(x.items.length, 4);
      levels.add(id);
      for (const q of x.items) {
        texts.add(q.text);
        assert.ok(q.parts.every((v) => v.trim()) && q.why && q.word.includes(' · ') && q.vi);
        assert.equal(new Set(q.parts).size, 4, q.text);
        assert.equal(q.parts.length, 4);
        if (['hsk', 'jlpt'].includes(track)) assert.ok(q.reading);
        assert.equal(q.text, q.parts.join(['hsk', 'jlpt'].includes(track) ? '' : ' '));
      }
    }
  assert.deepEqual(levels, new Set(Object.keys(chapters)));
  assert.equal(texts.size, 88);
});
test('all tile shuffles are nontrivial permutations and mismatches point at the first divergent part', () => {
  for (const value of [0, 0.1, 0.4, 0.75, 0.9999]) {
    const ids = shuffle(4, () => value);
    assert.deepEqual([...ids].sort(), good);
    assert.ok(!correct(ids));
  }
  assert.equal(firstDiff(bad), 1);
  assert.equal(firstDiff(good), -1);
});
test('independent recall advances once per due day and hints bring a card back for immediate review', () => {
  let c = reviewCard(null, good, false, today);
  assert.equal(c.due, '2026-12-17');
  c = reviewCard(c, good, false, today);
  assert.equal(c.stage, 1);
  for (const due of ['2026-12-20', '2026-12-27', '2027-01-10', '2027-01-24']) {
    c = reviewCard(c, good, false, c.due);
    assert.equal(c.due, due);
  }
  assert.equal(reviewCard(c, good, true, '2027-01-24').stage, 0);
  assert.equal(reviewCard(c, bad, false, '2027-01-24').due, '2027-01-24');
});
test('test resumes at first unanswered question, rejects hint and duplicate submissions, and keeps the original score after training', () => {
  let g = freshSet();
  for (let i = 0; i < 4; i++) {
    const old = g;
    assert.equal(submitOrder(old, 'a2', i, good, true, true, today), old);
    g = submitOrder(g, 'a2', i, i === 1 ? bad : good, false, true, today);
    assert.equal(submitOrder(g, 'a2', i, good, false, true, today), g);
    assert.equal(sessionInfo('a2', g, today).pending, i + 1);
    assert.equal(sessionInfo('a2', g, today).exam, i === 3 ? 'result' : 'resume');
  }
  assert.equal(sessionInfo('a2', g, today).score, 3);
  assert.deepEqual(sessionInfo('a2', g, today).due, [1]);
  const p = choose(planFor(), 'aptis', 'a2');
  assert.equal(
    dailyPlan('aptis', p, { sentences: { a2: g } }, today).tasks[0].url,
    'sentences/a2/1',
  );
  g = submitOrder(g, 'a2', 1, good, false, false, today);
  assert.equal(sessionInfo('a2', g, today).score, 3);
  assert.deepEqual(sessionInfo('a2', g, today).due, []);
  assert.ok(validSentences({ a2: g }));
});
test('invalid lesson IDs, duplicate tile IDs and unsupported payloads are rejected', () => {
  const card = reviewCard(null, good, false, today);
  for (const edit of [
    { choice: [1, 1, 1, 1] },
    { choice: bad },
    { stage: 6 },
    { due: 'today' },
    { due: '2026-02-30' },
    { extra: 'not allowed' },
  ]) {
    assert.equal(validSentences({ a2: { cards: { 0: { ...card, ...edit } }, exam: null } }), false);
  }
  assert.equal(validSentences({ n6: freshSet() }), false);
  assert.equal(
    validSentences({ a2: { cards: {}, exam: { orders: [[1, 0, 3, 6]], at: 9 } } }),
    false,
  );
  const j = newJourney(),
    step = { track: 'aptis', level: 'a2', route: 'sentences/a2/test', time: 10 };
  assert.equal(checkpoint(j, { ...step, level: 'a1' }), j);
  assert.equal(checkpoint(j, { ...step, route: 'sentences/a2/99' }), j);
  assert.ok(validJourney(checkpoint(j, step)));
});
test('sentence progress transfer uses the more recent result per card and keeps the current test on ties', () => {
  const a = submitOrder(freshSet(), 'n3', 0, good, false, true, today, 40);
  let b = submitOrder(freshSet(), 'n3', 0, bad, false, true, today, 25);
  b = submitOrder(b, 'n3', 1, bad, false, false, today, 50);
  const merged = mergeSentences({ n3: a }, { n3: b });
  assert.deepEqual(merged.n3.exam, a.exam);
  assert.deepEqual(merged.n3.cards, { 0: a.cards[0], 1: b.cards[1] });
  assert.ok(validSentences(merged));
});
test('all twelve annotated openings replay legally without modifying the saved game', () => {
  assert.equal(Object.keys(openings).length, 12);
  for (const l of Object.values(openings)) {
    const original = [...l.moves];
    assert.equal(l.notes.length, l.moves.length);
    for (let i = 0; i <= l.moves.length; i++)
      assert.equal(replay(l.moves.slice(0, i)).history.length, i);
    assert.equal(findOpening(l.moves), l.title);
    assert.deepEqual(l.moves, original);
  }
});
test('Black seat makes a computer opening move and cannot undo it alone. Old saved games default to white.', () => {
  const g = { moves: ['e2e4'], mode: 'coach', seat: 'black', updated: 121 };
  assert.ok(validGame(g));
  assert.ok(botTurn(g, 1));
  assert.ok(!botTurn(g, -1));
  assert.equal(undoGame(g, -1), g.moves);
  assert.deepEqual(undoGame({ ...g, moves: ['e2e4', 'e7e5', 'g1f3'] }, -1), g.moves);
  assert.ok(!validGame({ ...g, seat: 'invalid' }));
  assert.equal(botTurn({ mode: 'easy' }, -1), true);
  assert.equal(botTurn({ mode: 'duo' }, 1), false);
});

async function setup(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const host = 'https://mew.test',
    env = {};
  const api = (who, path, ns, payload, origin = host, method = payload ? 'POST' : 'GET') =>
    handleApi(
      new Request(host + '/api/' + path, {
        method,
        headers: { origin, 'x-mochi-learner': ns || '', 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      }),
      binding,
      who,
      env,
    );
  const admin = (await (await api('owner', 'me')).json()).namespace,
    user = (await (await api('learner', 'me')).json()).namespace;
  const query = (path, data, origin) => api('owner', 'admin/reports' + path, admin, data, origin);
  const report = () =>
    api('learner', 'reports', user, {
      content: 'Bài số 2 bị thiếu âm thanh.',
      category: 'bug',
      ticket: crypto.randomUUID(),
    });
  return { admin, user, api, env, query, report };
}
test('inbox is denied by default and exposes no account identifiers. Changes are origin-checked and versioned.', async (t) => {
  const { admin, user, api, env, query, report } = await setup(t);
  assert.equal((await report()).status, 201);
  assert.equal((await query('')).status, 403);
  env.MEW_ADMIN_NAMESPACE = admin;
  assert.equal((await api(null, 'admin/reports', admin)).status, 401);
  assert.equal((await api('learner', 'admin/reports', admin)).status, 403);
  assert.equal((await api('learner', 'admin/reports', user)).status, 403);
  const { reports } = await (await query('')).json(),
    row = reports[0];
  assert.equal(reports.length, 1);
  assert.ok(!('learner_id' in row) && !('namespace' in row));
  const edit = { ticket: row.ticket, id: row.id, status: 'working', revision: 0 };
  assert.equal((await query('', edit, 'https://elsewhere.test')).status, 403);
  assert.equal((await api('learner', 'admin/reports', user, edit)).status, 403);
  assert.equal((await query('', { ...edit, status: 'oops' })).status, 400);
  assert.equal((await query('', { ...edit, ticket: crypto.randomUUID() })).status, 409);
  const concurrent = await Promise.all([query('', edit), query('', edit)]);
  assert.deepEqual(concurrent.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await query('', { ...edit, status: 'resolved', revision: 1 })).status, 200);
  const learner = await (await api('learner', 'reports', user)).json();
  assert.equal(learner.reports[0].status, 'resolved');
  assert.ok(learner.reports[0].changed_at);
  assert.deepEqual((await (await api('owner', 'reports', admin)).json()).reports, []);
  assert.equal((await (await query('?status=resolved')).json()).reports.length, 1);
});
test('admin queue has bounded cursor pages, even with same-second submissions', async (t) => {
  const { admin, env, query, report } = await setup(t);
  env.MEW_ADMIN_NAMESPACE = admin;
  for (let i = 0; i < 17; i++) assert.equal((await report()).status, 201);
  const r1 = await (await query('')).json(),
    r2 = await (await query('?before=' + r1.next)).json();
  assert.equal(r1.reports.length, 15);
  assert.equal(r2.reports.length, 2);
  assert.equal(r2.next, null);
  assert.equal(new Set([...r1.reports, ...r2.reports].map((r) => r.id)).size, 17);
  assert.equal((await query('?before=abc')).status, 400);
  assert.equal((await query('?status=other')).status, 400);
});
test('sentence progress synchronizes on one account and is not returned to a second account', async (t) => {
  const { api, admin, user } = await setup(t);
  const data = { a2: submitOrder(null, 'a2', 0, bad, false, false, today) };
  const put = (ns, doc) =>
    api('learner', 'progress/sentences', ns, { revision: 0, data: doc }, undefined, 'PUT');
  assert.equal((await put(admin, data)).status, 403);
  assert.equal((await put(user, { n0: freshSet() })).status, 400);
  assert.equal((await put(user, data)).status, 200);
  assert.deepEqual((await (await api('learner', 'me')).json()).docs.sentences.data, data);
  assert.equal((await (await api('owner', 'me')).json()).docs.sentences, undefined);
});
test('sentence tutor validates the permutation and rebuilds the example from the requested level before calling a mock', async (t) => {
  const { api, user, env } = await setup(t);
  env.OPENAI_API_KEY = 'mock';
  const ask = (sentence) =>
    api('learner', 'mentor', user, {
      track: 'jlpt',
      level: 'n5',
      focus: 'vocab',
      consent: true,
      question: 'Câu này đúng chưa?',
      sentence,
    });
  let calls = [];
  t.mock.method(globalThis, 'fetch', async (_, opts) => {
    calls.push(JSON.parse(opts.body));
    return Response.json({ choices: [{ message: { content: 'Thử ghép lại.' } }] });
  });
  assert.equal((await ask({ index: 0, order: [0, 2, 2, 3] })).status, 400);
  assert.equal((await ask({ index: 5, order: good })).status, 400);
  assert.equal((await ask({ index: 0, order: bad, notes: 'private' })).status, 400);
  assert.equal((await ask({ index: 0, order: bad })).status, 200);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].messages[0].content.includes(chapters.n5.items[0].text));
  assert.ok(calls[0].messages[0].content.includes('私水をは飲みます。'));
});
