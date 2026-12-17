import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sentenceHint, vocabChecks, usageAdvice } from '../dist/client/vocab-check.mjs';
import {
  firstEncounter,
  indexBank,
  newAttempt,
} from '../dist/client/features/exams/exam-engine.mjs';
import { paperTwo } from '../dist/client/features/exams/paper-two.mjs';
import { practiceBank, planFor, choose } from '../dist/client/course.mjs';
import { resultRow, pendingDrafts, draftStore } from '../dist/client/return-point.js';
import { stages, validDiagnostics } from '../dist/client/goals-model.mjs';
import { placement } from '../dist/client/placement.mjs';
import { mergeDocs, validDocument } from '../dist/client/features/account/transfer-model.mjs';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import { grade, bank } from '../server/grading.mjs';
const data = (name) =>
  JSON.parse(readFileSync(new URL('../dist/client/data/' + name + '.json', import.meta.url)));
const words = ['work', 'commerce', 'life'].flatMap(data);
const example = (t, level, n = 2, seed = 1) => ({
  version: 1,
  at: 100,
  day: '2026-12-17',
  level,
  seed,
  votes: placement(t, seed).map((q, i) => (i < n ? q.right : -1)),
});
test('completion and API agree on all 600 examples, missing words, repeated words and phrase boundaries', () => {
  assert.equal(words.length, 600);
  for (const [index, { word, example: text }] of words.entries()) {
    assert.equal(sentenceHint(word, text), '', word);
    const rows = grade({ kind: 'vocab', index, text }).checks;
    assert.deepEqual(rows, vocabChecks(word.toLowerCase(), text));
    assert.ok(rows[0].pass && rows[1].pass, word);
    assert.ok(sentenceHint(word, [word, word, word].join(' ')), word);
  }
  assert.match(sentenceHint('stationery', 'I like music.'), /thiếu/);
  assert.ok(sentenceHint('late', 'I used chocolate today.'));
  assert.ok(sentenceHint('check in', 'I check the suitcase in.'));
  assert.ok(sentenceHint('deadline', 'deadline 123 456'));
  assert.equal(sentenceHint('check in', 'Please check in.'), '');
  assert.equal(sentenceHint('payee', 'Check the payee’s name.'), '');
  assert.match(usageAdvice('deadline', 'I eat a deadline.'), /meet a deadline/);
});
test('a finished check reports actual performance, never the previously selected level', () => {
  const hsk = example('hsk', '5');
  const row = resultRow('hsk', hsk);
  assert.match(row.detail, /2\/14 đúng · Gợi ý HSK 2/);
  assert.doesNotMatch(row.detail, /HSK 5|Đã hoàn thành/);
  const p = choose(planFor(), 'hsk', '5');
  const rows = pendingDrafts(p, {}, draftStore(null, 'test'), { hsk });
  assert.deepEqual(rows, [row]);
  assert.equal(p.levels.hsk, '5');
  for (const t of ['hsk', 'jlpt', 'chess', 'toeic', 'aptis']) {
    const v = example(t, stages(t)[0].id);
    assert.ok(validDiagnostics({ [t]: v }));
    assert.ok(!validDiagnostics({ [t]: { ...v, votes: v.votes.slice(1) } }));
    assert.ok(!validDiagnostics({ [t]: { ...v, seed: 12 } }));
  }
  assert.ok(!validDiagnostics({ hsk: { ...hsk, score: 14 } }));
  assert.ok(!validDiagnostics({ hsk: { ...hsk, votes: Array(14).fill(3) } }));
  const newer = { ...hsk, at: 200, level: '3' };
  assert.deepEqual(mergeDocs('diagnostics', { hsk: newer }, { hsk }), { hsk: newer });
});
test('separate placement document persists across account reloads, without a schedule or access from a second user', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const origin = 'https://mew.example';
  const call = (user, path, options) =>
    handleApi(new Request(origin + path, options), binding, user);
  const me = async (user) => (await call(user, '/api/me')).json();
  const a = await me('alice'),
    b = await me('bob'),
    results = { hsk: example('hsk', '5') };
  const put = (namespace, data, revision = 0) =>
    call('alice', '/api/progress/diagnostics', {
      method: 'PUT',
      headers: { origin, 'Content-Type': 'application/json', 'X-Mochi-Learner': namespace },
      body: JSON.stringify({ data, revision }),
    });
  assert.equal((await put(b.namespace, results)).status, 403);
  assert.equal((await put(a.namespace, results)).status, 200);
  assert.equal((await put(a.namespace, { hsk: example('hsk', '5', 8) })).status, 409);
  const fresh = await me('alice');
  assert.deepEqual(fresh.docs.diagnostics.data, results);
  assert.equal(fresh.docs.goals, undefined);
  assert.equal((await me('bob')).docs.diagnostics, undefined);
  assert.equal((await put(a.namespace, { hsk: { ...results.hsk, level: 'fake' } }, 1)).status, 400);
});
test('the old 200-item sequence is still reviewable and the 46 retained items count as previously seen', () => {
  const base = data('exam'),
    short = practiceBank(data('pathways'), words, data('audio')).groups.filter((g) =>
      /^s\d\d-/.test(g.id),
    );
  const read = base.filter((g) => g.part === 7);
  const oldIds = [
    ...indexBank([
      ...base.filter((g) => g.part <= 3),
      ...short.filter((g) => g.part === 4).slice(0, 30),
      ...short.filter((g) => g.part === 7),
      read.find((g) => g.questions.length === 3),
      ...read.slice(-3),
    ]).keys(),
    ...paperTwo().filter((id) => [5, 6].includes(bank.get(id).g.part)),
  ];
  assert.equal(oldIds.length, 200);
  const old = {
    ...newAttempt(oldIds, 'Đề tổng hợp 02', 'full', 45, 1),
    end: 200,
    section: 'reading',
  };
  assert.ok(
    validDocument('exams', { active: null, history: [old], mistakes: {}, notes: {} }, { bank }),
  );
  const answers = Object.fromEntries(oldIds.map((id) => [id, bank.get(id).q.answer]));
  assert.equal(grade({ kind: 'exam', ids: oldIds, answers }).correct, 200);
  const latest = { id: 'new', ids: paperTwo(), end: 400 };
  assert.equal(firstEncounter(paperTwo(), [latest, old], latest).length, 154);
  assert.equal(firstEncounter(old.ids, [latest, old], old).length, 200);
  assert.equal(firstEncounter(paperTwo(), [latest, old]).length, 0);
});
test('hosted guest keeps a completed report in another tab only with consent, independently from account data', async (t) => {
  const memory = () => {
    const m = new Map();
    return {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => m.set(k, v),
      removeItem: (k) => m.delete(k),
    };
  };
  const originals = Object.getOwnPropertyDescriptors(globalThis);
  const fixtures = {
    localStorage: memory(),
    sessionStorage: memory(),
    document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] },
    window: { addEventListener() {} },
    fetch: async () => Response.json({ signedIn: false, provider: 'supabase' }),
  };
  for (const [key, value] of Object.entries(fixtures))
    Object.defineProperty(globalThis, key, { value, writable: true, configurable: true });
  t.after(() => {
    for (const key of Object.keys(fixtures)) {
      if (originals[key]) Object.defineProperty(globalThis, key, originals[key]);
      else delete globalThis[key];
    }
  });
  let counter = 0;
  async function open() {
    globalThis.sessionStorage = memory();
    const a = await import('../dist/client/features/account/account.js?guest=' + counter++);
    await a.loadAccount();
    return a;
  }
  const a = await open(),
    d = { hsk: example('hsk', '5') };
  a.saveDoc('diagnostics', d);
  assert.equal(a.keptOnDevice(), false);
  assert.equal((await open()).readDoc('diagnostics'), undefined);
  assert.equal(a.keepPlacement(true), true);
  const other = await open();
  assert.deepEqual(other.readDoc('diagnostics'), d);
  assert.deepEqual(other.readDoc('goals'), undefined);
  assert.equal(other.keepPlacement(false), true);
  assert.equal((await open()).readDoc('diagnostics'), undefined);
});
