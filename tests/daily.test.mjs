import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deck, earlierErrors, insight, ready } from '../dist/client/features/daily/deck.mjs';
import {
  subjects,
  review,
  answer,
  beginRun,
  currentRun,
  emptyRecap,
  choiceOrder,
  summary,
  dueItems,
  plusDays,
  validRecap,
} from '../dist/client/features/daily/schedule.mjs';
import { partFive } from '../dist/client/features/daily/part-five.mjs';
import { countdown, remaining } from '../dist/client/features/daily/timer.mjs';
import { gradeExercise, exercise } from '../dist/client/aptis-practice.mjs';
import { validDocument, mergeDocs } from '../dist/client/features/account/transfer-model.mjs';
import { activityTrack } from '../dist/client/features/study-progress/calendar.mjs';
import {
  question,
  noteEditor,
  bookRow,
  planner,
  analytics,
  week,
  extraLinks,
} from '../dist/client/features/daily/views.js';
import { guideFor } from '../dist/client/features/daily/guide.js';

import { names, directions, cue, alternatives } from '../dist/client/aptis-cues.mjs';
import { keyData } from '../dist/client/key-data.mjs';
import { chapters } from '../dist/client/phrases.mjs';
const day = '2026-12-27';
const decks = Object.fromEntries(
  await Promise.all(Object.keys(subjects).map(async (t) => [t, await deck(t)])),
);
const start = (t = 'toeic', level = 't0', n = 15) => ({
  ...emptyRecap(),
  runs: { [t]: beginRun(emptyRecap(), decks[t], t, level, day, n, 123456) },
});
const read = (p) => readFileSync(new URL('../dist/client/' + p, import.meta.url), 'utf8');

