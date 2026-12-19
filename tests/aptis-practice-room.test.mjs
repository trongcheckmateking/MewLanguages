import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, entries } from '../dist/client/features/aptis/catalog.mjs';
import { practiceFor } from '../dist/client/features/aptis/answers.mjs';
import { scene } from '../dist/client/features/aptis/scene.mjs';
import { exercise, sequence, lengths } from '../dist/client/aptis-practice.mjs';

test('Every answer slot has a prompt, model, and the expected picture and word counts', () => {
  const counts = Array(8).fill(0);
  for (const t of topics) {
    const { questions, pictures = [] } = practiceFor(t);
    assert.equal(questions.length, t.fields.length, t.id);
    counts[t.k] += questions.length;
    assert.equal(pictures.length, t.k === 1 ? 1 : t.k === 2 ? 2 : 0, t.id);
    assert.equal(new Set(pictures).size, pictures.length);
    for (const id of pictures) {
      const html = scene(id, t.title);
      assert.match(html, /^<svg.*<\/svg>$/);
      assert.doesNotMatch(html, /undefined|NaN|(?:src|href)=/);
    }
    if (t.k === 0) assert.notEqual(questions[0].answer, questions[1].answer);
    for (const { question, answer, range } of questions) {
      assert.ok(question?.trim() && answer?.trim(), t.id);
      assert.doesNotMatch(question + answer, /undefined|NaN/);
      if (t.k >= 4) {
        const words = answer.split(/\s+/).length;
        assert.ok(words >= range[0] && words <= range[1], t.id + ' ' + words);
      }
    }
  }
  assert.deepEqual(counts, [58, 111, 75, 53, 200, 40, 120, 80]);
  assert.equal(new Set(entries.s2.map((t) => practiceFor(t).pictures[0])).size, 37);
});
test('All 14 Reading and 15 Listening sets resolve to real exercises', () => {
  for (const [mode, n, size] of [
    ['read', 14, 5],
    ['listen', 15, 18],
  ]) {
    for (let i = 1; i <= n; i++) {
      const list = sequence(mode, i);
      assert.equal(list.length, size);
      for (const [group, j] of list) {
        assert.ok(j >= 0 && j < lengths[group]);
        assert.ok(exercise(group, j).questions.length);
      }
    }
    assert.deepEqual(sequence(mode, n + 1), []);
  }
});
