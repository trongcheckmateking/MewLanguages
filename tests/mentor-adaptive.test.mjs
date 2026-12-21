import test from 'node:test';
import assert from 'node:assert/strict';
import { planFor, choose } from '../dist/client/course.mjs';
import { stages } from '../dist/client/goals-model.mjs';
import { placement } from '../dist/client/placement.mjs';
import { packs } from '../dist/client/packs.mjs';
import { forLevel } from '../dist/client/targets.mjs';
import {
  tracks,
  emptyMemory,
  markDay,
  validMemory,
} from '../dist/client/features/mentor/mentor-model.mjs';
import {
  choicesFor,
  personalPlan,
  planContext,
  startPractice,
  stepPractice,
} from '../dist/client/features/mentor/mentor-practice.mjs';
import { practiceView, mountPractice } from '../dist/client/features/mentor/mentor-drill.js';
import { mentorApi } from '../server/mentor.mjs';
import { openDatabase } from '../scripts/sqlite.mjs';

const day = '2026-12-17',
  profile = planFor(),
  a2 = choose(profile, 'aptis', 'a2');
const saved = (reports = []) => ({
  start: 'a2',
  target: 'b2',
  minutes: 45,
  focus: 'auto',
  method: 'mixed',
  reports,
});
const full = { attempts: 1, best: 4, last: 4, wrong: [1, 3], at: 54, run: null };
test('all 25 levels have two playable cards, useful links and three budgeted tasks', () => {
  let count = 0;
  for (const track of Object.keys(tracks))
    for (const { id } of stages(track)) {
      count++;
      const p = track === 'chess' ? profile : choose(profile, track, id);
      for (const minutes of [15, 30, 45]) {
        const goals = { [track]: { start: id, target: track === 'toeic' ? 990 : id, minutes } };
        const plan = personalPlan(track, p, { goals }, day);
        assert.equal(plan.band, id);
        assert.equal(plan.minutes, minutes);
        assert.equal(
          plan.tasks.reduce((n, v) => n + v.minutes, 0),
          minutes,
        );
        assert.equal(new Set(plan.tasks.map((v) => v.url)).size, 3);
        for (const task of plan.tasks)
          assert.ok(validMemory({ [track]: markDay(emptyMemory(), day, task.url) }));
        assert.equal(plan.cards.length, 2);
        for (const q of plan.cards) {
          assert.ok(q.ask && q.why && q.answers[q.right]);
          assert.equal(new Set(q.answers).size, q.answers.length);
        }
        if (track !== 'chess')
          assert.ok(plan.cards[1].locale && plan.cards[1].sound && plan.cards[1].listen);
        const state = startPractice(plan.cards);
        assert.equal(choicesFor(plan, state).length, plan.cards[0].answers.length);
        assert.doesNotMatch(practiceView(plan, state), /undefined|is-answer|is-miss/);
      }
    }
  assert.equal(count, 25);
});

test('priorities use active timer, explicit wishes, resumable or missed curriculum and weekly skills', () => {
  const docs = {
    goals: {
      aptis: saved([{ stage: 'a2', day, score: 4, count: 10, kind: 'weekly', weak: 'listen' }]),
    },
    curriculum: { a2: full },
  };
  const plan = () => personalPlan('aptis', a2, docs, day);
  assert.equal(plan().next.url, 'curriculum/aptis/a2');
  assert.match(plan().remedial, /2 câu sai/);
  assert.equal(plan().target, 'B2');
  docs.curriculum.a2 = { ...full, run: { review: true } };
  assert.match(plan().remedial, /đang làm/);
  docs.goals.aptis.focus = 'speaking';
  assert.equal(plan().next.url, 'coach/a21/speaking');
  docs.goals.aptis.focus = 'auto';
  docs.curriculum.a2 = { ...full, best: 6, last: 6, wrong: [] };
  assert.equal(plan().next.url, 'sentences/a2/0');
  assert.match(plan().remedial, /4\/10/);
  docs.mentor = { aptis: markDay(emptyMemory(), day, plan().next.url) };
  assert.equal(plan().next.url, 'talk/aptis/a2');
  assert.match(plan().remedial, /6\/6/);
  docs.exams = { active: { deadline: 1000 } };
  docs.goals.toeic = { start: 't0', focus: 'writing', minutes: 30 };
  assert.equal(personalPlan('toeic', profile, docs, day, 990).next.url, 'exams/run');
  assert.match(personalPlan('toeic', profile, docs, day, 1001).next.url, /lesson\/writing/);
});