test('50 original Part 5 items span all five TOEIC bands, with stable keys and distinct choices', () => {
  assert.equal(partFive.length, 50);
  assert.equal(new Set(partFive.map((c) => c.ask)).size, 50);
  for (const id of ['t0', 't200', 't400', 't600', 't800']) {
    const rows = partFive.filter((c) => c.level === id);
    assert.equal(rows.length, 10);
    for (const c of rows) {
      assert.match(c.ask, /___/);
      assert.equal(c.choices.length, 4);
      assert.ok(c.why.length > 22);
    }
    assert.ok(new Set(rows.map((c) => choiceOrder(c, 1000).indexOf(c.right))).size >= 3);
  }
});
test('all daily choices can be marked, saved and retrieved. Aptis answers use the grading key and never require sound', () => {
  const all = emptyRecap();
  for (const [t, bank] of Object.entries(decks)) {
    assert.equal(bank.size, { toeic: 71, aptis: 1043, hsk: 127, jlpt: 336, chess: 11 }[t]);
    for (const [id, c] of bank) {
      assert.ok(c.ask && c.why && c.choices[c.right] && c.link, id);
      assert.equal(c.choices.length, new Set(c.choices).size);
      assert.equal(activityTrack('daily:' + id), t);
      assert.deepEqual(
        choiceOrder(c, 100).sort((a, b) => a - b),
        c.choices.map((_, i) => i),
      );
      assert.deepEqual(choiceOrder(c, 837), choiceOrder(c, 837));
      all.items[id] = review(null, c.right, c.right, day, 1000);
      const html = question(
        c,
        { ids: [id], picks: [], seed: 123, level: c.level },
        all,
        day,
        0,
        guideFor(c),
      );
      assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/, id);
      if (c.sound) assert.match(html, /data-voice=/);
      if (t === 'aptis') {
        assert.doesNotMatch(html, /data-voice|data-say|<audio/);
        const [, g, n, j] = id.match(/^aptis:a-([a-z]+)-(\d+):(\d+)$/);
        const q = exercise(g, Number(n));
        const picks = q.questions.map((s) => s.code);
        const [code, label] = q.questions[j].choices[c.right];
        picks[j] = code;
        assert.equal(label, c.choices[c.right]);
        assert.equal(gradeExercise(q, picks).perfect, true);
      }
    }
  }
  assert.equal(Object.keys(all.items).length, 1588);
  assert.ok(validDocument('recap', all));
});
test('daily selection is bounded, never mixes subjects, and resumes the next unanswered card after reload', () => {
  for (const [t, bank] of Object.entries(decks))
    for (const level of new Set([...bank.values()].map((c) => c.level)))
      for (const minutes of [15, 30, 45]) {
        let d = start(t, level, minutes),
          r = d.runs[t];
        assert.ok(ready(r, bank));
        assert.ok(r.ids.every((id) => bank.get(id).level === level));
        assert.ok(r.ids.length >= 5 && r.ids.length <= minutes / 3);
        assert.equal(new Set(r.ids).size, r.ids.length);
        assert.equal(currentRun(d, t, plusDays(day, 1)), null);
        for (const [i, id] of r.ids.entries()) {
          const c = bank.get(id);
          d = JSON.parse(JSON.stringify(answer(d, c, c.right, day, 123456 + i)));
          assert.equal(answer(d, c, c.right, day, 234567), d);
          assert.ok(validRecap(d));
          assert.equal(currentRun(d, t, day)?.ids[i + 1], r.ids[i + 1]);
        }
        assert.equal(currentRun(d, t, day), null);
        assert.equal(summary(d, t).hits, r.ids.length);
      }
});
test('correct answers expand spacing only once per due date and an error resets the interval', () => {
  let row = null,
    date = '2027-12-31';
  for (const delta of [1, 3, 7, 14, 30, 30]) {
    row = review(row, 1, 1, date, 300);
    assert.equal(row.due, plusDays(date, delta));
    const early = review(row, 1, 1, date, 301);
    assert.equal(early.due, row.due);
    assert.equal(early.stage, row.stage);
    date = row.due;
  }
  assert.equal(plusDays('2028-02-28', 1), '2028-02-29');
  row = review(row, 0, 1, date, 400);
  assert.equal(row.stage, 0);
  assert.equal(row.due, date);
  row = review(row, 1, 1, date, 401);
  assert.equal(row.stage, 1);
  assert.equal(row.miss, 0);
});
test('a wrong choice is prioritized across level changes, with a trace of the original mistake and safe notes', () => {
  let d = start(),
    id = d.runs.toeic.ids[0],
    c = decks.toeic.get(id);
  const wrong = (c.right + 1) % c.choices.length;
  d = answer(d, c, wrong, day, 222222);
  assert.deepEqual(dueItems(d, 'toeic', day), [id]);
  assert.deepEqual(dueItems(d, 'aptis', day), []);
  assert.equal(insight(d, decks.toeic, 'toeic').ids[0], id);
  d.runs.toeic = beginRun(d, decks.toeic, 'toeic', 't800', day, 15, 333333);
  assert.equal(d.runs.toeic.ids[0], id);
  d = answer(d, c, c.right, day, 444444);
  assert.equal(summary(d, 'toeic').fixed, 1);
  assert.equal(d.items[id].miss, wrong);
  d.notes[id] = { text: '</textarea><script>bad()</script>', at: 500000 };
  assert.ok(validRecap(d));
  assert.doesNotMatch(noteEditor(c, d) + bookRow(c, d, day), /<script>/);
  assert.equal(summary(d, 'toeic').errors, 0);
  assert.equal(insight(d, decks.toeic, 'toeic'), null);
});
test('earlier mistakes are suggestions only. New results supersede them', () => {
  const j = { runs: { office: { votes: [0, 0], order: [0, 1] } } },
    prior = structuredClone(j),
    d = emptyRecap();
  const id = 'toeic:q-office:0';
  assert.deepEqual(earlierErrors(decks.toeic, d, j), [id]);
  d.items[id] = review(null, 1, 1, day, 123);
  assert.deepEqual(earlierErrors(decks.toeic, d, j), []);
  assert.deepEqual(j, prior);
  assert.deepEqual(earlierErrors(decks.aptis, d, null, null, { 'result-long-3': false }), [
    'aptis:a-long-3:0',
  ]);
});
test('merge selects newest notes and source status including removals, and rejects malformed imports', () => {
  const a = start(),
    b = emptyRecap(),
    k = a.runs.toeic.ids[0];
  a.notes[k] = { at: 22, text: 'Ghi chú' };
  b.notes[k] = { at: 23, text: '' };
  a.marks['s1-01-2'] = { state: 1, at: 26 };
  b.marks['s1-01-2'] = { state: 0, at: 25 };
  const out = mergeDocs('recap', a, b);
  assert.equal(out.notes[k].text, '');
  assert.equal(out.marks['s1-01-2'].state, 1);
  assert.ok(validDocument('recap', out));
  for (const edit of [
    (v) => v.runs.toeic.ids.push(k),
    (v) => v.runs.toeic.picks.push(3),
    (v) => (v.notes[k].text = 'x'.repeat(241)),
    (v) => (v.runs.toeic.ids[0] = 'aptis:a-gaps-1:1'),
    (v) => (v.notes['<img>'] = v.notes[k]),
    (v) => (v.runs.toeic.day = '2026-02-30'),
    (v) => (v.marks['s1-01-2'].state = 9),
    (v) => (v.japanese['other'] = { on: true, at: 22 }),
  ]) {
    const x = structuredClone(out);
    edit(x);
    assert.equal(validDocument('recap', x), false);
  }
});
test('weekly activity and time remaining are computed separately from answers and marks', () => {
  assert.equal(countdown(remaining({ until: 11400 }, 1000)), '00:11');
  assert.equal(countdown(remaining({ until: 0, left: 300000 }, 2000)), '05:00');
  assert.equal(countdown(remaining({ until: 1 }, 1000000)), '00:00');
  const html = week(
    'jlpt',
    { [day]: { 'daily:jlpt:q-tokyo:2': true, 'daily:hsk:q-cafe:0': true } },
    day,
  );
  assert.match(html, /1\/7 ngày/);
  assert.match(html, /27\/12\/2026, 1 hoạt động/);
  for (const [t, bank] of Object.entries(decks)) {
    const level = bank.values().next().value.level,
      doc = emptyRecap();
    const ctx = {
      bank,
      doc,
      day,
      t,
      level,
      minutes: 30,
      plan: beginRun(doc, bank, t, level, day, 30, 5555),
      docs: {},
      earlier: [],
    };
    assert.doesNotMatch(planner(ctx) + analytics(ctx), /undefined|NaN|\[object Object\]/);
  }
});
test('offline pack includes every static module dependency and no personal endpoints', () => {
  const worker = read('reader-worker.js');
  const files = worker.match(/const files = \[([^\]]+)\]/)[1].match(/\/[-\w/.]+/g);
  for (const name of files) {
    const raw = read(name.slice(1));
    assert.doesNotMatch(raw, /\/api\/|sessionStorage|localStorage/);
    for (const [, ref] of raw.matchAll(/from ['"](\.[^'"]+)['"]/g)) {
      const path = new URL(ref, 'https://example.test' + name).pathname;
      assert.ok(files.includes(path), path);
    }
  }
  assert.ok(files.includes('/features/daily/part-five.mjs'));
  assert.equal(Object.values(chapters).filter((c) => c.track !== 'aptis').length, 17);
  let count = 0;
  for (const key of Object.keys(names)) {
    assert.ok(directions[key]);
    for (let i = 0; i < keyData[key].length; i++) {
      assert.ok(alternatives(key, i).includes(cue(key, i).answer));
      count++;
    }
  }
  assert.equal(count, 408);
});

