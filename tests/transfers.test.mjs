import { newRewards } from '../dist/client/features/rewards/rewards-model.mjs';
import { beginRound } from '../dist/client/features/curriculum/curriculum-model.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import {
  parseExport,
  previewChanges,
  mergeDocs,
  validDocument,
  toImport,
  equal,
  kinds,
} from '../dist/client/features/account/transfer-model.mjs';
import { newAttempt, indexBank } from '../dist/client/features/exams/exam-engine.mjs';
import { freshRun } from '../dist/client/journey.mjs';
import { newPaper } from '../dist/client/hsk-lab-model.mjs';
import exam from '../dist/client/data/exam.json' with { type: 'json' };

const ctx = { bank: indexBank(exam), hanzi: new Set('你好') };
const study = {
  first: '2026-12-15',
  saved: { deadline: true },
  words: {},
  reviews: {},
  lessons: {},
  days: {},
  drafts: {},
};
const plan = { name: 'Minh', minutes: 30, path: 't200', levels: { aptis: 'c1' } };
const question = 'p1-01_1';
const set = { ...newAttempt([question], 'Đề ngắn', 'mini', 0), answers: { [question]: 1 } };
const shot = {
  recap: {
    items: {},
    runs: {},
    notes: { 'toeic:p-t0:1': { at: 100, text: 'Nhớ chủ ngữ số ít' } },
    japanese: { 'j5e-1': { at: 100, on: true } },
    marks: { 'w1-01-1': { at: 100, state: 2 } },
  },
  plan,
  study,
  curriculum: { t0: beginRound(undefined, false, 123, 1) },
  rewards: newRewards(),
  workshop: { 'mew-t0-1': { at: 123, v: 1, ok: true } },
  diagnostics: {
    hsk: { version: 1, at: 100, day: '2026-12-16', level: '1', seed: 1, votes: Array(14).fill(-1) },
  },
  goals: {
    toeic: {
      start: 't0',
      target: 650,
      by: '',
      days: [1, 3],
      minutes: 30,
      focus: 'auto',
      method: 'mixed',
      reports: [],
      at: 10,
      round: 0,
    },
  },
  sentences: {
    a2: {
      cards: { 0: { at: 120, stage: 1, due: '2026-12-18', choice: [0, 1, 2, 3], help: false } },
      exam: null,
    },
  },
  mentor: { toeic: { focus: 'auto', note: 'Practice', days: { '2026-12-15': ['sprint/office'] } } },
  chesspath: { squares: 120, rook: 145 },
  chess: { moves: ['e2e4'], mode: 'duo', updated: 120 },
  exams: {
    active: set,
    history: [],
    mistakes: { [question]: { last: 125, answer: 1 } },
    notes: { [question]: 'Ôn lại' },
  },
  languages: { c11: { draft: 'The survey…', best: 4, done: false, sentences: { 0: 'Example' } } },
  practice: { 'a21.speaking': { text: 'Meet me at five.', done: true } },
  basics: { 'en-word-1': true },
  aptis: { 'grammar-27': true, 'club-2': 'Bài cũ' },
  hsk: { pins: { 3: true }, cards: { 2: [3, 5500] }, sentences: { 2: '你好' } },
  hsklab: { written: { 你: [3, 2] }, pending: { 1: newPaper(123) } },
  dictation: { 'v:deadline': { draft: 'The final deadline' } },
  feedback: { 'coach:a21.writing': { score: 65, checks: [], at: 100 } },
  journey: {
    runs: { pieces: freshRun('pieces') },
    pins: ['office'],
    recent: [{ track: 'chess', level: 'basic', route: 'sprint/pieces', time: 1000 }],
  },
};