test('a diagnostic retries the selected stage only and an old quiz best does not mask regression', () => {
  const questions = placement('aptis', 0);
  const votes = questions.map((q) => (q.level === 'a2' ? -1 : q.right));
  const docs = { diagnostics: { aptis: { version: 1, at: 1, level: 'a2', seed: 0, votes, day } } };
  const plan = () => personalPlan('aptis', a2, docs, day);
  assert.equal(plan().cards[0].level, 'a2');
  assert.match(plan().remedial, /0\/2/);
  assert.equal(personalPlan('jlpt', profile, docs, day).hasPlacement, false);
  const unit = forLevel('aptis', 'a2')[0];
  docs.languages = { [unit.id]: { best: 7, last: unit.questions.map((q) => (q.answer + 1) % 3) } };
  assert.equal(plan().next.url, 'quiz/a21');
  assert.match(plan().remedial, /0\/7/);
  assert.equal(plan().cards[0].ask, unit.questions[0].label);
  const q = packs.meet.questions[1];
  docs.journey = { runs: { meet: { order: [1], votes: [(q.right + 1) % 3] } } };
  assert.equal(plan().cards[0].sound, q.text);
  assert.equal(plan().next.url, 'sprint/meet');
});

test('Aptis keys, due stories and the latest speaking score stay in the right subject and level', () => {
  const docs = {
    aptis: { 'recall-p1-1': false, 'recall-p1-2': true },
    journey: { stories: { a2: { last: '2026-01-01', gap: 0 } } },
  };
  const plan = personalPlan('aptis', a2, docs, day);
  assert.equal(plan.mistakes, 1);
  assert.equal(plan.next.url, 'keys/round');
  assert.ok(plan.tasks.some((task) => task.url === 'stories/aptis/a2'));
  docs.feedback = {
    'speaking-0': { at: 10, score: 42 },
    'speaking-1': { at: 5, score: 85 },
    'writing-5': { at: 14, score: 30 },
  };
  const toeic = () => personalPlan('toeic', profile, docs, day);
  assert.equal(toeic().next.url, 'lesson/speaking/0');
  assert.equal(toeic().mistakes, 0);
  docs.feedback['speaking-1'].at = 12;
  assert.doesNotMatch(toeic().remedial, /42\/100/);
});

test('drill permits retries of misses only, preserves initial score and logs one finish event', () => {
  const plan = personalPlan('aptis', a2, {}, day),
    events = [];
  const el = {
    addEventListener(type, fn) {
      this.activate = (value) =>
        fn({ target: { closest: () => ({ dataset: { recall: String(value) } }) } });
    },
    querySelector: () => null,
  };
  const current = mountPractice(el, plan, null, (event) => events.push(event));
  const [q1, q2] = plan.cards;
  assert.equal(stepPractice(plan.cards, current(), 'next'), current());
  el.activate((q1.right + 1) % q1.answers.length);
  el.activate(q1.right);
  assert.deepEqual(current().missed, [0]);
  el.activate('next');
  assert.match(el.innerHTML, /data-voice="en-GB"/);
  assert.match(el.innerHTML, /Xem lời đọc/);
  el.activate(q2.right);
  assert.deepEqual(events, []);
  el.activate('next');
  assert.equal(current().initial, 1);
  el.activate('retry');
  assert.deepEqual(current().todo, [0]);
  el.activate(q1.right);
  el.activate('next');
  assert.deepEqual(current().missed, []);
  assert.equal(current().initial, 1);
  assert.deepEqual(events, ['mentor-recall-aptis-a2']);
});

