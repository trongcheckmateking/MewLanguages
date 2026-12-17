import test from 'node:test';
import assert from 'node:assert/strict';
import { toeicBands, tracks, units } from '../dist/client/mew-content.mjs';

test('TOEIC bands are contiguous, with advanced material accurately labeled', () => {
  assert.deepEqual(
    toeicBands.map((x) => x.range),
    ['0 → 200', '200 → 400', '400 → 600', '600 → 800', '800 → 990'],
  );
  assert.deepEqual(
    toeicBands.filter((x) => x.extension).map((x) => x.range),
    ['600 → 800', '800 → 990'],
  );
});
test('Published samples have valid answers and cover four Aptis skills plus Core', () => {
  assert.deepEqual(Object.keys(units), ['aptis/b1', 'aptis/b2', 'hsk/1', 'jlpt/n5']);
  for (const [route, unit] of Object.entries(units)) {
    const [track, level] = route.split('/');
    assert.ok(tracks[track].levels.some((entry) => entry.id === level));
    for (const q of [unit.listening, unit.reading, ...(unit.core ? [unit.core] : [])]) {
      assert.ok(Number.isInteger(q.answer));
      assert.ok(q.answer >= 0 && q.answer < q.options.length);
      assert.ok(q.why && q.text);
    }
    assert.ok(unit.writing);
    if (track === 'aptis') assert.ok(unit.core && unit.speaking);
  }
});
