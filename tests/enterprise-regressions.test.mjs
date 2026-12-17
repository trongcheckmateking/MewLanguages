import test from 'node:test';
import assert from 'node:assert/strict';
import { syncQueue } from '../dist/client/features/account/sync-queue.mjs';
import { draftStore, checkSlot, readyCheck, pendingDrafts } from '../dist/client/return-point.js';
import { placement } from '../dist/client/placement.mjs';
import { choose, planFor } from '../dist/client/course.mjs';
import { grade, bank } from '../server/grading.mjs';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';

const origin = 'https://mew.example';
test('an oversized exam and a conflict cannot starve plan updates; local exam data stays intact', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const call = (path, options) =>
    handleApi(new Request(origin + path, options), binding, 'synthetic');
  const { namespace } = await (await call('/api/me')).json();
  const exam = { history: [{ data: 'x'.repeat(1200001) }], active: null, mistakes: {}, notes: {} };
  const plan = { path: 'foundation', name: 'Fixture', minutes: 30 };
  const values = { exams: exam, plan };
  const revisions = new Map(),
    sent = [];
  const queue = syncQueue({
    revisions,
    snapshot: (k) => JSON.stringify(values[k]),
    put: async (k, revision, data) => {
      const r = await call('/api/progress/' + k, {
        method: 'PUT',
        headers: { origin, 'content-type': 'application/json', 'x-mochi-learner': namespace },
        body: JSON.stringify({ revision, data: JSON.parse(data) }),
      });
      sent.push([k, r.status]);
      return { status: r.status, ...(await r.json()) };
    },
  });
  queue.mark('exams');
  queue.mark('plan');
  assert.equal(await queue.flush(), false);
  assert.deepEqual(sent, [
    ['exams', 413],
    ['plan', 200],
  ]);
  assert.equal(queue.issues.get('exams'), 413);
  assert.deepEqual([...queue.dirty], ['exams']);
  assert.equal(values.exams, exam);
  assert.deepEqual((await (await call('/api/me')).json()).docs.plan.data, plan);
  values.exams = { ...exam, history: [] };
  assert.equal(await queue.flush(), true);
  assert.equal(queue.issues.size, 0);
  revisions.set('exams', 0);
  values.exams = { ...values.exams, notes: { [[...bank.keys()][0]]: 'local edit' } };
  values.plan = { ...plan, minutes: 45 };
  queue.mark('exams');
  queue.mark('plan');
  assert.equal(await queue.flush(), false);
  assert.deepEqual(sent.slice(-2), [
    ['exams', 409],
    ['plan', 200],
  ]);
  assert.deepEqual((await (await call('/api/me')).json()).docs.plan.data, values.plan);
});

test('a network interruption is bounded; changed identity stops all remaining writes', async () => {
  const sent = [],
    snapshot = (k) => JSON.stringify(k);
  let offline = true;
  const queue = syncQueue({
    revisions: new Map(),
    snapshot,
    put: async (k) => {
      sent.push(k);
      if (k === 'exams') {
        if (offline) throw Error('offline');
        return { status: 403 };
      }
      return { status: 200, revision: 1 };
    },
  });
  queue.mark('exams');
  queue.mark('plan');
  assert.equal(await queue.flush(), false);
  assert.deepEqual(sent, ['exams', 'plan']);
  offline = false;
  queue.mark('study');
  assert.equal(await queue.flush(), false);
  assert.deepEqual(sent, ['exams', 'plan', 'exams']);
  assert.equal(queue.stopped, true);
});

test('a completed HSK placement result remains available after same-tab reload only', () => {
  const data = new Map(),
    storage = {
      getItem: (k) => data.get(k),
      setItem: (k, v) => data.set(k, v),
      removeItem: (k) => data.delete(k),
    };
  const today = '2026-12-16',
    result = {
      level: '1',
      seed: 1,
      round: 0,
      method: 'mixed',
      votes: placement('hsk', 1).map((x) => x.right),
    };
  assert.equal(result.votes.length, 14);
  checkSlot(draftStore(storage, 'A', today), 'hsk', false, '1').put(result);
  const reopened = draftStore(storage, 'A', today),
    restored = checkSlot(reopened, 'hsk', false, '1').read();
  assert.deepEqual(restored.votes, result.votes);
  assert.equal(readyCheck(restored, { start: '1' }, false), true);
  assert.equal(
    pendingDrafts(choose(planFor(), 'hsk', '1'), {}, reopened)[0].title,
    'Xem lại kết quả đầu vào',
  );
  assert.equal(checkSlot(draftStore(storage, 'B', today), 'hsk', false, '1').read(), null);
  assert.equal(checkSlot(draftStore(storage, 'A', '2026-12-17'), 'hsk', false, '1').read(), null);
});

test('repeating deadline does not pass as usage and the method names its limitation', () => {
  const repeated = grade({ kind: 'vocab', index: 0, text: 'Deadline deadline deadline.' });
  assert.equal(repeated.method, 'vocab-checklist');
  assert.equal(repeated.checks[1].pass, false);
  assert.ok(repeated.score < 100);
  assert.equal(
    grade({ kind: 'vocab', index: 0, text: 'The deadline is tomorrow.' }).checks[1].pass,
    true,
  );
});
