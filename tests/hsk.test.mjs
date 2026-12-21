import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  levels,
  wordCounts,
  listenCounts,
  wordLevel,
  rate,
  due,
  normalize,
  foldSearch,
  matchReading,
  topics,
  sceneCode,
  choices,
  validHsk,
} from '../dist/client/hsk-model.mjs';

const load = (file) =>
  JSON.parse(
    readFileSync(new URL('../dist/client/data/hsk/' + file + '.json', import.meta.url), 'utf8'),
  );
const filled = (s) => typeof s === 'string' && s.trim().length > 0;
const listen = listenCounts.map((n, k) =>
  Array.from({ length: Math.ceil(n / 1200) }, (_, j) => load('s' + (k + 1) + '-' + j)).flat(),
);

test('all HSK dictations have a valid topic, translation and stable audio reference', () => {
  const tags = new Set();
  assert.equal(listen.flat().length, 9931);
  listen.forEach((rows, k) => {
    assert.equal(rows.length, listenCounts[k]);
    rows.forEach(([zh, py, tr, topic, vi], n) => {
      assert.ok([zh, py, tr].every(filled));
      assert.ok(Object.hasOwn(topics, topic));
      tags.add(topic);
      assert.equal(Boolean(vi), k < 2);
      const file = sceneCode((k + 1) * 10000 + n + 1);
      assert.equal(file.index, n);
      assert.equal(file.book, k + 1);
      assert.match(file.id, /^hsk[1-7]-\d{4}$/);
    });
  });
  assert.ok(tags.size >= 20);
  assert.equal(sceneCode(70000), null);
  assert.equal(sceneCode(75578), null);
});

test('11,000 word entries resolve to the correct level and an example containing the headword', () => {
  const seen = new Set();
  levels.forEach((level, k) => {
    const words = load('v' + (k + 1));
    assert.equal(words.length, wordCounts[k]);
    for (const [id, zh, py, vi, pos, code] of words) {
      assert.ok(Number.isInteger(id) && id > 0 && id <= 11000 && !seen.has(id));
      seen.add(id);
      assert.equal(wordLevel(id), level);
      assert.doesNotMatch(
        vi,
        /^(?:biến thể (?:cũ|er hoá) của|viết tắt của)\s*\p{Script=Han}+$/iu,
        id + ' ' + zh,
      );
      if (id === 1095) assert.equal(vi, 'cửa sổ');
      if (id === 6682) assert.ok(pos === 'Phó từ' && code[0].includes('概不'));
      assert.ok([zh, py, vi, pos].every(filled), String(id));
      const ref = Array.isArray(code) ? null : sceneCode(code);
      const example = ref ? listen[ref.book - 1][ref.index] : code;
      assert.ok(
        Array.isArray(example) && example.slice(0, 3).every(filled) && example[0].includes(zh),
        id + ' ' + zh,
      );
    }
    const options = choices(words[0], words, () => 0.7);
    assert.equal(new Set(options).size, 4);
    assert.ok(options.includes(words[0][3]));
  });
  assert.equal(seen.size, 11000);
});

test('HSK grammar has eight patterns and sixteen distinct sentences per level', () => {
  const grammar = load('grammar'),
    seen = new Set();
  assert.equal(grammar.length, 56);
  for (const level of levels) {
    const patterns = grammar.filter((g) => g.level === level);
    assert.equal(patterns.length, 8);
    for (const { title, pattern, note, lines } of patterns) {
      assert.ok([title, pattern, note].every(filled));
      assert.equal(lines.length, 2);
      for (const [chunks, py, vi] of lines) {
        assert.ok(chunks.length > 1 && chunks.every(filled) && filled(py) && filled(vi));
        seen.add(normalize(chunks.join('')));
      }
    }
  }
  assert.equal(seen.size, 112);
});

test('review timing resets after forgetting, caps at 60 days, and uses seconds for persistence', () => {
  const now = 1731000000000;
  let row = rate(undefined, false, now);
  assert.equal(due(row, now + 599999), false);
  assert.ok(due(row, now + 600000));
  for (const days of [1, 3, 7, 14, 30, 60, 60]) {
    row = rate(row, true, now);
    assert.equal(row[1] * 1000 - now, days * 86400000);
  }
  assert.deepEqual(rate(row, false, now), [0, now / 1000 + 600]);
  assert.ok(
    validHsk({
      cards: { 147: row },
      pins: { 147: true },
      goal: 20,
      heard: { 75577: true },
      grammar: { 111: true },
    }),
  );
});

test('search ignores diacritics, dictation ignores punctuation but requires every character', () => {
  assert.equal(foldSearch('Nǐ hǎo'), foldSearch('nihao'));
  assert.equal(foldSearch('Đặt câu'), foldSearch('dat cau'));
  assert.ok(matchReading('老师您好', '老师，您好！'));
  assert.equal(matchReading('老师你好', '老师，您好！'), false);
  assert.equal(matchReading('。', '。'), false);
});