test('all twenty-two groups in the raw JSON export survive preview, including notes and chess', () => {
  const before = JSON.stringify(shot);
  const rows = previewChanges({}, parseExport('\ufeff' + before), ctx);
  assert.equal(kinds.length, 22);
  assert.deepEqual(
    toImport(rows).map((r) => r.kind),
    kinds,
  );
  assert.deepEqual(toImport(previewChanges(shot, structuredClone(shot), ctx)), []);
  assert.equal(JSON.stringify(shot), before);
});
test('reject unknown exports, deep structures, unsafe keys and broken groups before writing', () => {
  for (const text of [
    '',
    '{}',
    '[]',
    'null',
    '{"email":"bad"}',
    '{"study":{"__proto__":true}}',
    '{"aptis":{"constructor":true}}',
    JSON.stringify({ study: JSON.parse('['.repeat(24) + '1' + ']'.repeat(24)) }),
  ])
    assert.throws(() => parseExport(text));
  for (const [kind, v] of Object.entries({
    plan: { ...plan, minutes: 3 },
    study: { ...study, drafts: { a: {} } },
    feedback: { a: { score: 90, checks: 'x' } },
    hsklab: { written: { a: [1, 2] } },
    exams: { ...shot.exams, active: { ...set, ids: ['missing'] } },
    dictation: { 'v:w': { draft: 42 } },
    journey: { ...shot.journey, pins: ['missing'] },
  }))
    assert.equal(validDocument(kind, v, ctx), false, kind);
  const rows = previewChanges({}, { aptis: { 'short-500': true }, plan }, ctx);
  assert.deepEqual(
    toImport(rows).map((r) => r.kind),
    ['plan'],
  );
  assert.ok(rows.find((r) => r.kind === 'aptis').invalid);
});
test('merge keeps current text and objectives, accumulates new words and improves scores without inventing completion', () => {
  const from = {
    c11: { best: 7, draft: 'Incoming', done: true, sentences: { 0: 'Conflicting', 1: 'Another' } },
    j5: { best: 3 },
  };
  const result = mergeDocs('languages', shot.languages, from);
  assert.deepEqual(result.c11, {
    draft: 'The survey…',
    done: false,
    best: 7,
    sentences: { 0: 'Example', 1: 'Another' },
  });
  assert.equal(result.j5.best, 3);
  assert.deepEqual(mergeDocs('languages', result, from), result);
  assert.deepEqual(
    mergeDocs('plan', plan, { ...plan, name: 'Lan', minutes: 45, levels: { hsk: '2' } }),
    { ...plan, levels: { aptis: 'c1', hsk: '2' } },
  );
  assert.deepEqual(mergeDocs('aptis', shot.aptis, { 'club-2': 'Đã sửa', 'recall-pairs-0': true }), {
    ...shot.aptis,
    'recall-pairs-0': true,
  });
  const now = { ...study, days: { '2026-12-15': { word: true } }, drafts: { sample: 'mine' } };
  const incoming = {
    ...study,
    first: '2025-01-01',
    drafts: { sample: 'theirs' },
    days: { '2026-12-15': { review: true } },
  };
  const s = mergeDocs('study', now, incoming);
  assert.deepEqual(s.days['2026-12-15'], { word: true, review: true });
  assert.equal(s.first, '2025-01-01');
  assert.equal(s.drafts.sample, 'mine');
  const [row] = previewChanges({ languages: shot.languages }, { languages: from }, ctx);
  row.mode = 'keep';
  assert.equal(toImport([row]).length, 0);
  row.mode = 'replace';
  assert.equal(toImport([row])[0].source, from);
});
test('HSK writing combines fewest mistakes and most attempts, review schedules are preserved', () => {
  const a = mergeDocs('hsklab', shot.hsklab, { written: { 你: [2, 1], 好: [1, 3] } });
  assert.deepEqual(a.written, { 你: [3, 1], 好: [1, 3] });
  const h = mergeDocs('hsk', shot.hsk, {
    cards: { 2: [6, 40000], 3: [2, 500] },
    pins: { 9: true },
  });
  assert.deepEqual(h.cards, { 2: [3, 5500], 3: [2, 500] });
  assert.deepEqual(h.pins, { 3: true, 9: true });
});
test('newer chess attempts keep the best full-run score without duplicate recent items', () => {
  const before = structuredClone(shot.journey),
    source = structuredClone(before);
  before.runs.pieces.best = 6;
  source.runs.pieces.best = 4;
  source.runs.pieces.at = 1;
  source.runs.pieces.votes = ['h2'];
  source.recent[0].time = 1777;
  source.pins.push('pieces');
  const combined = mergeDocs('journey', before, source);
  assert.equal(combined.runs.pieces.best, 6);
  assert.equal(combined.runs.pieces.at, 1);
  assert.equal(combined.recent.length, 1);
  assert.equal(combined.recent[0].time, 1777);
  assert.deepEqual(combined.pins, ['office', 'pieces']);
  assert.equal(validDocument('journey', combined), true);
});
test('a submitted exam does not reopen and repeated imports never duplicate its history', () => {
  const other = { ...shot.exams, active: null, history: [{ ...set, end: Date.now(), score: 1 }] };
  const a = mergeDocs('exams', shot.exams, other);
  assert.equal(a.active, null);
  assert.deepEqual(mergeDocs('exams', a, other), a);
  assert.ok(equal(a, { ...a, history: [{ ...a.history[0] }] }));
});

