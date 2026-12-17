import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  paths,
  course,
  practiceBank,
  progressFor,
  recommendation,
  quota,
} from '../dist/client/course.mjs';
import { indexBank } from '../dist/client/features/exams/exam-engine.mjs';

const read = (name) =>
  JSON.parse(readFileSync(new URL('../dist/client/data/' + name + '.json', import.meta.url)));
const catalog = read('pathways'),
  { stages } = catalog;
const words = ['work', 'commerce', 'life'].flatMap(read);
const collection = practiceBank(catalog, words, read('audio'));
const bank = indexBank(collection.groups);
test('five tracks cover all topics exactly once and reuse achievements', () => {
  const ranges = Object.keys(paths).map((k) => course(stages, k)),
    early = ranges[0];
  assert.deepEqual(
    ranges.map((a) => a.length),
    [2, 2, 3, 3, 2],
  );
  assert.deepEqual(ranges.flat(), stages);
  assert.deepEqual(
    stages.flatMap((s) => s.topics).sort((a, b) => a - b),
    Array.from({ length: 24 }, (_, i) => i),
  );
  for (const stage of stages) {
    for (const t of stage.topics)
      assert.equal(new Set(words.slice(t * 25, t * 25 + 25).map((w) => w.topic)).size, 1);
  }
  const state = { lessons: {}, words: {} };
  const p = progressFor(early[0], 0, words, state, []);
  assert.equal(p.remaining.length, 50);
  for (const i of p.remaining) state.words[words[i].word.toLowerCase()] = true;
  for (const key of Object.keys(read('lessons'))) state.lessons[key + '-0'] = {};
  const attempts = [{ mode: early[0].id, score: 7 }];
  assert.equal(progressFor(early[0], 0, words, state, attempts).done, 54);
  attempts.push({ mode: early[0].id, score: 8 });
  assert.equal(progressFor(stages[0], 0, words, state, attempts).done, 55);
});
test('placement checks both components and pace changes daily targets', () => {
  assert.equal(recommendation(3, 4), 't400');
  assert.equal(recommendation(2, 6), 't400');
  assert.equal(recommendation(4, 3), 't400');
  assert.deepEqual(
    [
      [0, 1],
      [1, 3],
      [2, 5],
      [3, 5],
      [4, 6],
    ].map((pair) => recommendation(...pair)),
    Object.keys(paths),
  );
  assert.deepEqual([15, 30, 45].map(quota), [3, 5, 8]);
});
test('17 independent 12-question sets, 10 placement items and 200 original items', () => {
  assert.equal(collection.exams.size, 18);
  assert.equal(bank.size, 214);
  assert.equal(indexBank([...read('exam'), ...collection.groups]).size, 414);
  const unique = new Set(),
    audio = new Set();
  for (const { ids, id } of collection.exams.values()) {
    assert.equal(ids.length, id === 'placement' ? 10 : 12);
    assert.equal(ids.filter((i) => bank.get(i).g.part === 4).length, 4);
    for (const key of ids) {
      const { g, q } = bank.get(key);
      unique.add(JSON.stringify([g.stimulus, q.prompt]));
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices[q.answer] && q.explanation.length >= 10);
      if (g.part === 4) {
        assert.ok(g.audio);
        audio.add(g.audio);
        assert.ok(existsSync(new URL('../dist/client' + g.audio, import.meta.url)), key);
      }
    }
  }
  assert.equal(unique.size, 214);
  assert.equal(audio.size, 72);
});
