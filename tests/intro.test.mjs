import test from 'node:test';
import assert from 'node:assert/strict';
import { charts } from '../dist/client/intro-sounds.mjs';
import { lessons, topics } from '../dist/client/intro-words.mjs';
import { validBasics, wordCount } from '../dist/client/intro-progress.mjs';

test('Reading charts cover Pinyin, both basic kana sets and the British English sounds', () => {
  const counts = { en: [26, 12, 8, 24], ja: [46, 46, 25, 33, 8], zh: [21, 36, 5, 8] };
  for (const [lang, groups] of Object.entries(charts)) {
    assert.deepEqual(
      groups.map((g) => g.tiles.length),
      counts[lang],
    );
    for (const [s, g] of groups.entries()) {
      assert.equal(new Set(g.tiles.map((t) => t.symbol)).size, g.tiles.length);
      for (const [i, t] of g.tiles.entries()) {
        for (const v of ['symbol', 'reading', 'sample', 'meaning', 'hint'])
          assert.ok(t[v]?.trim(), lang + ' ' + s + ' ' + i + ' ' + v);
        assert.ok(validBasics({ [lang + '-sound-' + s + '-' + i]: true }));
      }
      assert.ok(!validBasics({ [lang + '-sound-' + s + '-' + g.tiles.length]: true }));
    }
  }
  assert.deepEqual(
    charts.ja[0].tiles.map((t) => t.parallel),
    charts.ja[1].tiles.map((t) => t.symbol),
  );
  assert.equal(charts.en[0].tiles.map((t) => t.symbol[0]).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.deepEqual(
    charts.zh[2].tiles.map((t) => t.symbol),
    ['mā', 'má', 'mǎ', 'mà', 'ma'],
  );
});
test('Every beginner word is used in its sentence and has a reading and a translation', () => {
  for (const [lang, list] of Object.entries(lessons)) {
    assert.equal(list.length, wordCount);
    assert.equal(list.length, topics[lang].length * 6);
    for (const [i, item] of list.entries()) {
      assert.ok(item.note && item.reading && item.meaning && item.phonetic && item.translation);
      assert.ok(item.parts.length > 1 && item.chunks.length > 1);
      assert.ok(item.sentence.toLowerCase().includes(item.word.toLowerCase()), item.word);
      if (lang === 'en') {
        assert.match(item.phonetic, /^\/.*\/$/);
        assert.equal(item.parts.join(''), item.word);
      }
      for (const stage of ['mix', 'word', 'sentence'])
        assert.ok(validBasics({ [lang + '-' + stage + '-' + i]: true }));
    }
  }
});
test('Only bounded beginner flags and short drafts can be saved', () => {
  assert.ok(
    validBasics({ 'zh-draft-0': '你'.repeat(350), 'ja-word-17': true, 'en-sound-1-11': false }),
  );
  for (const data of [
    null,
    [],
    'bad',
    { 'ja-draft-1': 'x'.repeat(351) },
    { 'zh-draft-1': true },
    { 'zh-sound-4-0': true },
    { 'ja-word-18': true },
    { 'ja-word-00': true },
    { 'en-mix-1': 1 },
    { 'en-sentence-0': 'ok' },
    { 'ko-word-1': false },
    { 'zh-key-4': true },
  ]) {
    assert.ok(!validBasics(data));
  }
});
