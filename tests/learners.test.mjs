import test from 'node:test';
import assert from 'node:assert/strict';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';

const origin = 'https://study.example';
const plan = { name: 'An', path: 'foundation', minutes: 30 };

function setup(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const get = async (id) => handleApi(new Request(origin + '/api/me'), binding, id);
  const account = async (id) => (await get(id)).json();
  function put(id, namespace, data, revision = 0, kind = 'plan', source = origin) {
    const req = new Request(origin + '/api/progress/' + kind, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', origin: source, 'x-mochi-learner': namespace },
      body: JSON.stringify({ data, revision }),
    });
    return handleApi(req, binding, id);
  }
  return { get, account, put };
}
test('each learner gets only their own records, including after returning', async (t) => {
  const { account, put, get } = setup(t);
  const a = await account('A'),
    b = await account('B');
  assert.notEqual(a.namespace, b.namespace);
  assert.equal((await put('A', a.namespace, plan)).status, 200);
  assert.deepEqual((await account('B')).docs, {});
  assert.equal((await put('B', a.namespace, plan)).status, 403);
  assert.equal((await put('B', b.namespace, { ...plan, name: 'B' })).status, 200);
  assert.deepEqual((await account('A')).docs.plan.data, plan);
  assert.equal((await account('B')).docs.plan.data.name, 'B');
  assert.match((await get('A')).headers.get('cache-control'), /no-store/);
});
test('guest is read-only, missing profile and other origins rejected', async (t) => {
  const { account, put } = setup(t);
  assert.deepEqual(await account(null), { signedIn: false });
  const a = await account('A');
  assert.equal((await put(null, a.namespace, plan)).status, 401);
  assert.equal((await put('Z', a.namespace, plan)).status, 403);
  assert.equal((await put('A', a.namespace, plan, 0, 'plan', 'https://other.example')).status, 403);
  assert.equal((await put('A', a.namespace, { ...plan, path: 'other' })).status, 400);
  assert.equal((await put('A', a.namespace, plan, 0, 'unknown')).status, 404);
  assert.deepEqual((await account('A')).docs, {});
});
test('retries are idempotent and stale tabs cannot overwrite work', async (t) => {
  const { account, put } = setup(t);
  const a = await account('A');
  const write = (value, revision) => put('A', a.namespace, value, revision);
  assert.deepEqual(await (await write(plan, 0)).json(), { revision: 1 });
  assert.deepEqual(await (await write(plan, 0)).json(), { revision: 1 });
  const updates = await Promise.all([
    write({ ...plan, minutes: 15 }, 1),
    write({ ...plan, minutes: 45 }, 1),
  ]);
  assert.deepEqual(updates.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await account('A')).docs.plan.revision, 2);
  assert.equal((await write(plan, 1)).status, 409);
});
test('drafts, reviews, dictation and exam answers survive a separate request', async (t) => {
  const { account, put } = setup(t);
  const a = await account('A');
  const values = {
    study: {
      first: '2026-12-13',
      saved: {},
      lessons: {},
      words: {},
      days: {},
      reviews: {},
      drafts: { 'word:deadline': 'The deadline is today.' },
    },
    dictation: { 'v:deadline': { draft: 'The deadline' } },
    exams: { active: null, history: [], notes: {}, mistakes: {} },
  };
  for (const [kind, value] of Object.entries(values)) {
    assert.equal((await put('A', a.namespace, value, 0, kind)).status, 200);
    assert.deepEqual((await account('A')).docs[kind].data, value);
  }
});
test('language drafts, key flags and plans remain private and bounded', async (t) => {
  const { account, put } = setup(t);
  const a = await account('A'),
    b = await account('B');
  const data = {
    h1: {
      draft: '我在学校学习。',
      sentences: { 0: '你好！' },
      done: true,
      last: [1, 2, 0, 2, 2, 0, 2],
      best: 5,
    },
  };
  const profile = {
    ...plan,
    track: 'hsk',
    path: 't800',
    levels: { hsk: '1', jlpt: 'n5', aptis: 'b1' },
  };
  assert.equal((await put('A', a.namespace, profile)).status, 200);
  assert.equal((await put('A', a.namespace, { ...profile, levels: { hsk: 'b2' } }, 1)).status, 400);
  assert.equal((await put('A', a.namespace, data, 0, 'languages')).status, 200);
  assert.equal((await put('A', a.namespace, { h1: { best: 8 } }, 1, 'languages')).status, 400);
  assert.equal(
    (await put('A', a.namespace, { h1: { draft: 'a'.repeat(3001) } }, 1, 'languages')).status,
    400,
  );
  assert.equal((await put('B', a.namespace, data, 0, 'languages')).status, 403);
  assert.equal(
    (await put('A', a.namespace, { 'club-0': 'Hello', 'short-30': true }, 0, 'aptis')).status,
    200,
  );
  assert.equal((await put('A', a.namespace, { 'club-40': 'invalid' }, 1, 'aptis')).status, 400);
  for (const bad of [
    { 'result-short-210': true },
    { 'result-grammar-28': false },
    { 'result-pairs-0': 3 },
    { 'result-club-1': true },
  ]) {
    assert.equal((await put('A', a.namespace, bad, 1, 'aptis')).status, 400);
  }
  assert.equal(
    (
      await put(
        'A',
        a.namespace,
        {
          'club-0': 'Hello',
          'short-30': true,
          'result-short-209': false,
          'result-grammar-27': true,
        },
        1,
        'aptis',
      )
    ).status,
    200,
  );
  assert.equal((await account('A')).docs.aptis.data['result-short-209'], false);
  assert.deepEqual((await account('B')).docs, {});
  assert.deepEqual((await account('A')).docs.languages.data, data);
  assert.equal((await account('A')).docs.aptis.data['club-0'], 'Hello');
  assert.equal(b.signedIn, true);
});
test('Beginner drafts and completed steps stay private, validated and revisioned', async (t) => {
  const { account, put } = setup(t);
  const { namespace } = await account('A');
  const data = {
    'zh-sound-2-0': true,
    'zh-mix-0': true,
    'ja-draft-2': 'ねこがすきです。',
    'en-sentence-0': true,
  };
  assert.equal((await put('A', namespace, data, 0, 'basics')).status, 200);
  assert.equal(
    (await put('A', namespace, { ...data, 'ja-draft-2': 'new' }, 0, 'basics')).status,
    409,
  );
  assert.equal((await put('B', namespace, data, 1, 'basics')).status, 403);
  assert.equal(
    (await put('A', namespace, { 'ja-draft-2': 'x'.repeat(351) }, 1, 'basics')).status,
    400,
  );
  assert.equal((await put('A', namespace, { 'zh-sound-2-5': true }, 1, 'basics')).status, 400);
  assert.deepEqual((await account('A')).docs.basics.data, data);
  assert.equal((await account('B')).docs.basics, undefined);
});
test('Aptis recall only accepts bounded flags, independent of the exercise score', async (t) => {
  const { account, put } = setup(t),
    a = await account('learner-A');
  const doc = {
    'recall-short-209': true,
    'recall-long-58': false,
    'result-long-58': true,
    'club-0': 'My plan',
  };
  assert.equal((await put('learner-A', a.namespace, doc, 0, 'aptis')).status, 200);
  for (const invalid of [
    { 'recall-grammar-0': true },
    { 'recall-short-210': true },
    { 'recall-short-1': 'yes' },
    { 'recall-club-1': true },
  ]) {
    assert.equal((await put('learner-A', a.namespace, invalid, 1, 'aptis')).status, 400);
  }
  assert.deepEqual((await account('learner-A')).docs.aptis.data, doc);
  assert.equal((await account('learner-B')).docs.aptis, undefined);
});
test('HSK study records stay private, validate IDs and cannot be replaced from a stale tab', async (t) => {
  const { account, put } = setup(t),
    a = await account('zh-A'),
    b = await account('zh-B');
  const save = (data, rev = 0) => put('zh-A', a.namespace, data, rev, 'hsk');
  const progress = {
    cards: { 147: [1, 1750000000] },
    sentences: { 147: '老师，你好！' },
    pins: { 147: true },
    heard: { 10001: true },
    grammar: { 0: true },
    goal: 10,
    cursor: { 1: 2 },
    daily: { date: '2026-12-14', count: 2 },
  };
  assert.equal((await save(progress)).status, 200);
  assert.equal((await put('zh-B', a.namespace, progress, 0, 'hsk')).status, 403);
  assert.equal((await save({ goal: 5 })).status, 409);
  for (const invalid of [
    { goal: 60 },
    { cards: { 1: [10, 99] } },
    { pins: { 11001: true } },
    { sentences: { 1: '字'.repeat(241) } },
    { heard: { 10282: true } },
    { grammar: { 112: true } },
    { cursor: { 1: 300 } },
    { owner: 'zh-B' },
  ]) {
    assert.equal((await save(invalid, 1)).status, 400);
  }
  assert.deepEqual((await account('zh-A')).docs.hsk.data, progress);
  assert.deepEqual((await account('zh-B')).docs, {});
  assert.equal((await put('zh-B', b.namespace, { goal: 5 }, 0, 'hsk')).status, 200);
});
test('HSK handwriting and saved tests are private, versioned, and isolated from vocabulary progress', async (t) => {
  const { account, put } = setup(t),
    a = await account('lab-A');
  const draft = {
    version: 1,
    seed: 12578,
    position: 9,
    answers: [...Array(9).fill('0'), '20', '', ''],
  };
  const submitted = {
    version: 1,
    seed: 23,
    date: 1797330000,
    answers: [...Array(9).fill('3'), '012', '102', '201'],
    score: 7,
  };
  const doc = { written: { 你: [2, 1] }, pending: { 1: draft }, history: { '7-9': [submitted] } };
  const save = (data, rev = 1) => put('lab-A', a.namespace, data, rev, 'hsklab');
  assert.equal((await save(doc, 0)).status, 200);
  assert.equal((await put('lab-B', a.namespace, doc, 0, 'hsklab')).status, 403);
  assert.equal((await save({ written: {} }, 0)).status, 409);
  for (const invalid of [
    { owner: 'a' },
    { written: { a: [3, 1] } },
    { written: { 你: [0, 1] } },
    { written: { 你: [1, -1] } },
    { pending: { 9: draft } },
    { pending: { 1: { ...draft, answers: [1] } } },
    { pending: { 1: { ...draft, position: 12 } } },
    { history: { 1: [{ ...submitted, score: 13 }] } },
    { history: { 1: Array(6).fill(submitted) } },
  ]) {
    assert.equal((await save(invalid)).status, 400);
  }
  assert.deepEqual((await account('lab-B')).docs, {});
  assert.equal((await put('lab-A', a.namespace, { goal: 20 }, 0, 'hsk')).status, 200);
  assert.deepEqual((await account('lab-A')).docs.hsklab.data, doc);
});