globalThis.window = { addEventListener() {} };
globalThis.document = {
  querySelector() {
    return null;
  },
  addEventListener() {},
  querySelectorAll() {
    return [];
  },
};
test('personal Aptis source register covers all 1,145 unique slots, opens the exact lesson and remains independent of grading', async () => {
  const { compareRows, comparison } = await import('../dist/client/features/aptis/compare.js');
  const rows = compareRows(),
    d = emptyRecap();
  assert.equal(new Set(rows.map((r) => r.id)).size, 1145);
  for (const [k, n] of Object.entries({
    Speaking: 297,
    Writing: 440,
    Listening: 299,
    Reading: 109,
  }))
    assert.equal(rows.filter((r) => r.skill === k).length, n);
  for (const r of rows) {
    assert.match(r.link, /^#keys\//);
    const html = comparison(r);
    assert.doesNotMatch(html, /undefined|NaN|\[object Object\]/);
    assert.match(html, /rel="noopener noreferrer"/);
    if (r.skill === 'Writing')
      assert.ok(html.includes('writingkey' + String(r.topic.index).padStart(3, '0') + '.html'));
    d.marks[r.id] = { at: 100, state: 2 };
  }
  assert.ok(validRecap(d));
  assert.equal(summary(d, 'aptis').tries, 0);
});
test('lookup uses the existing 600 English, 11000 HSK and 225 Japanese vocabulary entries. Searches do not transmit the query', async () => {
  const { dictionary, findWords } = await import('../dist/client/features/daily/dictionary.js');
  const { localeFor } = await import('../dist/client/features/daily/lookup.js');
  const source = (k) => JSON.parse(read('data/' + k + '.json'));
  const en = await dictionary('en', source),
    zh = await dictionary('zh', source),
    ja = await dictionary('ja', source);
  assert.equal(en.length, 600);
  assert.equal(zh.length, 11000);
  assert.equal(ja.length, 225);
  assert.equal(findWords(en, ' DEADLINE! ')[0].vi, 'hạn chót');
  assert.equal(findWords(zh, 'nihao')[0].word, '你好');
  assert.ok(findWords(ja, 'まいあさ').some((w) => w.word === '毎朝'));
  assert.equal(localeFor('jlpt', '朝'), 'ja');
  assert.equal(localeFor('hsk', '你好'), 'zh');
  const d = emptyRecap();
  for (const w of ja) d.japanese[w.id] = { at: 100, on: true };
  assert.equal(Object.keys(d.japanese).length, 225);
  assert.ok(validDocument('recap', d));
  for (const w of [...en, ...zh, ...ja]) assert.ok(w.word && w.vi && w.path);
});
test('old suggestions stay in band while already scheduled reviews survive level changes', () => {
  const bank = decks.toeic,
    d = emptyRecap(),
    id = 'toeic:q-office:0';
  const j = { runs: { office: { votes: [0, 0], order: [0, 1] } } };
  assert.deepEqual(earlierErrors(bank, d, j, null, null, bank.get(id).level), [id]);
  const upper = [...bank.values()].find((c) => c.level === 't800').id;
  const lower = [...bank.values()].find((c) => c.level === 't0').id;
  const initial = beginRun(d, bank, 'toeic', 't0', day, 15, 445, [], [upper, lower]);
  assert.equal(initial.ids[0], lower);
  assert.ok(initial.ids.every((k) => bank.get(k).level === 't0'));
  assert.deepEqual(
    earlierErrors(bank, d, j, null, null, bank.get(id).level === 't0' ? 't800' : 't0'),
    [],
  );
  d.items[upper] = review(null, 1, 2, day, 444);
  assert.equal(beginRun(d, bank, 'toeic', 't0', day, 15, 445).ids[0], upper);
});
test('a fresh Aptis session samples distinct exercises, then prioritizes due items', () => {
  const d = emptyRecap(),
    bank = decks.aptis;
  const run = beginRun(d, bank, 'aptis', 'keys', day, 45, 500);
  assert.equal(new Set(run.ids.map((id) => bank.get(id).link)).size, 15);
  const id = run.ids.at(-1);
  d.items[id] = review(null, 2, 3, day, 50);
  assert.equal(beginRun(d, bank, 'aptis', 'keys', day, 15, 510).ids[0], id);
});
test('resume takes priority over the last completed daily session only for the current day', async () => {
  const { preferredTrack } = await import('../dist/client/features/daily/home.js');
  const d = start();
  d.runs.aptis = beginRun(d, decks.aptis, 'aptis', 'keys', day, 15, 777777);
  assert.equal(preferredTrack(d, day, 'chess'), 'aptis');
  d.runs.aptis.picks = d.runs.aptis.ids.map(() => 0);
  assert.equal(preferredTrack(d, day, 'chess'), 'toeic');
  d.runs.toeic.picks = d.runs.toeic.ids.map(() => 0);
  assert.equal(preferredTrack(d, day, 'chess'), 'aptis');
  assert.equal(preferredTrack(d, plusDays(day, 1), 'chess'), 'chess');
});
test('study shortcuts use the selected daily language, regardless of saved profile', () => {
  for (const t of ['aptis', 'hsk', 'jlpt', 'toeic'])
    assert.ok(extraLinks(t, {}).includes('href="#dictionary/' + t + '"'));
  assert.doesNotMatch(extraLinks('chess', {}), /dictionary/);
  assert.match(extraLinks('toeic', {}), /vocab-due/);
});
