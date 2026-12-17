import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { grade } from '../server/grading.mjs';
import { handleApi } from '../dist/server/index.js';
import { openDatabase } from '../scripts/sqlite.mjs';
import { createGrader, parseAssessment } from '../scripts/ai.mjs';
import lessons from '../dist/client/data/lessons.json' with { type: 'json' };
import exam from '../dist/client/data/exam.json' with { type: 'json' };
import { indexBank } from '../dist/client/features/exams/exam-engine.mjs';

const origin = 'https://mochi.example';
test('server checks all exam answers independently, including blanks and invalid identifiers', () => {
  const bank = indexBank(exam),
    ids = [...bank.keys()];
  const answers = Object.fromEntries(ids.map((i) => [i, bank.get(i).q.answer]));
  assert.equal(grade({ kind: 'exam', ids, answers }).correct, 200);
  delete answers[ids[2]];
  assert.equal(grade({ kind: 'exam', ids, answers, score: 100 }).blank, 1);
  assert.equal(grade({ kind: 'exam', ids: ['unknown'], answers }), null);
  assert.equal(grade({ kind: 'exam', ids: [ids[0], ids[0]], answers }), null);
});
test('answers, transcripts and open tasks use distinct measures', () => {
  for (const kind of ['reading', 'listening', 'speaking', 'writing']) {
    lessons[kind].forEach((lesson, index) => {
      const result = grade({ kind, index, choice: lesson.answer, text: lesson.model });
      assert.equal(result.score, 100, kind + ' ' + index);
    });
  }
  assert.equal(grade({ kind: 'vocab', index: 0, text: 'The deadline is tomorrow.' }).score, 100);
  assert.equal(
    grade({ kind: 'dictation', source: 'vocab', index: 0, text: 'deadline' }).errors,
    10,
  );
  assert.equal(grade({ kind: 'speaking', index: 1, text: '' }), null);
  assert.equal(grade({ kind: 'writing', index: 18, text: 'ABC' }), null);
});
test('guest can request scoring without an account or database writes', async () => {
  const request = new Request(origin + '/api/grade', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ kind: 'listening', index: 0, choice: 1 }),
  });
  const result = await handleApi(request, null, null);
  assert.equal((await result.json()).score, 100);
});

const example = {
  criteria: Array.from({ length: 4 }, () => ({
    points: 4,
    evidence: 'Câu mẫu',
    advice: 'Viết gọn hơn',
  })),
  revision: 'Hello!',
  next: 'Thử lại.',
};
test('malformed AI scores are rejected and server totals the four rubric values', () => {
  assert.equal(parseAssessment('writing', JSON.stringify(example)).score, 80);
  assert.throws(() => parseAssessment('speaking', '{}'));
  assert.throws(() =>
    parseAssessment('vocab', JSON.stringify({ ...example, criteria: example.criteria.slice(1) })),
  );
});
test('AI checks identity, consent, WAV input, per-account budget and handles both model payloads', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const principal = 'student';
  const account = await (
    await handleApi(new Request(origin + '/api/me'), binding, principal)
  ).json();
  const requested = [];
  let unavailable = true;
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const body = JSON.parse(options.body);
    if (unavailable) {
      unavailable = false;
      throw new Error('provider unavailable');
    }
    requested.push(body);
    return Response.json({ choices: [{ message: { content: JSON.stringify(example) } }] });
  });
  assert.equal(createGrader(db, origin, {}), null);
  const ai = createGrader(db, origin, {
    OPENAI_API_KEY: 'test-placeholder',
    MOCHI_AI_PER_DAY: '2',
  });
  async function call(payload, id = principal) {
    const request = Readable.from([Buffer.from(JSON.stringify(payload))]);
    request.headers = {
      origin,
      'content-type': 'application/json',
      'x-mochi-learner': account.namespace,
    };
    request.method = 'POST';
    const response = {
      writeHead(status) {
        this.status = status;
        return this;
      },
      end(value) {
        this.body = JSON.parse(value);
      },
    };
    await ai(request, response, id);
    return response;
  }
  const text = { kind: 'writing', index: 0, text: 'Submit the report by Friday.', consent: true };
  assert.equal((await call(text, '')).status, 401);
  assert.equal((await call(text, 'other')).status, 403);
  assert.equal((await call({ ...text, consent: false })).status, 400);
  assert.equal((await call({ ...text, kind: 'speaking', audio: 'no' })).status, 400);
  assert.equal((await call(text)).status, 502); // Refund the learner while preserving the system-wide cap.
  assert.equal((await call(text)).body.score, 80);
  const wav = Buffer.alloc(32044);
  wav.write('RIFF');
  wav.write('WAVEfmt ', 8);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(16000, 24);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(32000, 40);
  assert.equal(
    (await call({ kind: 'speaking', index: 0, audio: wav.toString('base64'), consent: true }))
      .status,
    200,
  );
  assert.equal(requested[0].response_format.type, 'json_schema');
  assert.equal(requested[1].messages[1].content[0].type, 'input_audio');
  assert.equal((await call(text)).status, 429);
  assert.equal(requested.length, 2);
});
