import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { mentorApi } from '../server/mentor.mjs';
globalThis.window = { addEventListener() {} };
globalThis.document = { addEventListener() {} };
const { lessonContext } = await import('../dist/client/features/mentor/lesson-context.js');
import { reference, studySearch } from '../dist/client/features/mentor/study-search.mjs';
import {
  reminderClock,
  aiMessage,
  basic,
  localAnswer,
} from '../dist/client/features/mentor/chat-model.mjs';
import { topics } from '../dist/client/features/aptis/catalog.mjs';
import { aptisLesson } from '../dist/client/features/aptis/coach.mjs';
import { lengths } from '../dist/client/aptis-practice.mjs';
import { packs } from '../dist/client/packs.mjs';
import work from '../dist/client/data/work.json' with { type: 'json' };
import lessons from '../dist/client/data/lessons.json' with { type: 'json' };

function validCard(c) {
  assert.ok(c.title && c.guide && c.example, c.title);
  assert.equal(c.quiz.answers.length, 2);
  assert.ok(c.quiz.q && c.quiz.why, c.title + ' ' + c.quiz.q);
  assert.ok(c.quiz.answers.every(Boolean), c.title);
  assert.notEqual(c.quiz.answers[0], c.quiz.answers[1], c.title);
}
test('reminders only count study time, suppress repeats and respect the cooldown across lessons', () => {
  const clock = reminderClock();
  let at = 1000;
  const ticks = (n, title, active = true) =>
    Array.from({ length: n }, () => clock.tick((at += 2000), title, active)).filter(Boolean).length;
  assert.equal(ticks(44, 'A'), 0);
  assert.equal(ticks(20, 'A', false), 0);
  at += 600000;
  assert.equal(ticks(43, 'B'), 0);
  assert.equal(ticks(2, 'B'), 1);
  assert.equal(ticks(239, 'C'), 0);
  assert.equal(ticks(1, 'C'), 1);
  assert.equal(ticks(500, 'B'), 0);
  clock.reset();
  assert.equal(ticks(44, 'A'), 0);
});
test('tutor follows the actual lesson, including vocabulary cards that change without navigation', () => {
  let word = '你好';
  const main = {
    querySelector: (s) =>
      s === '.hz-card'
        ? { dataset: { tutorWord: word, tutorGloss: 'xin chào', tutorReading: 'nǐ hǎo' } }
        : null,
    querySelectorAll: () => [],
  };
  const read = () => lessonContext(['hsk', 'study', '1', 'new'], 'hsk', [], {}, main);
  assert.equal(read().title, '你好');
  word = '我';
  assert.equal(read().title, '我');
  const c = lessonContext(['word', '0'], 'toeic', work, {}, main);
  assert.equal(c.title, 'deadline');
  assert.match(localAnswer('deadline nghĩa là gì?', c, work), /hạn chót/);
  assert.equal(localAnswer('Đố mình', c), c.quiz);
  assert.equal(localAnswer('ví dụ', c), c.example);
  assert.equal(localAnswer('5 + 7?', c), null);
  assert.match(lessonContext(['start', 'ja', 'word', '0'], 'jlpt', [], {}, main).example, /あさ/);
  for (const [id, rows] of Object.entries(lessons))
    rows.forEach((l, i) =>
      validCard(lessonContext(['lesson', id, String(i)], 'toeic', work, lessons, main)),
    );
  for (const [id, p] of Object.entries(packs))
    p.questions.forEach((q, i) =>
      validCard(
        lessonContext(
          ['sprint', id],
          p.track,
          [],
          {},
          { querySelector: () => ({ dataset: { sprintItem: i } }) },
        ),
      ),
    );
});
test('all four Aptis skills have context and working questions on every key and topic', () => {
  for (const t of topics) {
    const c = aptisLesson(['keys', 'topics', t.part, String(t.index)]);
    validCard(c);
    assert.ok(c.title.includes(t.title), t.id);
  }
  for (const [g, size] of Object.entries(lengths)) {
    if (g === 'grammar') continue;
    for (let index = 0; index < size; index++) {
      const c = aptisLesson(['keys', 'round'], { studyGroup: g, studyIndex: String(index) });
      validCard(c);
      assert.ok(c.title.includes(' · ' + (index + 1) + ' · '), c.title);
    }
  }
  assert.match(aptisLesson(['keys', 'reading', '2']).title, /Sắp xếp/);
  assert.match(aptisLesson(['studio', '0']).example, /Perhaps/);
  assert.match(aptisLesson(['keys', 'topics', 's2', '27']).example, /unwrap/);
});
test('local cross-course lookup uses only course resources', async (t) => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url);
    return Response.json(work);
  });
  assert.match(await studySearch('deadline nghĩa là gì?', 'aptis', 'a2', []), /hạn chót/);
  assert.ok(urls.every((url) => /^\/data\/(work|commerce|life)\.json$/.test(url)));
  assert.match(reference('mẹo Speaking part 2 Aptis', 'aptis'), /ảnh/);
  assert.match(reference('nhập thành là gì?', 'chess'), /Nhập thành/);
});
test('AI chat keeps lesson data in user role, excludes drafts, limits history, checks consent and quota', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const calls = [],
    url = new URL('https://mew.invalid/api/mentor');
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    calls.push(JSON.parse(options.body));
    return Response.json({ choices: [{ message: { content: 'Trả lời.' } }] });
  });
  const payload = aiMessage(
    'toeic',
    't0',
    { ...basic('toeic', 'topic example'), draft: 'do-not-send' },
    'Hỏi gì cũng được?',
    Array.from({ length: 4 }, (_, i) => ({ ask: 'question-' + i, reply: 'response-' + i })),
  );
  const send = (data) =>
    mentorApi({
      db: binding,
      id: 'tester',
      env: { OPENAI_API_KEY: 'fake', MEW_AI_PER_DAY: 1 },
      account: { namespace: 'tester' },
      request: new Request(url, {
        method: 'POST',
        headers: { origin: url.origin, 'content-type': 'application/json' },
      }),
      url,
      fail: (_, status) => status,
      json: () => 200,
      parseBody: async () => data,
    });
  const { chat } = payload;
  for (const extra of [
    { consent: false },
    { plan: {} },
    { stats: { attempted: 1, missed: 0 } },
    { chat: null },
    { chat: { ...chat, topic: 'a'.repeat(481) } },
    { chat: { ...chat, history: [...chat.history, ...chat.history] } },
    { chat: { ...chat, history: [{ ask: 'a', reply: 'b', secret: 'x' }] } },
    { chat: { ...chat, recording: 'x' } },
  ])
    assert.equal(await send({ ...payload, ...extra }), 400);
  assert.equal(calls.length, 0);
  assert.equal(await send(payload), 200);
  assert.equal(await send(payload), 429);
  assert.equal(calls[0].store, false);
  const [system, user] = calls[0].messages;
  assert.doesNotMatch(system.content, /topic example|question-2/);
  assert.doesNotMatch(user.content, /do-not-send|question-0|question-1/);
  assert.match(user.content, /topic example/);
  assert.deepEqual(
    JSON.parse(user.content).recent.map((o) => o.ask),
    ['question-2', 'question-3'],
  );
});
