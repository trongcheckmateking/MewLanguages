import test from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../scripts/sqlite.mjs';
import { loadProgress, writeExamDocument } from '../server/features/exams/repository.mjs';

test('saving the current draft does not rewrite previously submitted unchanged attempts', async (t) => {
  const { db, binding } = openDatabase();
  t.after(() => db.close());
  db.exec(`INSERT INTO learners(learner_id, namespace) VALUES ('fixture', 'fixture-namespace');
    CREATE TABLE mutations (operation TEXT);
    CREATE TRIGGER attempt_updated AFTER UPDATE ON exam_attempts BEGIN
      INSERT INTO mutations VALUES ('update');
    END;
    CREATE TRIGGER attempt_deleted AFTER DELETE ON exam_attempts BEGIN
      INSERT INTO mutations VALUES ('delete');
    END;`);
  const history = Array.from({ length: 10 }, (_, n) => ({ id: 'exam-' + n, score: 3 }));
  const start = { active: null, notes: {}, mistakes: {}, history };
  assert.equal(await writeExamDocument(binding, 'fixture', 0, start), true);
  const changed = { ...start, active: { id: 'current-draft', answers: { question: 1 } } };
  assert.equal(await writeExamDocument(binding, 'fixture', 1, changed), true);
  assert.deepEqual((await loadProgress(binding, 'fixture')).exams.data, changed);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM mutations').get().n, 0);
  const reduced = { ...changed, history: history.slice(0, -1) };
  assert.equal(await writeExamDocument(binding, 'fixture', 2, reduced), true);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM mutations').get().n, 1);
  assert.deepEqual((await loadProgress(binding, 'fixture')).exams.data, reduced);
});
