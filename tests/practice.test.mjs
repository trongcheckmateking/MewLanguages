import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import { modules } from '../dist/client/modules.mjs';
import { targetFor, checklist, forLevel } from '../dist/client/targets.mjs';
import {
  checkDrill,
  kanaRows,
  questionsFor,
  optionsFor,
  validPractice,
} from '../dist/client/drills.mjs';
import { openDatabase } from '../scripts/sqlite.mjs';
const lessons = modules.filter((u) => u.track !== 'toeic');
const origin = 'https://practice.example';
const headers = { 'content-type': 'application/json', origin };
const post = (path, payload, h = {}) =>
  new Request(origin + path, {
    method: 'POST',
    headers: { ...headers, ...h },
    body: JSON.stringify(payload),
  });
test('all skill drills have distinct choices and are graded by the built Worker', async () => {
  assert.equal(kanaRows.length, 46);
  for (const i of [0, 1]) assert.equal(new Set(kanaRows.map((row) => row[i])).size, 46);
  for (const u of lessons)
    for (const skill of optionsFor(u.track)) {
      const qs = questionsFor(u.id, skill);
      assert.ok(qs.length > 1, u.id);
      for (const q of qs) {
        assert.equal(new Set(q.choices).size, 3);
        assert.ok(q.label && q.choices[q.answer] && q.why, u.id);
        if (skill === 'listening') assert.ok(q.sound);
      }
      const answers = qs.map((q) => q.answer),
        body = { kind: 'drill', id: u.id, skill, answers };
      const result = await worker.fetch(post('/api/grade', body), {});
      assert.equal((await result.json()).score, 100);
      assert.equal(checkDrill(u.id, skill, answers.slice(1)), null);
      assert.ok(validPractice({ [u.id + '.' + skill]: { answers, best: qs.length } }));
    }
  assert.equal(checkDrill('j5', 'constructor', []), null);
});
test('skill goals and checks work at every level, with specific feedback on Speaking A2', () => {
  for (const u of lessons)
    for (const kind of ['speaking', 'writing', 'vocab']) {
      const task = targetFor(u.id, kind, kind === 'vocab' ? 4 : 0);
      assert.ok(task.goal && task.prompt && task.target && task.frame);
      assert.ok(validPractice({ [task.key]: { text: 'hello', done: false } }));
      const result = checklist(task, u.source);
      assert.doesNotMatch(JSON.stringify(result), /undefined|NaN/);
      assert.ok(result.checks.every((c) => c.label && typeof c.pass === 'boolean'));
    }
  const a2 = forLevel('aptis', 'a2');
  assert.equal(a2.length, 4);
  assert.equal(new Set(a2.flatMap((u) => u.words.map((w) => w[0]))).size, 20);
  const a = targetFor('a21', 'speaking');
  assert.ok(
    checklist(
      a,
      'I missed my bus today. Could we meet outside the library at six tomorrow instead?',
    ).checks.every((c) => c.pass),
  );
  assert.match(checklist(a, 'Hi!').checks[0].label, /15 từ/);
  assert.match(checklist(targetFor('a21', 'writing'), 'Hi').checks[0].label, /25 từ/);
  assert.equal(
    checklist(targetFor('a21', 'vocab', 2), 'I went to the library.').checks[0].pass,
    true,
  );
  assert.equal(checklist(targetFor('a21', 'vocab', 2), 'I went home.').checks[0].pass, false);
  assert.equal(targetFor('a21', 'vocab', 5), null);
  assert.equal(targetFor('a21', 'speaking', 3), null);
  assert.equal(targetFor('t6x', 'speaking'), null);
});
test('practice drafts are private and schema-checked on the server', async (t) => {
  const { db, binding: DB } = openDatabase();
  t.after(() => db.close());
  const me = async (id) =>
    (
      await worker.fetch(
        new Request(origin + '/api/me', { headers: { 'oai-authenticated-user-id': id } }),
        { DB },
      )
    ).json();
  const { namespace } = await me('user1');
  const put = async (data, id = 'user1') =>
    worker.fetch(
      new Request(origin + '/api/progress/practice', {
        method: 'PUT',
        headers: { ...headers, 'x-mochi-learner': namespace, 'oai-authenticated-user-id': id },
        body: JSON.stringify({ data, revision: 0 }),
      }),
      { DB },
    );
  const data = {
    'h1.grammar': { answers: [2, 0], best: 1 },
    'a21.vocab.1': { text: 'I am outside.', done: true },
  };
  await me('user2');
  assert.equal((await put(data, 'user2')).status, 403);
  for (const bad of [
    { 'a21.writing': { text: 'a'.repeat(3001), done: true } },
    { 'j5.script': { answers: [], best: 100 } },
    { 'h1.vocab.5': { text: '', done: false } },
    { 'other.speaking': { text: 'x', done: false } },
  ])
    assert.equal((await put(bad)).status, 400);
  assert.equal((await put(data)).status, 200);
  assert.deepEqual((await me('user1')).docs.practice.data, data);
  assert.deepEqual((await me('user2')).docs, {});
});
test('hosted AI checks consent, user and budgets and uses server-selected A2 and HSK tasks', async (t) => {
  const { db, binding: DB } = openDatabase();
  t.after(() => db.close());
  const env = { DB, OPENAI_API_KEY: 'mock', MEW_AI_TOTAL_PER_DAY: '2' };
  const id = { 'oai-authenticated-user-id': 'learner' };
  const me = async (cfg) =>
    (await worker.fetch(new Request(origin + '/api/me', { headers: id }), cfg)).json();
  assert.equal((await me({ DB })).ai, undefined);
  const user = await me(env);
  assert.equal(user.ai, true);
  const auth = { ...id, 'x-mochi-learner': user.namespace };
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    calls.push(JSON.parse(options.body));
    const response = {
      criteria: Array.from({ length: 4 }, () => ({
        points: 4,
        evidence: 'Test',
        advice: 'Try again',
      })),
      revision: 'Test',
      next: 'Test',
    };
    return Response.json({ choices: [{ message: { content: JSON.stringify(response) } }] });
  });
  const send = (input, h = auth, config = env) =>
    worker.fetch(post('/api/grade/ai', input, h), config);
  const msg = {
    unit: 'h3',
    kind: 'vocab',
    word: 3,
    text: '我坐地铁。',
    consent: true,
    target: 'wrong-level',
  };
  assert.equal((await send(msg, auth, { DB })).status, 503);
  assert.equal((await send(msg, {})).status, 401);
  assert.equal((await send(msg, id)).status, 403);
  assert.equal((await send({ ...msg, consent: false })).status, 400);
  assert.equal((await send({ ...msg, unit: 'wrong' })).status, 400);
  assert.equal((await send({ ...msg, word: -2 })).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await (await send(msg)).json()).target, 'HSK 3');
  assert.match(calls[0].messages[0].content, /地铁/);
  assert.doesNotMatch(calls[0].messages[0].content, /wrong-level/);
  const wav = Buffer.alloc(32044);
  wav.write('RIFF');
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(16000, 24);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(32000, 40);
  const res = await send({
    unit: 'a21',
    kind: 'speaking',
    audio: wav.toString('base64'),
    consent: true,
  });
  assert.equal((await res.json()).target, 'A2');
  assert.match(calls[1].messages[0].content, /20–30 giây/);
  assert.equal(calls[1].messages[1].content[0].type, 'input_audio');
  assert.equal((await send(msg)).status, 429);
  assert.equal(calls.length, 2);
});