const origin = 'https://study.example';
async function fixture(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const user = async (name) =>
    (await handleApi(new Request(origin + '/api/me'), binding, name)).json();
  const ns = (await user('A')).namespace;
  const send = (
    body,
    route = 'transfers',
    name = 'A',
    namespace = ns,
    source = origin,
    api = binding,
  ) =>
    handleApi(
      new Request(origin + '/api/' + route, {
        method: body ? 'POST' : 'GET',
        headers: {
          origin: source,
          'Content-Type': 'application/json',
          'X-Mochi-Learner': namespace,
        },
        body: body ? JSON.stringify(body) : undefined,
      }),
      api,
      name,
    );
  const put = (kind, data, revision) =>
    handleApi(
      new Request(origin + '/api/progress/' + kind, {
        method: 'PUT',
        headers: { origin, 'Content-Type': 'application/json', 'X-Mochi-Learner': ns },
        body: JSON.stringify({ revision, data }),
      }),
      binding,
      'A',
    );
  const status = async () => (await (await send()).json()).backup;
  return { db, binding, send, user, put, status, ns };
}
const payload = (docs, prior = {}, previous = null) => ({
  previous,
  changes: Object.fromEntries(
    Object.entries(docs).map(([k, data]) => [k, { data, revision: prior[k] || 0 }]),
  ),
});

