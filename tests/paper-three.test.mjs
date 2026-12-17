import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  paperThreeGroups,
  paperThreeIds,
} from '../dist/client/features/exams/paper-three/index.mjs';
import {
  advanceClock,
  firstEncounter,
  indexBank,
  newAttempt,
  sectionIds,
  summarize,
} from '../dist/client/features/exams/exam-engine.mjs';
import { validDocument } from '../dist/client/features/account/transfer-model.mjs';
import { grade, bank } from '../server/grading.mjs';
import { supplement } from '../dist/client/features/exams/paper-two.mjs';

const asset = (path) => new URL('../dist/client' + path, import.meta.url);
const original = JSON.parse(readFileSync(asset('/data/exam.json'), 'utf8'));

test('Paper 03 is a stable, disjoint 200-question form across seven Parts', () => {
  const ids = paperThreeIds();
  const byPart = Object.groupBy(paperThreeGroups, (g) => g.part);
  assert.deepEqual(
    Object.values(byPart).map((groups) => groups.reduce((n, g) => n + g.questions.length, 0)),
    [6, 25, 39, 30, 30, 16, 54],
  );
  assert.ok(ids.every((id) => /^p03-/.test(id) && bank.has(id)));
  assert.equal(new Set(ids).size, 200);
  assert.ok([...indexBank([...original, ...supplement]).keys()].every((id) => !ids.includes(id)));
  assert.equal(firstEncounter(ids, [{ end: 1, ids: [...indexBank(original).keys()] }]).length, 200);
  for (const { id, part, questions, speech, image } of paperThreeGroups) {
    if (part <= 4) {
      assert.ok(
        speech.every((line) => line.text.length > 10),
        id,
      );
      assert.ok(statSync(asset('/audio-exam/' + id + '.mp3')).size > 3000, id);
    }
    if (part === 1) assert.ok(statSync(asset(image)).size > 500, id);
    if (part === 3 || part === 4) assert.equal(questions.length, 3);
    for (const question of questions) {
      assert.equal(new Set(question.choices).size, part === 2 ? 3 : 4, id);
      assert.ok(question.choices[question.answer] && question.explanation, id);
    }
  }
  assert.equal(
    byPart[6].filter((group) =>
      group.questions.some((q) => q.choices.every((choice) => choice.includes(' '))),
    ).length,
    4,
  );
});

test('Paper 03 grades and reviews, preserves a backup shape, and follows both clocks', () => {
  const ids = paperThreeIds();
  const attempt = newAttempt(ids, 'Đề luyện 03', 'full', 45, 1000);
  assert.equal(sectionIds(attempt, bank).length, 100);
  assert.equal(advanceClock(attempt, bank, 1000 + 45 * 60000), true);
  assert.equal(attempt.section, 'reading');
  assert.equal(sectionIds(attempt, bank).length, 100);
  const answers = Object.fromEntries(ids.map((id) => [id, bank.get(id).q.answer]));
  assert.equal(grade({ kind: 'exam', ids, answers }).correct, 200);
  assert.equal(summarize({ ...attempt, answers }, bank).correct, 200);
  assert.ok(
    validDocument(
      'exams',
      {
        active: null,
        history: [{ ...attempt, answers, end: 1000 + 120 * 60000, score: 200 }],
        mistakes: {},
        notes: {},
      },
      { bank },
    ),
  );
});
