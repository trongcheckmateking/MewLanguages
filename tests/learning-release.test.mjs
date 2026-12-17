import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { backup } from 'node:sqlite';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import { withQuota } from '../server/tutor.mjs';
import { bank } from '../server/grading.mjs';
import { courses } from '../dist/client/course.mjs';
import { modules } from '../dist/client/modules.mjs';
import { stories } from '../dist/client/features/stories/story-content.mjs';
import {
  startStory,
  validStories,
  storyResult,
  storyMove,
  reviewDay,
  dueStory,
  chunks,
} from '../dist/client/features/stories/story-model.mjs';
import { newJourney, checkpoint, validJourney } from '../dist/client/journey.mjs';
import {
  previewChanges,
  mergeDocs,
  validDocument,
  storeContent,
} from '../dist/client/features/account/transfer-model.mjs';
import { limits } from '../dist/client/progress-schema.mjs';
import { placement } from '../dist/client/placement.mjs';
import { diagnosticAdvice } from '../dist/client/goals-model.mjs';
import { exchange } from '../dist/client/talk-goals.mjs';
import { scenes } from '../dist/client/features/speaking/dialogue-model.mjs';
import { vocabChecks } from '../dist/client/vocab-check.mjs';
import {
  optionOrder,
  questionOrder,
  newAttempt,
  indexBank,
  summarize,
} from '../dist/client/features/exams/exam-engine.mjs';
import { paperTwo } from '../dist/client/features/exams/paper-two.mjs';
import { engineInfo, reviewLoss, profiles } from '../dist/client/analysis.js';
import { endgames } from '../dist/client/endgames.mjs';
import { initial, play, legal, ending } from '../dist/client/chess-engine.mjs';

