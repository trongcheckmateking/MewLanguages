import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { handleApi } from '../dist/server/index.js';
import { parseAssessment } from '../server/tutor.mjs';
import { bank } from '../server/grading.mjs';
import { signal } from '../dist/client/voice-metrics.mjs';
import { bonusSets } from '../dist/client/features/exams/bonus-exams.mjs';
import { paths } from '../dist/client/course.mjs';
import { readingFor } from '../dist/client/features/speaking/dialogue-reading.mjs';
import { sceneIds } from '../dist/client/features/speaking/dialogue-model.mjs';
import { nextStep, setPage } from '../dist/client/features/exams/test-shelf.js';
import { draftStore, newestTalk, talkKey } from '../dist/client/return-point.js';

const origin = 'https://learner.test',
  provider = { OPENAI_API_KEY: 'mock' };
const first = {
  consent: true,
  track: 'aptis',
  level: 'a2',
  scene: 'hotel',
  turns: [],
  text: 'I want a room.',
};
const sample = {
  reply: 'For how many nights?',
  revision: 'I would like a room.',
  tip: 'Dùng would like để hỏi lịch sự hơn.',
  heard: '',
  pronunciation: '',
};
const assessment = {
  criteria: Array(4).fill({ points: 4, evidence: 'Câu ngắn', advice: 'Nối ý.' }),
  revision: 'I am here.',
  next: 'Make a longer sentence.',
  corrections: [{ before: 'I is', after: 'I am', reason: 'Chia động từ theo chủ ngữ.' }],
  drill: { phrase: 'I am here', hint: 'Nhấn vào here.' },
};
async function fixture(t) {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const { namespace } = await (
    await handleApi(new Request(origin + '/api/me'), binding, 'A')
  ).json();
  const calls = [];
  let reply = sample;
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    calls.push(JSON.parse(body));
    return Response.json({ choices: [{ message: { content: JSON.stringify(reply) } }] });
  });
  function post(
    data,
    { name = 'dialogue', user = 'A', from = origin, ns = namespace, env = provider } = {},
  ) {
    return handleApi(
      new Request(origin + '/api/' + name, {
        method: 'POST',
        headers: { 'X-Mochi-Learner': ns, origin: from, 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
      binding,
      user,
      env,
    );
  }
  return {
    calls,
    post,
    reply: (value) => {
      reply = value;
    },
  };
}
function wav(seconds = 1, volume = 0.1) {
  const data = Buffer.alloc(44 + seconds * 32000);
  data.write('RIFF');
  data.writeUInt32LE(data.length - 8, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  for (const [i, n] of [
    [20, 1],
    [22, 1],
    [24, 16000],
    [28, 32000],
    [32, 2],
    [34, 16],
  ])
    data.writeUInt16LE(n, i);
  data.write('data', 36);
  data.writeUInt32LE(data.length - 44, 40);
  for (let i = 44; i < data.length; i += 2)
    data.writeInt16LE(Math.floor(32767 * volume * Math.sin(i / 11)), i);
  return data.toString('base64');
}
test('conversation requires a signed-in matching learner, origin, AI, explicit consent, valid level and bounded data', async (t) => {
  const { post, calls } = await fixture(t);
  for (const [opts, code] of [
    [{ user: null }, 401],
    [{ from: 'https://example.test' }, 403],
    [{ ns: 'stale' }, 403],
    [{ env: {} }, 503],
  ]) {
    assert.equal((await post(first, opts)).status, code);
  }
  for (const delta of [
    { consent: false },
    { track: 'hsk' },
    { scene: 'lesson' },
    { scene: 'bogus' },
    { role: 'developer' },
    { turns: [null] },
    { turns: [{ answer: 'A', reply: 'B', system: 'X' }] },
    { text: ' ' },
    { text: 'z'.repeat(381) },
    { audio: wav() },
    { text: undefined, audio: wav(1, 0) },
    { text: undefined, audio: wav(46) },
  ]) {
    assert.equal((await post({ ...first, ...delta })).status, 400);
  }
  assert.equal(calls.length, 0);
  assert.equal((await post(first)).status, 200);
});
test('three chained turns carry only dialogue as user data and share quota with grading', async (t) => {
  const { post, calls, reply } = await fixture(t);
  const turns = [];
  for (let i = 0; i < 3; i++) {
    const text = [first.text, 'Two nights.', 'I prefer the garden.'][i];
    reply({
      ...sample,
      reply: [sample.reply, 'Which view?', 'Enjoy your stay.'][i],
      pronunciation: 'irrelevant',
    });
    const result = await post({ ...first, text, turns });
    assert.equal(result.status, 200);
    const row = await result.json();
    assert.equal(row.answer, text);
    assert.equal(row.pronunciation, '');
    assert.equal(row.done, i === 2);
    const call = calls[i];
    assert.equal(call.store, false);
    assert.equal(call.response_format.json_schema.strict, true);
    assert.match(call.messages[0].content, /How can I help you today/);
    assert.equal(call.messages[0].content.includes(first.text), false);
    assert.deepEqual(JSON.parse(call.messages[1].content[0].text), { prior: turns, latest: text });
    turns.push({ answer: row.answer, reply: row.reply });
  }
  assert.equal((await post({ ...first, turns })).status, 400);
  assert.equal(
    (
      await post(
        { kind: 'writing', level: 'a2', scene: 'hotel', step: 0, text: first.text, consent: true },
        { name: 'grade/ai' },
      )
    ).status,
    429,
  );
  assert.equal(calls.length, 3);
});
test('voice turns use audio, reject malformed AI responses and handle uncertain speech', async (t) => {
  const { calls, post, reply } = await fixture(t);
  const item = { ...first, text: undefined, track: 'jlpt', level: 'n5', audio: wav() };
  reply({ ...sample, heard: 'こんにちは', pronunciation: 'Giữ nhịp đều.' });
  const response = await (await post(item)).json();
  assert.equal(response.answer, 'こんにちは');
  assert.equal(response.pronunciation, 'Giữ nhịp đều.');
  assert.equal(calls[0].messages[1].content[1].input_audio.data, item.audio);
  assert.match(calls[0].messages[0].content, /ja-JP/);
  reply(sample);
  assert.deepEqual(await (await post(item)).json(), { unclear: true });
  reply({ ...sample, tip: 42 });
  assert.equal((await post(first)).status, 502);
});
test('AI edits must cite the submission and read-aloud assessment has its own reference', async (t) => {
  const result = parseAssessment('writing', JSON.stringify(assessment), 'I is here.');
  assert.equal(result.score, 80);
  assert.deepEqual(result.corrections, assessment.corrections);
  assert.deepEqual(
    parseAssessment('writing', JSON.stringify(assessment), 'I am here.').corrections,
    [],
  );
  for (const v of [{ drill: {} }, { corrections: Array(4).fill(assessment.corrections[0]) }]) {
    assert.throws(() =>
      parseAssessment('writing', JSON.stringify({ ...assessment, ...v }), 'I is here.'),
    );
  }
  const { post, calls, reply } = await fixture(t);
  reply(assessment);
  const item = {
    kind: 'speaking',
    level: 't200',
    scene: 'cafe',
    step: 0,
    consent: true,
    shadow: true,
    audio: wav(),
  };
  assert.equal(
    (await post({ ...item, kind: 'writing', text: 'test' }, { name: 'grade/ai' })).status,
    400,
  );
  const grade = await (await post(item, { name: 'grade/ai' })).json();
  assert.deepEqual(grade.drill, assessment.drill);
  assert.match(calls[0].messages[0].content, /exact reference is stimulus/);
  assert.match(calls[0].messages[0].content, /I'd like a coffee/);
});
test('signal measurements distinguish quiet, clipped and silent recordings and ignore edge pauses', () => {
  const pcm = new Float32Array(5 * 16000);
  assert.equal(signal(pcm).issue, 'silent');
  pcm.fill(0.008);
  assert.equal(signal(pcm).issue, 'quiet');
  pcm.fill(1);
  assert.equal(signal(pcm).issue, 'clipped');
  pcm.fill(0);
  pcm.fill(0.11, 16000, 32000);
  pcm.fill(-0.08, 48000, 64000);
  const result = signal(pcm);
  assert.equal(result.seconds, 5);
  assert.equal(result.audible, 2);
  assert.equal(result.pauses, 1);
  assert.equal(result.issue, '');
  assert.equal(result.bars.length, 36);
  assert.ok(result.bars.every((v) => v >= 0 && v <= 100));
});
test('every guided topic resumes in its own level and can be removed', () => {
  const map = new Map(),
    store = draftStore(
      {
        setItem: (k, v) => map.set(k, v),
        getItem: (k) => map.get(k),
        removeItem: (k) => map.delete(k),
      },
      'test',
      '2026-12-17',
    );
  for (const scene of sceneIds) {
    const key = talkKey('hsk', '1', scene);
    store.put(key, { first: '', current: '你好', turns: [] });
    assert.equal(newestTalk('hsk', '1', store).scene, scene);
    assert.ok(!newestTalk('hsk', '2', store));
    store.remove(key);
  }
});
test('independent exams match server keys and result links never change chapter completion', async (t) => {
  const { post, calls } = await fixture(t);
  assert.deepEqual(
    bonusSets.map((s) => s.path),
    Object.keys(paths),
  );
  for (const set of bonusSets) {
    const items = [...bank.values()].filter((v) => v.id.startsWith(set.id + '-'));
    const ids = items.map((v) => v.id),
      answers = Object.fromEntries(items.map((v) => [v.id, v.q.answer]));
    assert.equal(ids.length, 12);
    for (const part of [4, 5, 7]) assert.equal(items.filter((v) => v.g.part === part).length, 4);
    const grade = async () =>
      await (await post({ kind: 'exam', ids, answers }, { user: null, name: 'grade' })).json();
    assert.equal((await grade()).correct, 12);
    answers[ids[0]] = (answers[ids[0]] + 1) % 4;
    delete answers[ids[11]];
    const result = await grade();
    assert.equal(result.correct, 10);
    assert.equal(result.wrong, 1);
    assert.equal(result.blank, 1);
    assert.doesNotMatch(nextStep({ mode: set.id }, result), /plan\/focus-|đạt mốc kiểm tra/);
    assert.match(setPage({ ...set, bonusPath: set.path }, { history: [] }), /Luyện thêm/);
  }
  assert.equal(calls.length, 0);
});
test('all 24 prompts and sample replies have optional Pinyin and kana, scoped to their language', () => {
  const ids = sceneIds.filter((id) => id !== 'lesson');
  assert.equal(ids.length, 6);
  for (const scene of ids)
    for (let n = 0; n < 4; n++) {
      const zh = readingFor('zh-CN', scene, n),
        ja = readingFor('ja-JP', scene, n);
      for (const key of ['ask', 'reply']) {
        assert.match(zh[key], /[āáǎàēéěèīíǐìōóǒòūúǔùǜ]/u);
        assert.match(ja[key], /[\p{Script=Hiragana}\p{Script=Katakana}]/u);
        assert.doesNotMatch(ja[key], /\p{Script=Han}/u);
      }
      assert.equal(readingFor('en-US', scene, n), null);
    }
});
