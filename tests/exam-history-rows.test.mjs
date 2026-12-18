import { examChange } from '../dist/client/features/exams/changes.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { bank } from '../server/grading.mjs';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';
import { newAttempt, summarize } from '../dist/client/features/exams/exam-engine.mjs';
import { packHistory, examWireLimit } from '../dist/client/features/exams/exam-storage.mjs';
import {
  mergeDocs,
  parseExport,
  previewChanges,
} from '../dist/client/features/account/transfer-model.mjs';
import { answerSnapshot, recordedScore } from '../dist/client/features/exams/scoring.mjs';

const origin = 'https://mew-test.example';
const keys = [...bank.keys()];
const empty = () => ({ active: null, notes: {}, mistakes: {}, history: [] });
const plan = { path: 'foundation', name: 'Mẫu kiểm thử', minutes: 30 };

function fixture(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  async function profile(user) {
    const r = await handleApi(new Request(origin + '/api/me'), binding, user);
    return r.json();
  }
  function request(user, namespace, path, method, body) {
    return handleApi(
      new Request(origin + '/api/' + path, {
        method,
        headers: { origin, 'content-type': 'application/json', 'X-Mochi-Learner': namespace },
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
      binding,
      user,
    );
  }
  return { db, profile, request };
}

function fullAttempt(ids, i) {
  const attempt = newAttempt(ids, 'Lượt kiểm thử', 'custom', 0, 100 + i);
  attempt.id = 'test-' + i;
  attempt.answers = Object.fromEntries(ids.map((q) => [q, bank.get(q).q.answer]));
  attempt.score = ids.length;
  attempt.end = 200 + i;
  attempt.verified = true;
  return attempt;
}

test('row-per-attempt import restores above the old compact storage limit and preserves both unfinished attempts', async (t) => {
  const { db, profile, request } = fixture(t);
  const { namespace } = await profile('A');
  const b = await profile('B');
  const exams = empty();
  const count = 500;
  for (let i = 0; i < count; i++) {
    const start = i % keys.length;
    const ids = Array.from({ length: 200 }, (_, j) => keys[(start + j) % keys.length]);
    if (i >= keys.length) ids.reverse();
    exams.history.push(fullAttempt(ids, i));
  }
  exams.active = newAttempt(keys.slice(0, 5), 'Bài dở nguồn', 'custom', 0, 150);
  exams.active.answers[keys[0]] = bank.get(keys[0]).q.answer;
  exams.notes[keys[0]] = 'Nhớ ôn cách hỏi này.';
  const data = { exams, plan };
  const raw = JSON.stringify(data);
  assert.ok(Buffer.byteLength(raw) < examWireLimit);
  assert.ok(Buffer.byteLength(packHistory(exams)) > 1_200_000);
  const local = {
    ...empty(),
    active: newAttempt(keys.slice(1, 6), 'Bài dở hiện tại', 'custom', 0, 152),
  };
  const a = (p, m, d) => request('A', namespace, p, m, d);
  const restore = (previous, changes) => a('transfers', 'POST', { previous, changes });
  assert.equal((await a('progress/exams', 'PUT', { revision: 0, data: local })).status, 200);
  const before = (await profile('A')).docs.exams;
  const options = previewChanges({ exams: before.data }, parseExport(raw), { bank });
  const merged = mergeDocs('exams', before.data, exams);
  assert.equal(options.find((row) => row.kind === 'exams').invalid, undefined);
  assert.equal(merged.active.id, local.active.id);
  assert.deepEqual(merged.drafts, [exams.active]);
  const changes = {
    exams: { revision: before.revision, data: merged },
    plan: { revision: 0, data: plan },
  };
  const first = await restore(null, changes);
  assert.equal(first.status, 201);
  const { id } = await first.json();
  const loaded = (await profile('A')).docs;
  assert.equal(loaded.exams.data.history.length, count);
  assert.deepEqual(loaded.exams.data.notes, exams.notes);
  assert.equal(loaded.exams.data.history[0].score, 200);
  assert.deepEqual(loaded.exams.data.drafts, [exams.active]);
  assert.deepEqual(loaded.plan.data, plan);
  assert.equal(db.prepare('SELECT count(*) n FROM exam_attempts').get().n, count);
  assert.equal((await request('B', b.namespace, 'transfers?backup=' + id, 'GET')).status, 404);
  assert.deepEqual((await profile('B')).docs, {});
  const preview = await (await a('me?exam=preview', 'GET')).json();
  assert.equal(preview.docs.exams.historyIncomplete, true);
  assert.equal(preview.docs.exams.data.history.length, 1);
  const revision = preview.docs.exams.revision;
  const all = [];
  let offset = 0;
  while (offset !== null) {
    const page = await (
      await a('exams/history?revision=' + revision + '&offset=' + offset, 'GET')
    ).json();
    assert.ok(page.items.length <= 32);
    all.push(...page.items);
    offset = page.next;
  }
  assert.deepEqual(all, loaded.exams.data.history);
  assert.equal(
    (await request('B', namespace, 'exams/history?revision=' + revision, 'GET')).status,
    403,
  );
  const again = await restore(id, {
    exams: { revision: loaded.exams.revision, data: mergeDocs('exams', loaded.exams.data, exams) },
  });
  assert.equal(again.status, 201);
  assert.equal(db.prepare('SELECT count(*) n FROM exam_attempts').get().n, count);
  const second = (await again.json()).id;
  assert.equal((await a('exams/history?revision=' + revision, 'GET')).status, 409);
  const snapshot = await (await a('transfers?backup=' + second, 'GET')).json();
  assert.equal(snapshot.docs.exams.history.length, count);
  assert.deepEqual(snapshot.docs.exams.drafts, [exams.active]);
  assert.equal((await a('transfers/undo', 'POST', { id: second })).status, 200);
  assert.equal(db.prepare('SELECT count(*) n FROM exam_attempts').get().n, count);
  assert.equal(db.prepare('SELECT count(*) n FROM exam_attempt_snapshots').get().n, 0);
});

test('legacy compact blobs remain readable, migrate on save, and never expose another learner’s history', async (t) => {
  const { db, profile, request } = fixture(t);
  const { namespace } = await profile('A');
  const b = await profile('B');
  const owner = db
    .prepare('SELECT learner_id FROM learners WHERE namespace=?')
    .get(namespace).learner_id;
  const data = { ...empty(), history: [fullAttempt(keys.slice(0, 3), 1)] };
  db.prepare("INSERT INTO progress (learner_id,kind,revision,content) VALUES (?,'exams',4,?)").run(
    owner,
    packHistory(data),
  );
  assert.deepEqual((await profile('A')).docs.exams.data, data);
  assert.equal(
    (await request('A', b.namespace, 'progress/exams', 'PUT', { revision: 4, data })).status,
    403,
  );
  assert.equal(
    (await request('A', namespace, 'progress/exams', 'PUT', { revision: 4, data })).status,
    200,
  );
  assert.deepEqual((await profile('A')).docs.exams.data, data);
  assert.equal(db.prepare('SELECT count(*) n FROM exam_attempts').get().n, 1);
  assert.equal(
    (
      await request('A', namespace, 'progress/exams', 'PUT', {
        revision: 4,
        data: { ...data, history: [] },
      })
    ).status,
    409,
  );
  assert.deepEqual((await profile('A')).docs.exams.data, data);
  assert.deepEqual((await profile('B')).docs, {});
});

test('login can read a legacy document before the new migration, without replacing the old data', async (t) => {
  const { db, profile } = fixture(t);
  const { namespace } = await profile('legacy');
  const owner = db
    .prepare('SELECT learner_id FROM learners WHERE namespace=?')
    .get(namespace).learner_id;
  const value = { ...empty(), history: [fullAttempt(keys.slice(0, 3), 1)] };
  db.prepare("INSERT INTO progress (learner_id,kind,revision,content) VALUES (?,'exams',1,?)").run(
    owner,
    JSON.stringify(value),
  );
  db.exec('DROP TABLE exam_attempts');
  assert.deepEqual((await profile('legacy')).docs.exams.data, value);
});

test('a historical answer snapshot controls review instead of today’s answer key', () => {
  const ids = keys.slice(0, 2);
  const attempt = fullAttempt(ids, 1);
  attempt.answerKey = answerSnapshot(ids, bank);
  const edited = new Map(bank);
  const first = bank.get(ids[0]);
  edited.set(ids[0], {
    ...first,
    q: { ...first.q, answer: (first.q.answer + 1) % first.q.choices.length },
  });
  assert.equal(summarize(attempt, edited).correct, 2);
  const legacy = { ...attempt, answerKey: undefined };
  assert.equal(summarize(legacy, edited).correct, 1);
  assert.equal(recordedScore(legacy, summarize(legacy, edited).correct), 2);
});
test('delta sync crosses the single request limit and protects prior attempts and revision', async (t) => {
  const { db, profile, request } = fixture(t);
  const { namespace, examChanges } = await profile('tester');
  assert.equal(examChanges, true);
  const ids = keys.slice(0, 200);
  const doc = empty();
  const send = (method, revision, data) =>
    request('tester', namespace, 'progress/exams', method, { revision, data });
  const first = fullAttempt(ids, 1);
  doc.history = [first];
  assert.equal((await send('PUT', 0, doc)).status, 200);
  let revision = 1,
    n = 1;
  const cost = Buffer.byteLength(JSON.stringify(first));
  while (n * cost < examWireLimit + 10000) {
    const next = {
      ...doc,
      history: [...Array.from({ length: 32 }, () => fullAttempt(ids, ++n)), ...doc.history],
    };
    const patch = examChange(doc.history, next);
    assert.equal(patch.history.length, 32);
    assert.equal((await send('PATCH', revision, patch)).status, 200);
    if (revision === 1) {
      assert.equal((await send('PATCH', revision, patch)).status, 200);
      assert.equal((await send('PATCH', revision, empty())).status, 409);
      assert.equal((await send('PATCH', revision + 1, patch)).status, 409);
      const active = newAttempt(ids, 'Bài cũ', 'custom', 0, 1);
      active.id = first.id;
      assert.equal((await send('PATCH', revision + 1, { ...empty(), active })).status, 409);
    }
    revision++;
    doc.history = next.history;
  }
  assert.equal(examChange(doc.history, { ...doc, history: doc.history.slice(1) }), null);
  assert.equal(examChange(doc.history, { ...doc, history: doc.history.slice().reverse() }), null);
  assert.equal(examChange(null, doc), null);
  assert.ok(Buffer.byteLength(JSON.stringify(doc)) > examWireLimit);
  assert.equal((await send('PUT', revision, doc)).status, 413);
  const metadata = examChange(doc.history, { ...doc, notes: { [ids[0]]: 'Ôn từ mới' } });
  assert.deepEqual(metadata.history, []);
  assert.equal((await send('PATCH', revision, metadata)).status, 200);
  const preview = await (await request('tester', namespace, 'me?exam=preview', 'GET')).json();
  assert.equal(preview.docs.exams.historyIncomplete, true);
  assert.equal(preview.docs.exams.data.history.length, 1);
  const loaded = (await profile('tester')).docs.exams;
  assert.equal(loaded.revision, revision + 1);
  assert.deepEqual(
    loaded.data.history.map((a) => a.id),
    doc.history.map((a) => a.id),
  );
  assert.equal(loaded.data.notes[ids[0]], 'Ôn từ mới');
  assert.equal(db.prepare('SELECT count(*) n FROM exam_attempts').get().n, n);
});
