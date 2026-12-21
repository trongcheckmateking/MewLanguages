import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, entries } from '../dist/client/features/aptis/catalog.mjs';
import { practiceFor } from '../dist/client/features/aptis/answers.mjs';
import { scene } from '../dist/client/features/aptis/scene.mjs';
import {
  exercise,
  sequence,
  lengths,
  series,
  standardSets,
} from '../dist/client/aptis-practice.mjs';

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
test('All standard and supplementary sets cover every key without reusing items in supplements', () => {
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
    assert.equal(standardSets[mode], n);
    const all = new Set();
    for (let j = 1; j <= series[mode]; j++) {
      const items = sequence(mode, j);
      assert.ok(items.length);
      for (const [group, i] of items) {
        const id = group + '-' + i;
        if (j > n) assert.ok(!all.has(id), id);
        assert.ok(exercise(group, i)?.questions.length);
        all.add(id);
      }
    }
    assert.equal(all.size, mode === 'read' ? 109 : 299);
    assert.deepEqual(sequence(mode, series[mode] + 1), []);
  }
});
test('all exercise hints reproduce the actual graded labels, including both speaker orders', async () => {
  const { practiceSolution, solutionHtml } = await import(
    '../dist/client/features/aptis/solution.mjs'
  );
  const { gradeExercise } = await import('../dist/client/aptis-practice.mjs');
  const { esc } = await import('../dist/client/ui.js');
  let count = 0,
    decisions = 0;
  for (const [g, n] of Object.entries(lengths)) {
    if (g === 'grammar') continue;
    for (let i = 0; i < n; i++) {
      count++;
      for (const male of g === 'speakers' ? [false, true] : [false]) {
        const q = exercise(g, i, male);
        const { rows, tip } = practiceSolution(g, i, male);
        const html = solutionHtml(g, i, male);
        assert.equal(rows.length, q.questions.length);
        assert.ok(tip && !/undefined|NaN|\[object Object\]/.test(html));
        assert.ok(
          gradeExercise(
            q,
            rows.map(({ code }) => code),
          ).perfect,
        );
        assert.ok(html.includes('rel="noopener noreferrer"'));
        for (const [j, row] of rows.entries()) {
          if (!male) decisions++;
          const item = q.questions[j];
          assert.equal(row.answer, item.choices.find(([code]) => code === item.code)[1]);
          assert.ok(html.includes('<strong>' + esc(row.answer) + '</strong>'), g + i);
        }
      }
    }
  }
  assert.equal(count, 408);
  assert.equal(decisions, 1043);
  assert.deepEqual(
    practiceSolution('gaps', 0).rows.map((r) => r.answer),
    ['for', 'is', 'a', 'invite', 'me'],
  );
  assert.doesNotMatch(solutionHtml('gaps', 0), /green|dinner|movies/);
  assert.deepEqual(
    practiceSolution('long', 0).rows.map((r) => r.answer),
    ['a shorter holiday', 'more revision time'],
  );
  assert.doesNotMatch(solutionHtml('long', 0), /not ready for college|experience through travel/);
  for (const i of [8, 69, 191])
    assert.match(practiceSolution('short', i).rows[0].answer, /hours$/i);
});
test('Writing prompts, model replies and reminders vary across clubs', async () => {
  const { answerTip, keyHint } = await import('../dist/client/features/aptis/source-dialog.js');
  const replies = new Set(),
    alex = new Set();
  for (const t of topics) {
    const qs = practiceFor(t).questions;
    for (const [i, q] of qs.entries()) {
      const tip = answerTip(t, i);
      const hint = keyHint(t, i);
      assert.ok(tip && hint);
      assert.doesNotMatch(tip + hint, /undefined|NaN/);
      if (t.k >= 4) replies.add(q.answer.toLowerCase().trim().replace(/\s+/g, ' '));
      if (t.part === 'w3' && i === 2) alex.add(q.answer);
      if (t.part !== 'w1')
        for (const part of hint.split(' · ')) assert.ok(q.answer.includes(part), t.id + ' ' + part);
    }
  }
  assert.equal(replies.size, 440);
  assert.equal(alex.size, 40);
});
