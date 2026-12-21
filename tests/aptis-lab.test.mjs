import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyData, swapVoice } from '../dist/client/key-data.mjs';
import { exercise, gradeExercise, lengths, sequence } from '../dist/client/aptis-practice.mjs';
import { readFileSync } from 'node:fs';

test('Every selectable Aptis exercise validates the existing reference code and rejects a changed answer', () => {
  const tracks = new Set();
  let total = 0;
  for (const [group, rows] of Object.entries(keyData)) {
    for (const [i, [, raw]] of rows.entries()) {
      total++;
      for (const male of group === 'speakers' ? [false, true] : [false]) {
        const ex = exercise(group, i, male);
        const expected = male ? swapVoice(raw) : raw;
        const answers = ex.memory || ex.order ? expected.split(' ') : [...expected];
        assert.equal(ex.questions.length, answers.length);
        assert.equal(gradeExercise(ex, answers).perfect, true);
        assert.equal(gradeExercise(ex, answers).key.replaceAll(' · ', ' '), expected);
        for (const [n, q] of ex.questions.entries()) {
          assert.ok(q.question);
          assert.ok(q.choices.every(([k, l]) => k && l));
          assert.equal(new Set(q.choices.map((c) => c[1])).size, q.choices.length);
          assert.equal(q.choices.filter(([id]) => id === answers[n]).length, 1);
          const other = q.choices.find(([id]) => id !== answers[n]);
          assert.equal(gradeExercise(ex, answers.with(n, other[0])).correct, answers.length - 1);
        }
        if (ex.lines) {
          assert.ok(ex.lines.every(([v, t]) => v && t));
          assert.ok(ex.lines.length > 0);
          assert.equal(ex.audio, undefined);
          tracks.add(JSON.stringify([group, i, male]));
          if (group === 'pairs') assert.equal(ex.lines.length, 4);
        }
      }
    }
  }
  assert.equal(total, 408);
  assert.equal(tracks.size, 316);
});
test('The listening sets cover all 210 short questions once. Set routes stay in bounds', () => {
  const items = Array.from({ length: 15 }, (_, n) => sequence('listen', n + 1)).flat();
  assert.deepEqual(
    items.filter(([g]) => g === 'short'),
    sequence('short'),
  );
  for (const [g, i] of [
    ...items,
    ...Array.from({ length: 11 }, (_, n) => sequence('read', n + 1)).flat(),
  ]) {
    assert.ok(exercise(g, i));
  }
  for (const input of [NaN, -1, 0, 1.2, Infinity, 20])
    assert.deepEqual(sequence('listen', input), []);
  assert.equal(exercise('short', 210), null);
  assert.equal(exercise('constructor', 1), null);
  assert.equal(lengths.grammar, 28);
});
test('All 39 Reading passages match the five original codes and always shuffle for a new attempt', async () => {
  const { shuffledOrder, moveSentence } = await import('../dist/client/aptis-order.js');
  assert.equal(keyData.order.length, 39);
  for (const [i, [, key]] of keyData.order.entries()) {
    const q = exercise('order', i);
    assert.ok(q.order && q.intro && q.why && !q.memory);
    assert.equal(q.sentences.length, 5);
    const solution = q.sentences.map((s) =>
      s
        .trim()
        .split(/[\s']+/)
        .slice(0, 5)
        .map((w) => w[0])
        .join('')
        .toUpperCase(),
    );
    assert.equal(new Set(solution).size, 5);
    assert.equal(solution.join(' '), key);
    const prev = shuffledOrder(q.questions, [], () => 0.999);
    const next = shuffledOrder(q.questions, prev, () => 0.999);
    assert.notDeepEqual(next, prev);
    for (const picks of [prev, next]) {
      assert.deepEqual([...picks].sort(), [...solution].sort());
      assert.equal(gradeExercise(q, picks).perfect, false);
    }
    assert.equal(gradeExercise(q, solution).perfect, true);
    assert.equal(gradeExercise(q, moveSentence(solution, 0, 4)).correct, 0);
    assert.equal(gradeExercise(q, moveSentence(solution, 0, 4, true)).correct, 3);
    assert.deepEqual(moveSentence(moveSentence(solution, 3, 0), 0, 3), solution);
    assert.deepEqual(moveSentence(solution, 0, 99), solution);
    assert.equal(solution.join(' '), key);
  }
});
test('All 408 retrieval cards have distinct alternatives, bilingual cues and a matching offline edition', async () => {
  const { cue, names, alternatives, studyText } = await import('../dist/client/aptis-cues.mjs');
  assert.deepEqual(Object.keys(names), Object.keys(keyData));
  const sizes = {
    short: 1,
    pairs: 4,
    speakers: 4,
    long: 2,
    gaps: 5,
    order: 5,
    people: 3,
    headings: 7,
  };
  let total = 0;
  for (const g of Object.keys(names)) {
    for (const [i, row] of keyData[g].entries()) {
      total++;
      for (const male of g === 'speakers' ? [true, false] : [false]) {
        const c = cue(g, i, male);
        assert.equal(c.code, male ? swapVoice(row[1]) : row[1]);
        assert.equal(c.terms.length, sizes[g]);
        if (['short', 'pairs', 'speakers', 'long', 'headings'].includes(g))
          assert.equal(c.translations.length, sizes[g]);
        assert.ok(
          [...c.terms, ...c.translations, c.voice, c.answer, c.tip, c.prompt].every((s) =>
            s?.trim(),
          ),
        );
        for (const r of [0, 0.528, 0.99999]) {
          const choices = alternatives(g, i, male, () => r);
          assert.equal(new Set(choices).size, 3);
          assert.ok(choices.includes(c.answer));
        }
      }
    }
  }
  assert.equal(total, 408);
  for (const [i, hours] of [
    [8, 'three'],
    [69, 'seven'],
    [191, 'three'],
  ]) {
    assert.equal(cue('short', i).voice, hours + ' hours');
    assert.match(cue('short', i).prompt, /Kéo dài/);
  }
  assert.equal(cue('speakers', 0, true).code, '1020');
  assert.equal(cue('speakers', 13).code, '0021');
  assert.equal(cue('long', 0).terms[1], 'experience through travel');
  assert.equal(cue('pairs', 1).terms[1], 'avoid driving to work');
  assert.equal(cue('gaps', 0).answer, 'green · dinner · movies');
  assert.equal(cue('constructor', 1), null);
  assert.equal(cue('long', 59), null);
  const file = readFileSync(
    new URL('../dist/client/assets/Mew-Aptis-408-key.txt', import.meta.url),
    'utf8',
  );
  assert.equal(file.trim(), studyText().trim());
  assert.equal(file.match(/^\d+\. /gm).length, total);
  assert.doesNotMatch(file, /undefined|NaN|EBDC|BAFC|@/);
});
test('Four-skill tips and models stay in the offline key pack, without legacy grammar or source links', async () => {
  const { cue, studyText } = await import('../dist/client/aptis-cues.mjs');
  const { tips, drills, letters, stories, spoken } = await import(
    '../dist/client/aptis-guides.mjs'
  );
  const { solutions, solutionNote } = await import('../dist/client/aptis-solutions.mjs');
  const file = studyText();
  assert.equal(stories.length, 11);
  assert.equal(new Set(stories).size, 11);
  stories.forEach((s, i) => {
    assert.equal(cue('headings', i).tip, s);
    assert.ok(file.includes(s));
  });
  assert.equal(Object.values(tips).flat().length, 25);
  for (const [name, sections] of Object.entries(tips)) {
    assert.equal(drills[name].length, sections.length);
    for (const text of drills[name]) assert.equal(file.includes(text), name !== 'grammar');
  }
  assert.equal(spoken.length, 4);
  const [short, long] = letters.map((s) => s.split(/\s+/).length);
  assert.ok(short >= 45 && short <= 55 && long >= 120 && long <= 150);
  assert.ok(!file.includes(solutionNote));
  assert.doesNotMatch(file, /aixstores|LỜI GIẢI GỢI Ý GRAMMAR/);
  assert.equal(solutions.length, 10);
  assert.equal(new Set(solutions.map((s) => s.source)).size, 10);
  for (const s of solutions) {
    assert.equal(s.rows.length, 10);
    assert.ok(s.rows.every((r) => r.length === 5 && r.every((v) => v.trim())));
    assert.ok(!file.includes(s.source + '.html'));
  }
  assert.equal(solutions[0].rows[4][2], 'đề lỗi*');
});
