import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  stages,
  validGoals,
  suggest,
  growth,
  scoreSet,
  schedule,
} from '../dist/client/goals-model.mjs';
import { placement, terms, weekly } from '../dist/client/placement.mjs';
import {
  scenes,
  dialogueTask,
  compareExample,
} from '../dist/client/features/speaking/dialogue-model.mjs';
import {
  courses,
  topicOrder,
  wordAtStep,
  stepOfWord,
  practiceBank,
  paths,
} from '../dist/client/course.mjs';
import { endgames } from '../dist/client/endgames.mjs';
import { legal, play, ending, check } from '../dist/client/chess-engine.mjs';
import { bank, grade } from '../server/grading.mjs';
import { paperTwo, supplement } from '../dist/client/features/exams/paper-two.mjs';
import {
  indexBank,
  newAttempt,
  sectionIds,
  advanceClock,
} from '../dist/client/features/exams/exam-engine.mjs';
import { mergeDocs } from '../dist/client/features/account/transfer-model.mjs';
const read = (key) =>
  JSON.parse(readFileSync(new URL('../dist/client/data/' + key + '.json', import.meta.url)));
const words = ['work', 'commerce', 'life'].flatMap(read),
  catalog = read('pathways'),
  clips = read('audio');
const goal = {
  start: 't0',
  target: 650,
  days: [1, 3, 5],
  minutes: 30,
  by: '2026-12-23',
  method: 'mixed',
  focus: 'auto',
  at: 123,
  round: 0,
  reports: [],
};
test('50 diagnostic items require evidence; one recorded gap can suggest a provisional trial', () => {
  let n = 0;
  for (const t of [...Object.keys(courses), 'chess']) {
    const q = placement(t),
      s = stages(t),
      right = q.map((x) => x.right);
    n += q.length;
    assert.equal(q.length, 2 * s.length);
    assert.equal(suggest(t, q, right), s.at(-1).id);
    assert.equal(suggest(t, q, [undefined, ...right.slice(1)]), s[0].id);
    assert.equal(suggest(t, q, right.slice(0, 2)), s[1].id);
    for (const x of q) {
      assert.equal(new Set(x.answers).size, 3);
      assert.ok(x.why && x.answers[x.right]);
    }
    assert.deepEqual(scoreSet(q, right), { count: q.length, score: q.length, weak: '' });
  }
  assert.equal(n, 50);
});
test('band-specific TOEIC topics match the learning path for every one of 600 entries', () => {
  assert.deepEqual(
    topicOrder,
    catalog.stages.flatMap((s) => s.topics),
  );
  assert.equal(new Set(words.map((_, i) => wordAtStep(i))).size, 600);
  words.forEach((_, i) => assert.equal(stepOfWord(wordAtStep(i)), Math.floor(i / 50)));
  for (const l in paths)
    for (const [word] of terms('toeic', l, words)) {
      const step = stepOfWord(words.findIndex((w) => w.word === word));
      assert.ok(step >= paths[l].start && step < paths[l].end, word);
    }
});
test('weekly reading and listening have distinct choices, samples and answers at all 22 levels', () => {
  for (const [t, c] of Object.entries(courses))
    for (const { id } of c.levels) {
      const rows = terms(
        t,
        id,
        words,
        t === 'hsk' ? read('hsk/v' + (id === '7-9' ? '7' : id)) : [],
      );
      assert.ok(rows.length >= 5, id);
      for (const mode of ['read', 'listen', 'mixed']) {
        const items = weekly(t, id, 2, rows, mode);
        assert.ok(items.length >= 7);
        for (const q of items) {
          assert.ok(q.ask && q.answers[q.right] && q.why && !q.why.includes('undefined'), id);
          assert.equal(new Set(q.answers).size, q.answers.length);
        }
        assert.equal(
          items.some((q) => !!q.sound),
          mode !== 'read',
        );
      }
      assert.notEqual(weekly(t, id, 0, rows, 'read')[0].ask, weekly(t, id, 1, rows, 'read')[0].ask);
    }
});
test('per-track plans, date limits, XP and undo-safe merge', () => {
  assert.ok(validGoals({ toeic: goal }));
  for (const patch of [
    { days: [] },
    { days: [0, 0] },
    { by: '2026-02-29' },
    { target: 1100 },
    { start: 't800' },
    { start: 'n5' },
    { focus: 'play' },
    { reports: [{ score: 999 }] },
    { foo: true },
  ])
    assert.ok(!validGoals({ toeic: { ...goal, ...patch } }));
  assert.equal(schedule(goal, '2026-12-16').sessions, 4);
  assert.equal(schedule(goal, '2026-12-24').sessions, 0);
  assert.equal(schedule({ ...goal, by: '' }, '2026-12-16').sessions, 12);
  assert.deepEqual(
    mergeDocs('goals', { toeic: goal }, { toeic: { ...goal, at: 2, minutes: 15 } }),
    { toeic: goal },
  );
  assert.deepEqual(
    growth(
      {
        '2026-12-15': { a: true },
        '2026-12-16': { a: true, b: true, c: true, d: true, e: true, f: true },
      },
      '2026-12-16',
    ),
    { level: 1, xp: 60, total: 2, streak: 2 },
  );
});
test('six role-play scenes plus a chapter-specific writing exercise for each level', () => {
  for (const course of Object.values(courses))
    for (const { id } of course.levels) {
      assert.equal(scenes(id).length, 7);
      for (const scene of scenes(id))
        for (let i = 0; i < 4; i++) {
          const task = dialogueTask(id, scene.id, i);
          assert.ok(task.goal && task.language && task.target && task.stimulus);
        }
    }
  assert.equal(dialogueTask('n5', 'unknown', 0), null);
  assert.ok(compareExample('我想喝水。', '我喝水').some((x) => x.word === '想' && !x.found));
  assert.ok(
    compareExample('コーヒーをお願いします。', 'コーヒーをお願いします').every((x) => x.found),
  );
});
test('60 legal endgames have at least one mate in one, never starting in check', () => {
  assert.equal(new Set(endgames.map((v) => v.s.board.join(''))).size, 60);
  for (const { s } of endgames) {
    assert.ok(!check(s) && !check({ ...s, turn: -1 }));
    assert.ok(legal(s).some((m) => ending(play(s, m)).includes('chiếu hết')));
  }
});
test('paper 02 contains 200 unique answers across 7 parts with complete groups and both timers', () => {
  const base = read('exam'),
    { groups } = practiceBank(catalog, words, clips),
    ids = paperTwo(base, groups);
  const extra = indexBank(supplement);
  assert.equal(ids.length, 200);
  assert.equal(new Set(ids).size, 200);
  assert.equal(bank.size, 814);
  assert.equal(ids.filter((id) => extra.has(id)).length, 200);
  const original = indexBank(base);
  assert.equal(ids.filter((id) => original.has(id)).length, 0);
  for (const { g, q } of extra.values()) {
    assert.equal(new Set(q.choices).size, g.part === 2 ? 3 : 4);
    assert.ok(q.explanation && q.choices[q.answer]);
  }
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6, 7].map((p) => ids.filter((id) => bank.get(id).g.part === p).length),
    [6, 25, 39, 30, 30, 16, 54],
  );
  const short = indexBank(groups);
  assert.ok(ids.every((id) => !short.has(id)));
  assert.equal(supplement.filter((g) => g.part === 4).length, 10);
  assert.equal(supplement.filter((g) => g.part === 3).length, 13);
  assert.ok(
    supplement.filter((g) => [3, 4].includes(g.part)).every((g) => g.questions.length === 3),
  );
  assert.equal(new Set(supplement.filter((g) => g.part <= 4).map((g) => g.stimulus)).size, 54);
  assert.ok(supplement.every((g) => g.questions.every((q) => q.choices.every(Boolean))));
  const oldContent = new Set([...base, ...groups].filter((g) => g.stimulus).map((g) => g.stimulus));
  assert.ok(supplement.filter((g) => g.stimulus).every((g) => !oldContent.has(g.stimulus)));
  const attempt = newAttempt(ids, 'test', 'full', 45, 0);
  assert.equal(sectionIds(attempt, bank).length, 100);
  advanceClock(attempt, bank, 45 * 60000);
  assert.equal(attempt.section, 'reading');
  assert.equal(attempt.deadline, 120 * 60000);
  const answers = Object.fromEntries(ids.map((id) => [id, bank.get(id).q.answer]));
  assert.equal(grade({ kind: 'exam', ids, answers }).correct, 200);
});
test('each TOEIC word, example and listening set has a nonempty local media file', () => {
  const files = new Set(Object.values(clips));
  for (const { word, example } of words)
    for (const prompt of [word, example]) {
      assert.ok(clips[prompt], prompt);
    }
  const groups = [...read('exam'), ...practiceBank(catalog, words, clips).groups, ...supplement];
  for (const g of groups) {
    if (g.part <= 4) files.add(g.audio || '/audio-exam/' + g.id + '.mp3');
    if (g.part === 1) files.add(g.image);
  }
  for (const path of files) {
    assert.ok(path?.startsWith('/'), String(path));
    assert.ok(readFileSync(new URL('../dist/client' + path, import.meta.url)).length > 0, path);
  }
});
