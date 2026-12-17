import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { levels, listenCounts } from '../dist/client/hsk-model.mjs';
import {
  createQuestions,
  result,
  answered,
  newPaper,
  trackWriting,
  validLab,
} from '../dist/client/hsk-lab-model.mjs';

const data = (name) =>
  JSON.parse(
    readFileSync(new URL('../dist/client/data/' + name + '.json', import.meta.url), 'utf8'),
  );
const index = data('hanzi/index'),
  allowed = new Set(data('hanzi/chars'));
const packs = new Map();
function getChar(ch) {
  const [id] = index[ch];
  if (!packs.has(id)) packs.set(id, data('hanzi/pack-' + id));
  return packs.get(id)[ch];
}

test('all characters of all seven HSK groups have stroke paths, order, input guides and a valid first word', () => {
  const books = levels.map((_, i) => data('hsk/v' + (i + 1)));
  const characters = new Set(
    books
      .flat()
      .map((w) => w[1])
      .join(''),
  );
  assert.equal(characters.size, 3088);
  assert.deepEqual(characters, allowed);
  for (const ch of characters) {
    const { strokes, medians } = getChar(ch);
    const [, n, b, i] = index[ch];
    assert.equal(n, strokes.length);
    assert.equal(n, medians.length);
    assert.ok(books[b - 1][i][1].includes(ch));
    assert.ok(n > 0 && strokes.every((path) => path.startsWith('M') && !/[<>"]/.test(path)));
    assert.ok(
      medians.every(
        (points) =>
          points.length >= 2 && points.every((p) => p.length === 2 && p.every(Number.isFinite)),
      ),
    );
  }
});

test('all 72 radical links open characters with highlighted radical strokes', () => {
  const roots = data('hsk/radicals');
  assert.equal(roots.length, 24);
  const all = new Set();
  for (const row of roots) {
    assert.equal(row.length, 6);
    assert.equal([...row[5]].length, 3);
    for (const ch of row[5]) {
      const { radStrokes, strokes } = getChar(ch);
      assert.ok(radStrokes?.length && radStrokes.every((i) => strokes[i]), ch);
      all.add(ch);
    }
  }
  assert.equal(all.size, 72);
});

test('a repeated glyph counts once, improves with practice and stays within the account quota', () => {
  let saved = trackWriting({}, '一', 2);
  saved = trackWriting(saved, '一', 0);
  saved = trackWriting(saved, '一', 1);
  assert.deepEqual(saved, { 一: [3, 0] });
  const written = Object.fromEntries([...allowed].map((k) => [k, [99999, 9999]]));
  const doc = { written, pending: {}, history: {} };
  for (const l of levels) {
    doc.pending[l] = newPaper(4294967295);
    doc.history[l] = Array(5).fill({
      version: 1,
      seed: 4294967295,
      answers: [...Array(9).fill('1'), '0213456', '1302456', '3210'],
      score: 12,
      date: 1797331000,
    });
  }
  assert.ok(validLab(doc, allowed));
  assert.ok(Buffer.byteLength(JSON.stringify(doc)) < 120000);
});

test('papers are reproducible, scoped to one level, graded by section and replayable after a pause', () => {
  const grammar = data('hsk/grammar');
  levels.forEach((level, k) => {
    const words = data('hsk/v' + (k + 1));
    const scenes = Array.from({ length: Math.ceil(listenCounts[k] / 1200) }, (_, i) =>
      data('hsk/s' + (k + 1) + '-' + i),
    ).flat();
    const patterns = grammar.filter((r) => r.level === level),
      bank = { words, scenes, patterns };
    for (const seed of [0, 758, 4294967295]) {
      const questions = createQuestions(bank, seed);
      assert.equal(questions.length, 12);
      const pending = newPaper(seed);
      assert.deepEqual(questions, createQuestions(bank, JSON.parse(JSON.stringify(pending)).seed));
      assert.equal(new Set(questions.slice(0, 6).map((q) => words[q.i][1])).size, 6);
      for (const item of questions) {
        const { kind, i, options, key } = item;
        assert.equal(new Set(options).size, options.length);
        assert.equal(answered(item, ''), false);
        assert.equal(answered(item, key), true);
        if (kind === 'order') {
          assert.notEqual(options.join(''), patterns[i >> 1].lines[i % 2][0].join(''));
          assert.deepEqual(
            [...key].map((j) => options[j]),
            patterns[i >> 1].lines[i % 2][0],
          );
          assert.equal(answered(item, key.slice(0, -1)), false);
        } else {
          assert.equal(options.length, 4);
          assert.equal(
            options[key],
            kind === 'listen' ? scenes[i][0] : words[i][kind === 'gap' ? 1 : 3],
          );
        }
      }
      const answers = questions.map((q) => q.key);
      assert.equal(result(questions, answers).score, 12);
      for (const i of [0, 3, 7, 10]) answers[i] = '';
      const review = result(questions, answers);
      assert.deepEqual(review.missed, [0, 3, 7, 10]);
      assert.deepEqual(
        review.groups.map((g) => g.score),
        [2, 2, 2, 2],
      );
      assert.equal(
        result(
          review.missed.map((i) => questions[i]),
          review.missed.map((i) => questions[i].key),
        ).score,
        4,
      );
    }
  });
});