test('the AI accepts only a narrow, compatible plan and shares the same quota', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  const origin = 'https://mew.invalid',
    url = new URL('/api/mentor', origin),
    calls = [];
  t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
    calls.push(JSON.parse(body));
    return Response.json({ choices: [{ message: { content: 'Đọc theo mẫu.' } }] });
  });
  const docs = {
    goals: { aptis: { ...saved(), focus: 'speaking' } },
    mentor: { aptis: { ...emptyMemory(), focus: 'speaking', note: 'private-note' } },
  };
  const plan = planContext(personalPlan('aptis', a2, docs, day));
  assert.deepEqual(plan, { activity: 'speak', band: 'a2', minutes: 45 });
  const send = (extra) =>
    mentorApi({
      db: binding,
      id: 'learner',
      env: { OPENAI_API_KEY: 'fake', MEW_AI_PER_DAY: 1 },
      account: { namespace: 'learner' },
      request: new Request(url, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
      }),
      url,
      fail: (_e, status) => status,
      json: () => 200,
      parseBody: async () => ({
        track: 'aptis',
        level: 'a2',
        focus: 'speaking',
        consent: true,
        question: 'Tôi có thể tập gì?',
        plan,
        ...extra,
      }),
    });
  for (const bad of [
    null,
    { ...plan, minutes: 0 },
    { ...plan, band: 'b2' },
    { ...plan, activity: 'play' },
    { ...plan, activity: 'exam' },
    { ...plan, activity: ['speak'] },
    { ...plan, note: 'private-note' },
  ]) {
    assert.equal(await send({ plan: bad }), 400);
  }
  assert.equal(await send({ role: { scene: 'cafe', step: 0 } }), 400);
  assert.equal(await send({ consent: false }), 400);
  assert.equal(calls.length, 0);
  assert.equal(await send({}), 200);
  assert.equal(await send({}), 429);
  assert.equal(calls[0].store, false);
  const prompt = calls[0].messages[0].content;
  assert.match(prompt, /"minutes":45/);
  assert.match(prompt, /"activity":"speak"/);
  assert.doesNotMatch(prompt, /private-note|lastPractice|votes|reports/);
});
test('the tutor proposes a weekly check before a new stage and respects the selected target', () => {
  const goal = saved();
  const docs = {
    goals: { aptis: goal },
    curriculum: { a2: { ...full, best: 6, last: 6, wrong: [] } },
  };
  const plan = () => personalPlan('aptis', a2, docs, day);
  assert.equal(plan().next.url, 'checkup/aptis/weekly');
  goal.reports.push({ stage: 'a2', day, score: 8, count: 10, kind: 'weekly', weak: '' });
  assert.equal(plan().next.url, 'goals/aptis');
  assert.match(plan().remedial, /B1/);
  goal.target = 'a2';
  assert.notEqual(plan().next.url, 'goals/aptis');
  assert.ok(!plan().tasks.some((task) => task.url.includes('b1')));
});

test('guest recommendations are usable without a provider and show no private fields as markup', async (t) => {
  const mock = { addEventListener() {} };
  const windowBefore = globalThis.window,
    documentBefore = globalThis.document;
  globalThis.window = mock;
  globalThis.document = mock;
  t.after(() => {
    if (windowBefore === undefined) delete globalThis.window;
    else globalThis.window = windowBefore;
    if (documentBefore === undefined) delete globalThis.document;
    else globalThis.document = documentBefore;
  });
  const { mentorView } = await import('../dist/client/features/mentor/mentor.js');
  const plan = personalPlan(
    'aptis',
    a2,
    { mentor: { aptis: { ...emptyMemory(), note: '</textarea><script>secret()</script>' } } },
    day,
  );
  const html = mentorView(plan, null, 'focus');
  assert.match(html, /href="#keys\/round"/);
  assert.match(html, /href="#talk\/aptis\/a2"/);
  assert.match(html, /data-to-practice/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /class="ai-chat"|<script>|href="#admin"/);
});
test('Aptis practice and recall errors count once per item and lead to the right retry page', () => {
  const docs = {
    aptis: {
      'result-long-0': false,
      'recall-long-0': false,
      'recall-short-1': false,
      'result-short-2': true,
    },
  };
  let plan = personalPlan('aptis', a2, docs, day);
  assert.equal(plan.mistakes, 2);
  assert.equal(plan.next.url, 'keys/wrong');
  docs.aptis['result-long-0'] = true;
  plan = personalPlan('aptis', a2, docs, day);
  assert.equal(plan.mistakes, 2);
  assert.equal(plan.next.url, 'keys/round');
  docs.aptis['recall-long-0'] = true;
  docs.aptis['recall-short-1'] = true;
  assert.equal(personalPlan('aptis', a2, docs, day).mistakes, 0);
});