const all = Object.values(courses).flatMap((c) => c.levels.map((l) => l.id));
const complete = (r, day) => [0, 1, 2].reduce((x, i) => storyMove(x, 'pass', day, i + 1), r);
test('all 22 episodes have unique targets, complete glosses, sound cues, scrambled chunks and transfer tasks', () => {
  assert.equal(all.length, 22);
  assert.deepEqual(Object.keys(exchange).sort(), [...all].sort());
  assert.equal(new Set(Object.values(exchange).map((x) => x.sample)).size, 22);
  for (const level of all) {
    const e = exchange[level];
    assert.ok(e.question && e.task && e.sample);
    if (/^[0-9n]/.test(level)) assert.ok(e.askReading && e.replyReading);
  }
  assert.deepEqual(Object.keys(stories).sort(), [...all].sort());
  for (const k of ['title', 'sentence', 'example', 'setup', 'create', 'punch'])
    assert.equal(new Set(Object.values(stories).map((s) => s[k])).size, 22, k);
  for (const s of Object.values(stories)) {
    const en = s.locale.startsWith('en');
    for (const text of [
      s.title,
      s.goal,
      s.term,
      s.meaning,
      s.translation,
      s.context,
      s.hint,
      ...s.choices,
      ...s.options,
      ...s.reasons,
      ...s.words,
      ...(en ? [] : [s.reading, s.sound, s.extraReading]),
    ]) {
      assert.ok(text?.trim() && !text.includes('undefined'), s.level);
    }
    assert.equal(new Set(s.words).size, s.words.length);
    assert.equal(s.choices[0], s.words.join(en ? ' ' : ''));
    assert.equal(s.example, s.before + s.options[0] + s.after);
    assert.ok(s.words.length > 1);
    for (const step of [0, 2]) {
      assert.equal(new Set(step === 0 ? s.choices : s.options).size, 3);
      for (const i of [0, 1, 2]) assert.equal(storyResult(s, step, i), i === 0);
    }
    assert.ok(
      !storyResult(
        s,
        1,
        chunks(s.words, () => 0.999999),
      ),
    );
    assert.ok(
      storyResult(
        s,
        1,
        s.words.map((_, i) => i),
      ),
    );
  }
});
test('completion needs three passes, reviews do not advance early, mistakes reset intervals', () => {
  const a = storyMove(startStory(), 'retry', '2026-12-17');
  assert.equal(a.step, 0);
  assert.equal(a.miss, 1);
  const b = complete(a, '2026-12-17');
  assert.equal(reviewDay(b), '2026-12-18');
  const playAgain = (row, day) => complete(storyMove(row, 'replay', day), day);
  assert.equal(playAgain(b, '2026-12-17').gap, 0);
  assert.ok(dueStory(b, '2026-12-18'));
  const c = playAgain(b, '2026-12-18');
  assert.equal(reviewDay(c), '2026-12-21');
  const d = storyMove(storyMove(c, 'replay', '2026-12-21'), 'retry', '2026-12-21');
  assert.equal(reviewDay(complete(d, '2026-12-21')), '2026-12-22');
  assert.ok(!validStories({ n5: { ...b, step: 7 } }));
  assert.ok(!validStories({ bogus: b }));
  assert.ok(!validStories({ t0: { ...b, last: '2026-02-29' } }));
});
test('old journeys load and per-level story progress merges by time', () => {
  const old = newJourney();
  assert.ok(validJourney(old));
  const row = complete(startStory(), '2026-12-17');
  const a = checkpoint(
    { ...old, stories: { t0: row } },
    { track: 'toeic', level: 't0', route: 'stories/toeic/t0', time: 1000 },
  );
  const b = { ...old, stories: { t0: { ...startStory(), at: 1 }, n4: row } };
  const merged = mergeDocs('journey', a, b);
  assert.ok(validDocument('journey', merged));
  assert.deepEqual(merged.stories, { t0: row, n4: row });
  assert.ok(!validJourney({ ...a, recent: [{ ...a.recent[0], track: 'jlpt' }] }));
  assert.ok(
    validDocument('journey', { ...old, stories: Object.fromEntries(all.map((l) => [l, row])) }),
  );
});
test('one wrong or skipped item with later evidence gets a provisional trial, unlike missing answers or repeated misses', () => {
  for (const [t, c] of Object.entries(courses)) {
    const qs = placement(t, 0),
      votes = qs.map((q) => q.right);
    votes[0] = (votes[0] + 1) % 3;
    const advice = diagnosticAdvice(t, qs, votes);
    assert.equal(advice.verify, c.levels[0].id);
    assert.equal(advice.id, c.levels.at(-2).id);
    const skipped = diagnosticAdvice(t, qs, [-1, ...votes.slice(1)]);
    assert.deepEqual(skipped, { ...advice, skipped: true });
    assert.equal(advice.skipped, false);
    assert.equal(diagnosticAdvice(t, qs, [undefined, ...votes.slice(1)]).id, c.levels[0].id);
    votes[2] = (votes[2] + 1) % 3;
    assert.equal(diagnosticAdvice(t, qs, votes).id, c.levels[0].id);
    assert.equal(
      new Set(c.levels.map((l) => scenes(l.id)[0].items[0].criterion)).size,
      c.levels.length,
    );
    assert.ok(
      c.levels.every((l) =>
        scenes(l.id)
          .slice(0, 6)
          .every((s) => s.items.every((i) => i.follow)),
      ),
    );
  }
});
test('surface checker recognizes taught variants without accepting substrings or repetition', () => {
  for (const [word, text] of [
    ['invoice', 'I sent two invoices yesterday.'],
    ['follow up', 'I followed up yesterday.'],
    ['send', 'I sent a memo.'],
  ])
    assert.ok(vocabChecks(word, text).every((x) => x.pass));
  assert.equal(vocabChecks('invoice', 'The preinvoices arrived.')[0].pass, false);
  assert.equal(vocabChecks('deadline', 'Deadline deadlines deadline.')[1].pass, false);
  assert.ok(vocabChecks('deadline', 'Our deadline eats pizza.').some((x) => !x.pass));
});
const first = [
  ...indexBank(
    JSON.parse(readFileSync(new URL('../dist/client/data/exam.json', import.meta.url))),
  ).keys(),
];
const second = paperTwo();
test('both papers shuffle display only, leave spoken letters fixed and avoid short repeated answer patterns', () => {
  for (const ids of [first, second]) {
    const a = { ...newAttempt(ids, 'Đề thử', 'custom', 0), id: 'fixed-attempt' };
    for (let p = 1; p <= 7; p++) {
      const keys = [];
      for (const id of ids) {
        const item = bank.get(id);
        if (item.g.part !== p) continue;
        const o = questionOrder(a, item);
        const original = questionOrder({ id: 'legacy' }, item);
        assert.deepEqual(
          original,
          item.q.choices.map((_, i) => i),
        );
        assert.deepEqual(o, questionOrder({ ...a }, item));
        if (p <= 2) assert.deepEqual(o, original);
        keys.push(o.indexOf(item.q.answer));
        a.answers[id] = o[keys.at(-1)];
      }
      if (p >= 3)
        for (let n = 1; n <= keys.length / 2; n++)
          assert.ok(!keys.every((k, i) => k === keys[i % n]), 'Part ' + p);
    }
    assert.equal(summarize(a, bank).correct, 200);
    assert.equal(summarize({ ...a, order: undefined }, bank).correct, 200);
  }
  const patterns = modules.map((u) =>
    u.questions.map((q, i) => optionOrder('replay' + u.id + i, 3).indexOf(q.answer)).join(''),
  );
  assert.ok(new Set(patterns).size >= 45);
});
const blank = () => ({ active: null, history: [], notes: {}, mistakes: {}, mini: 0 });
test('merge joins only compatible drafts with priority for local conflicts', () => {
  const a = blank(),
    b = blank();
  a.active = newAttempt(first, 'Đề 01', 'full', 45);
  b.active = structuredClone(a.active);
  a.active.answers[first[0]] = 0;
  b.active.answers[first[0]] = 2;
  b.active.answers[first[1]] = 1;
  b.active.flags[first[3]] = true;
  const merged = previewChanges({ exams: a }, { exams: b }, { bank })[0].combined;
  assert.deepEqual(merged.active.answers, { [first[0]]: 0, [first[1]]: 1 });
  assert.ok(merged.active.flags[first[3]]);
  b.active.section = 'reading';
  assert.deepEqual(mergeDocs('exams', a, b).active, a.active);
});
test('provider failures refund personal calls while retaining the global cap', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const run = (send) =>
    withQuota({ MEW_AI_PER_DAY: 1, MEW_AI_TOTAL_PER_DAY: 3 }, binding, 'person', send);
  assert.equal(
    (
      await run(() => {
        throw Error('simulated');
      })
    )[0],
    502,
  );
  assert.equal((await run(() => true))[0], 200);
  assert.equal((await run(() => true))[0], 429);
  assert.equal(db.prepare('SELECT sum(calls) AS total FROM ai_usage').get().total, 2);
  const env = { MEW_AI_TOTAL_PER_DAY: 3 };
  assert.equal((await withQuota(env, binding, 'other', () => true))[0], 200);
  assert.equal((await withQuota(env, binding, 'third', () => true))[0], 429);
});
test('new puzzle compositions have one legal mate each and Stockfish scores use White perspective', () => {
  assert.equal(endgames.length, 60);
  for (const { s } of endgames.slice(12))
    assert.equal(legal(s).filter((m) => ending(play(s, m)).includes('chiếu hết')).length, 1);
  const s = initial(),
    after = play(s, legal(s)[0]);
  assert.deepEqual(
    profiles.map((p) => p.depth),
    [9, 15, 21],
  );
  assert.equal(engineInfo('info depth 9 score cp 52 nodes 7 pv e2e4 e7e5', s).white, 52);
  assert.equal(engineInfo('info depth 9 score cp 38 nodes 7 pv e7e5', after).white, -38);
  assert.equal(engineInfo('info depth 11 score cp 20 pv a1h8', s), null);
  assert.ok(reviewLoss(100, -70, 0));
  assert.equal(reviewLoss(100, -70, 1), null);
});
test('large mixed paper histories round-trip via API, portable backup, import, undo and a fresh SQLite restore', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'mew-check-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  const origin = 'https://example.invalid';
  const api = async (db, path, method = 'GET', data, ns = '', owner = 'qa-1') =>
    handleApi(
      new Request(origin + '/api/' + path, {
        method,
        headers: { origin, 'content-type': 'application/json', 'X-Mochi-Learner': ns },
        body: data ? JSON.stringify(data) : undefined,
      }),
      db,
      owner,
    );
  const d = blank();
  for (let i = 0; i < 300; i++) {
    const ids = i % 2 ? first : second;
    const a = newAttempt(ids, 'Luyện đề', 'custom', 0, 100 + i);
    for (const id of ids) a.answers[id] = bank.get(id).q.answer;
    a.flags[ids[5]] = true;
    a.end = a.start + 60;
    a.score = 200;
    a.verified = true;
    d.history.push(a);
  }
  assert.ok(Buffer.byteLength(JSON.stringify(d)) > limits.exams);
  assert.ok(Buffer.byteLength(storeContent('exams', d, bank)) < limits.exams);
  assert.ok(validDocument('exams', d, { bank }));
  const { db, binding } = openDatabase(join(dir, 'original.db'));
  const restoredPath = join(dir, 'restored.db');
  try {
    const { namespace: ns } = await (await api(binding, 'me')).json();
    const save = await api(binding, 'progress/exams', 'PUT', { revision: 0, data: d }, ns);
    assert.equal(save.status, 200);
    assert.equal(
      (await api(binding, 'progress/exams', 'PUT', { revision: 0, data: d }, ns)).status,
      200,
    );
    assert.equal(
      (
        await api(
          binding,
          'transfers',
          'POST',
          { previous: null, changes: { exams: { revision: 1, data: blank() } } },
          ns,
        )
      ).status,
      201,
    );
    const { backup: point } = await (await api(binding, 'transfers', 'GET', null, ns)).json();
    const snapshot = await (
      await api(binding, 'transfers?backup=' + point.id, 'GET', null, ns)
    ).json();
    assert.deepEqual(snapshot.docs.exams, d);
    assert.equal((await api(binding, 'transfers/undo', 'POST', { id: point.id }, ns)).status, 200);
    assert.equal(
      (
        await api(
          binding,
          'transfers',
          'POST',
          { previous: null, changes: { exams: { revision: 3, data: d } } },
          ns,
        )
      ).status,
      201,
    );
    await backup(db, restoredPath);
  } finally {
    db.close();
  }
  const fresh = openDatabase(restoredPath);
  try {
    assert.equal(fresh.db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
    const result = await (await api(fresh.binding, 'me')).json();
    assert.deepEqual(result.docs.exams.data, d);
    assert.deepEqual(
      (await (await api(fresh.binding, 'me', 'GET', null, '', 'qa-2')).json()).docs,
      {},
    );
  } finally {
    fresh.db.close();
  }
});