test('atomic multi-group transfer and one-click restore even for originally absent documents', async (t) => {
  const { send, user, put, status } = await fixture(t);
  await put('plan', { ...plan, name: 'Before' }, 0);
  assert.equal(await status(), null);
  const created = await send(payload(shot, { plan: 1 }));
  assert.equal(created.status, 201);
  const { id, count } = await created.json();
  assert.equal(count, 22);
  const after = (await user('A')).docs;
  for (const k of kinds) assert.deepEqual(after[k].data, shot[k]);
  assert.equal(after.plan.revision, 2);
  const backup = await status();
  assert.equal(backup.canUndo, true);
  assert.equal(backup.kinds.length, 22);
  assert.deepEqual((await (await send(null, 'transfers?backup=' + id)).json()).docs, {
    plan: { ...plan, name: 'Before' },
  });
  assert.equal((await send({ id }, 'transfers/undo')).status, 200);
  const restored = (await user('A')).docs;
  assert.equal(restored.plan.data.name, 'Before');
  assert.equal(restored.plan.revision, 3);
  assert.deepEqual(restored.study, { data: null, revision: 2 });
  assert.equal(await status(), null);
  assert.equal((await put('study', study, 1)).status, 409);
  assert.equal((await put('study', study, 2)).status, 200);
  assert.equal((await send({ id }, 'transfers/undo')).status, 409);
});
test('reject unsigned, cross-origin, changed account and mixed valid-invalid bulk requests', async (t) => {
  const { send, user, ns } = await fixture(t);
  const body = payload({ plan, study });
  assert.equal((await send(body, 'transfers', null)).status, 401);
  assert.equal((await send(body, 'transfers', 'A', ns, 'https://different.example')).status, 403);
  assert.equal((await send(body, 'transfers', 'B')).status, 403);
  assert.equal((await send(payload({ plan, study: {} }))).status, 400);
  assert.equal((await send(payload({ plan, malformed: study }))).status, 400);
  assert.equal((await send({ ...body, learner_id: 'B' })).status, 400);
  assert.deepEqual((await user('A')).docs, {});
  const { id } = await (await send(body)).json();
  const b = (await user('B')).namespace;
  assert.equal((await send(null, 'transfers?backup=' + id, 'B', b)).status, 404);
  assert.equal((await send({ id }, 'transfers/undo', 'B', b)).status, 409);
  assert.deepEqual((await user('B')).docs, {});
});
test('an edit between preview and commit cancels the entire import, including its backup', async (t) => {
  const { send, user, put, status } = await fixture(t);
  await put('plan', plan, 0);
  const body = payload({ study, plan: { ...plan, minutes: 45 } }, { plan: 1 });
  await put('plan', { ...plan, name: 'Other tab' }, 1);
  assert.equal((await send(body)).status, 409);
  assert.equal(await status(), null);
  const docs = (await user('A')).docs;
  assert.equal(docs.plan.data.name, 'Other tab');
  assert.equal(docs.study, undefined);
});
test('do not overwrite newer work with undo and never lose a backup due to stale imports', async (t) => {
  const { send, put, status, user } = await fixture(t);
  const { id } = await (await send(payload({ plan, study }))).json();
  assert.equal((await send(payload({ aptis: shot.aptis }))).status, 409);
  await put('study', { ...study, drafts: { write: 'changed' } }, 1);
  assert.equal((await status()).canUndo, false);
  assert.equal((await send({ id }, 'transfers/undo')).status, 409);
  assert.deepEqual((await user('A')).docs.plan.data, plan);
  assert.equal((await status()).id, id);
  assert.equal((await send(payload({ aptis: shot.aptis }, {}, id))).status, 201);
  assert.equal((await send({ id }, 'transfers/undo')).status, 409);
  assert.deepEqual((await status()).kinds, ['aptis']);
});
test('two simultaneous transfers have a single winner and an unrelated later edit allows undo', async (t) => {
  const { send, put, status, user } = await fixture(t);
  const res = await Promise.all([send(payload({ plan })), send(payload({ study }))]);
  assert.deepEqual(res.map((r) => r.status).sort(), [201, 409]);
  const { id } = await status();
  await put('aptis', shot.aptis, 0);
  assert.equal((await send({ id }, 'transfers/undo')).status, 200);
  assert.deepEqual((await user('A')).docs.aptis.data, shot.aptis);
});
test('a storage failure mid-batch rolls back writes and keeps the previous backup usable', async (t) => {
  const { db, send, user, status } = await fixture(t);
  const { id } = await (await send(payload({ plan }))).json();
  db.exec(
    "CREATE TRIGGER fail_last BEFORE INSERT ON progress WHEN NEW.kind='study' BEGIN SELECT RAISE(ABORT, 'storage failed'); END;",
  );
  await assert.rejects(send(payload({ aptis: shot.aptis, study }, {}, id)), /storage failed/);
  assert.deepEqual(Object.keys((await user('A')).docs), ['plan']);
  assert.equal((await status()).id, id);
  assert.equal((await send({ id }, 'transfers/undo')).status, 200);
});
test('TOEIC history keeps an unmatched archival score without claiming verification', async (t) => {
  const { send, user, status } = await fixture(t);
  const q = exam[0].questions[0];
  const attempt = {
    ...set,
    answers: { [question]: (q.answer + 1) % q.choices.length },
    score: 1,
    verified: true,
    end: Date.now(),
  };
  const exams = { active: null, mistakes: {}, notes: {}, history: [attempt] };
  assert.equal((await send(payload({ exams }))).status, 201);
  assert.equal((await status()).hasData, false);
  const [saved] = (await user('A')).docs.exams.data.history;
  assert.equal(saved.score, 1);
  assert.equal(saved.verified, false);
});

test('conflicting alternatives in a file cannot corrupt dictation, feedback or open-ended attempts', () => {
  const prior = { text: 'My own line', done: false };
  assert.deepEqual(
    mergeDocs('practice', { 'a21.speaking': prior }, shot.practice)['a21.speaking'],
    prior,
  );
  const a = { draft: 'A', tries: 2, last: { exact: false, answer: 'a', score: 5, at: 234 } };
  const b = { draft: 'B', tries: 6, last: { exact: true, answer: 'b', score: 100, at: 235 } };
  assert.deepEqual(mergeDocs('dictation', { x: a }, { x: b }).x, {
    draft: 'A',
    tries: 6,
    last: b.last,
  });
  assert.deepEqual(
    mergeDocs('feedback', { x: { score: 98, at: 321 } }, { x: { score: 91, at: 323 } }).x,
    { score: 91, at: 323 },
  );
});
