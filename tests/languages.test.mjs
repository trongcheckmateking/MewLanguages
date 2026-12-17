import test from 'node:test';
import assert from 'node:assert/strict';
import { planFor, courses, choose, levelOf } from '../dist/client/course.mjs';
import { modules } from '../dist/client/modules.mjs';
import { keyData, swapVoice } from '../dist/client/key-data.mjs';
import { grade } from '../server/grading.mjs';

test('migrate existing learners and restore each track independently', () => {
  assert.equal(planFor({ path: 'target' }).path, 't400');
  assert.equal(planFor({ path: 'complete' }, { lessons: { 'speaking-10': {} } }).path, 't800');
  assert.equal(planFor({ path: 'foundation' }, {}, [{ mode: 's03' }]).path, 't200');
  let p = planFor();
  for (const [track, level] of [
    ['toeic', 't600'],
    ['aptis', 'b2'],
    ['jlpt', 'n4'],
    ['hsk', '4'],
  ])
    p = planFor(choose(p, track, level));
  assert.deepEqual(
    Object.keys(courses).map((t) => levelOf(p, t)),
    ['t600', 'b2', '4', 'n4'],
  );
  assert.deepEqual(choose(p, 'aptis', 'c2'), p);
  assert.equal(planFor({ track: 'constructor' }).track, 'toeic');
});
test('all language levels have material, unique choices and server grading', () => {
  assert.equal(modules.length, 51);
  assert.equal(new Set(modules.map((u) => u.id)).size, 51);
  for (const level of courses.jlpt.levels)
    assert.equal(modules.filter((u) => u.track === 'jlpt' && u.level === level.id).length, 4);
  for (const [key, p] of Object.entries(courses))
    if (key !== 'toeic') {
      for (const level of p.levels)
        assert.ok(modules.some((u) => u.track === key && u.level === level.id));
    }
  for (const u of modules) {
    assert.ok(u.task && u.meaning && u.focus);
    assert.equal(u.words.length, 5);
    for (const [term, gloss, reading] of u.words) {
      assert.ok(gloss && u.source.toLowerCase().includes(term.toLowerCase()), term);
      if (['hsk', 'jlpt'].includes(u.track)) assert.ok(reading && u.reading);
    }
    assert.equal(u.questions.length, 7);
    for (const q of u.questions) {
      assert.equal(new Set(q.choices).size, 3);
      assert.ok(q.choices[q.answer] && q.why && q.label);
    }
    const answers = u.questions.map((x) => x.answer);
    assert.equal(grade({ kind: 'unit', id: u.id, answers }).score, 100);
    answers[0] = (answers[0] + 1) % 3;
    assert.equal(grade({ kind: 'unit', id: u.id, answers, score: 100 }).correct, 6);
    answers[0] = 3;
    assert.equal(grade({ kind: 'unit', id: u.id, answers }), null);
  }
  assert.equal(grade({ kind: 'unit', id: '__proto__', answers: [] }), null);
});
test('408 references, leading zeroes, speaker inversion and group sizes', () => {
  const groups = {
    short: [210, /^[ABC]$/],
    pairs: [13, /^[A-F]{4}$/],
    speakers: [17, /^[012]{4}$/],
    long: [59, /^[ABC]{2}$/],
    gaps: [45, /^[ABC]{5}$/],
    order: [39, /^(?:[A-Z0-9]{1,5} ){4}[A-Z0-9]{1,5}$/],
    people: [14, /^[A-D]{7}$/],
    headings: [11, /^(?:[A-Z0-9]{1,5} ){6}[A-Z0-9]{1,5}$/],
  };
  for (const [name, [n, format]] of Object.entries(groups)) {
    assert.equal(keyData[name].length, n);
    for (const [label, key] of keyData[name]) {
      assert.ok(label);
      assert.match(key, format);
    }
  }
  assert.equal(keyData.short[209][1], 'C');
  assert.equal(keyData.speakers[13][1], '0021');
  assert.equal(swapVoice('0021'), '0012');
});
