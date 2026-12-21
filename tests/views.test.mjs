import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { courses, choose } from '../dist/client/course.mjs';
import { modules } from '../dist/client/modules.mjs';
import { units } from '../dist/client/mew-content.mjs';

globalThis.document = {
  addEventListener() {},
  querySelectorAll: () => [],
  querySelector: () => null,
};
globalThis.window = { addEventListener() {} };
globalThis.sessionStorage = { getItem: () => null, setItem() {} };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { saveDoc, profile, authPage } = await import('../dist/client/features/account/account.js');
const { loadAptis } = await import('../dist/client/aptis-start.js');
await loadAptis();
const { languages, syncTrack } = await import('../dist/client/languages.js');
const { setupPaths } = await import('../dist/client/pathways.js');
const { dashboard, languageHome, navigation } = await import('../dist/client/shell.js');
const { mewCourse, settingsPage } = await import('../dist/client/mew.js');
const read = (name) =>
  JSON.parse(readFileSync(new URL('../dist/client/data/' + name + '.json', import.meta.url)));
const state = { days: {}, words: {}, reviews: {}, lessons: {} };
const pathway = setupPaths({
  catalog: read('pathways'),
  words: ['work', 'commerce', 'life'].flatMap(read),
  lessons: read('lessons'),
  state,
});
function page(url) {
  const route = url.split('/');
  syncTrack(route);
  const result = languages(route, pathway);
  assert.doesNotMatch(result, /(?:NaN|undefined|null)/, url);
  return result;
}

test('home, study plans, deep links, settings and sign-in render for each track', () => {
  for (const [track, course] of Object.entries(courses)) {
    for (const level of course.levels) {
      saveDoc('plan', choose(profile(), track, level.id));
      const plan = page('plan/' + track);
      assert.ok(plan.includes(level.name));
      const html = dashboard(pathway, () => '');
      if (track === 'aptis') {
        assert.match(html, /href="#keys"/);
        assert.doesNotMatch(html, /href="#plan\/aptis"/);
      } else assert.ok(html.includes(level.name));
      assert.doesNotMatch(html, /NaN|undefined/);
      for (const lang of ['en', 'zh', 'ja']) assert.ok(html.includes('href="#learn/' + lang + '"'));
      const room = languageHome(pathway, () => ''),
        menu = navigation('learn');
      const content = room + menu.side + menu.top + plan;
      for (const [key, option] of Object.entries(courses)) {
        const allowed = option.language === course.language;
        assert.equal(
          content.includes(key === 'aptis' ? 'href="#keys"' : 'href="#plan/' + key + '"'),
          allowed,
          track + ' link ' + key,
        );
        if (!allowed) assert.ok(!content.includes(option.language), track + ' label ' + key);
      }
      if (track !== 'toeic') {
        for (const screen of ['skills', 'vocab', 'progress', 'exams'])
          assert.match(page(screen), /#(?:unit|quiz)\//);
      }
    }
  }
  assert.match(page('plan/s01'), /4 kỹ năng/);
  assert.equal(profile().track, 'toeic');
  assert.match(authPage(), /signin-with-chatgpt/);
  assert.match(settingsPage(), /data-mew-pref="accent"/);
  for (const [path, sample] of Object.entries(units))
    assert.ok(mewCourse(...path.split('/')).includes(sample.title));
});

test('each unit, result and correction renders with saved input escaped', () => {
  for (const u of modules) {
    saveDoc('languages', {
      [u.id]: { draft: '</textarea><script>', last: u.questions.map((q) => q.answer) },
    });
    const unit = page('unit/' + u.id + '/2');
    assert.equal(profile().track, u.track);
    assert.match(unit, /&lt;script&gt;/);
    assert.ok(unit.includes(u.words[2][0]));
    assert.ok(unit.includes('data-voice="' + u.locale + '"'));
    assert.equal(page('quiz/' + u.id).match(/type="radio"/g).length, 21);
    assert.match(page('quiz/' + u.id + '/result'), /7\/7 câu đúng/);
  }
});
test('Aptis references, 40 prompts and individual drafts are addressable', () => {
  saveDoc('aptis', { 'club-39': 'last saved note', 'short-1': true });
  const sheet = page('keys/bank');
  assert.equal(profile().track, 'aptis');
  assert.equal(sheet.match(/data-ref="/g).length, 8);
  assert.equal(sheet.match(/data-star="/g).length, 210);
  assert.match(sheet, /data-star="short-1" aria-pressed="true"/);
  assert.equal(page('studio').match(/<option /g).length, 40);
  assert.match(page('studio/39'), /last saved note/);
  assert.doesNotMatch(page('studio/0'), /last saved note/);
});
test('reference checking preserves leading zeroes and accepts readable separators', async () => {
  const { checkReference } = await import('../dist/client/aptis.js');
  const { keyData } = await import('../dist/client/key-data.mjs');
  for (const [group, items] of Object.entries(keyData)) {
    items.forEach(([, key], i) => {
      assert.ok(checkReference(group, i + 1, key.toLowerCase().replaceAll(' ', ' - ')).correct);
      assert.equal(checkReference(group, i + 1, '?').correct, false);
    });
    assert.equal(checkReference(group, items.length + 1, 'x'), null);
  }
  assert.ok(checkReference('speakers', 14, '00 12', true).correct);
  assert.ok(!checkReference('speakers', 14, '12', true).correct);
  assert.equal(checkReference('short', 0, 'A'), null);
  assert.equal(checkReference('short', 1, '  '), null);
  assert.equal(checkReference('constructor', 1, 'x'), null);
});
test('languages stay isolated, including every skill, coach, drill and course switch', async () => {
  const { optionsFor } = await import('../dist/client/drills.mjs');
  const { languageOf, languageInfo } = await import('../dist/client/targets.mjs');
  for (const u of modules.filter((x) => x.track !== 'toeic')) {
    const lang = languageOf(u.track),
      foreign = Object.entries(languageInfo).filter(([k]) => k !== lang);
    const pages = [
      'coach/' + u.id + '/speaking',
      'coach/' + u.id + '/writing',
      'coach/' + u.id + '/vocab/1',
      'skills',
      'vocab',
      'progress',
      'exams',
      'plan',
      ...optionsFor(u.track).map((k) => 'drill/' + u.id + '/' + k),
    ];
    for (const path of pages) {
      const html = page(path);
      const { side, top } = navigation(path.split('/')[0]);
      for (const [code, room] of foreign) {
        assert.ok(!(html + side + top).includes('#learn/' + code));
        for (const t of room.tracks) assert.ok(!(html + side + top).includes('#plan/' + t));
      }
    }
  }
  page('plan/aptis');
  syncTrack(['learn', 'ja']);
  assert.equal(profile().track, 'jlpt');
  syncTrack(['learn', 'zh']);
  assert.equal(profile().track, 'hsk');
  syncTrack(['learn', 'en']);
  assert.equal(profile().track, 'toeic');
  page('plan/toeic');
  syncTrack(['learn', 'zh']);
  syncTrack(['learn', 'en']);
  assert.equal(profile().track, 'toeic');
});

test('A2 vocabulary has its own filter and links to practice for each of the twenty words', () => {
  const entry = page('coach/a21/speaking');
  assert.match(entry, /20–30 giây/);
  const vocab = page('vocab');
  assert.equal(vocab.match(/class="textlink vocab-coach"/g).length, 20);
  assert.ok(vocab.includes('#coach/a24/vocab/4'));
  assert.doesNotMatch(vocab, /href="#unit\/b11/);
  assert.match(page('vocab/all'), /href="#unit\/b11/);
});
test('Key Aptis hides solutions on entry, exposes selectable options, transcripts without audio', () => {
  for (const path of [
    'keys/reading',
    'keys/listening',
    'keys/speaking',
    'keys/speak/4',
    'keys/read',
    'keys/listen',
    'keys/tips/reading',
    'keys/tips/listening',
    'keys/tips/writing',
    'keys/tips/grammar',
    'keys/tips/speaking',
    'keys/bank',
    'keys/saved',
    'keys/wrong',
  ]) {
    assert.ok(page(path).length > 150);
  }
  const one = page('keys/short/1');
  assert.equal(one.match(/type="radio"/g).length, 3);
  assert.match(one, /<details open class="ak-transcript"/);
  assert.match(one, /Kiểm tra/);
  assert.doesNotMatch(one, /Chính xác!|Key A<|Chưa đúng/);
  for (const [g, n] of Object.entries({
    short: 210,
    pairs: 13,
    speakers: 17,
    long: 59,
    gaps: 45,
    order: 39,
    people: 14,
    headings: 11,
  })) {
    for (let i = 1; i <= n; i++) {
      const html = page('keys/' + g + '/' + i);
      assert.match(html, /data-grade/);
      assert.doesNotMatch(html, /<audio|data-voice|data-rec-key|data-replay|data-twice|\.mp3/);
      assert.equal(
        html.includes('ak-transcript'),
        ['short', 'pairs', 'speakers', 'long'].includes(g),
      );
    }
  }
  assert.match(page('keys/listen/1/15'), /<strong>Speaker 4<\/strong>/);
  assert.match(page('keys/read/1/5'), /Luyện nhớ mã/);
  assert.doesNotMatch(page('keys/short/%3Cimg%3E'), /%3Cimg|<img/);
});
test('Every beginner board and quiz works through isolated, bounded language routes', async () => {
  const { lessons } = await import('../dist/client/intro-words.mjs');
  const { charts } = await import('../dist/client/intro-sounds.mjs');
  const { scramble, blocksFor } = await import('../dist/client/intro.js');
  for (const [lang, list] of Object.entries(lessons)) {
    const prefix = 'start/' + lang + '/';
    for (const [g, group] of charts[lang].entries()) {
      const board = page(prefix + 'sound/' + g);
      assert.equal(board.match(/data-letter="/g).length, group.tiles.length);
      assert.ok(board.includes('href="#learn/' + lang + '"'));
      assert.ok(board.includes('data-know'));
      const room = languageHome(pathway, () => '');
      assert.equal(room.match(/class="found-stop"/g).length, 4);
      for (const other of Object.keys(lessons).filter((l) => l !== lang)) {
        assert.ok(!(room + board + navigation('start').side).includes('href="#start/' + other));
      }
    }
    for (const [i, row] of list.entries()) {
      const word = page(prefix + 'word/' + i);
      assert.equal(word.match(/data-meaning="/g).length, 3);
      assert.ok(word.includes('data-meaning="' + i + '"'));
      for (const stage of ['mix', 'sentence']) {
        const rendered = page(prefix + stage + '/' + i);
        const { parts, pieces, bank, tones } = blocksFor(lang, stage, row);
        assert.equal(rendered.match(/data-block="/g).length, bank.length);
        assert.equal(rendered.match(/data-tone disabled/g)?.length || 0, tones ? 4 : 0);
        assert.ok(parts.every((p) => bank.includes(p)));
        const order = scramble(pieces, () => 0.999);
        assert.notDeepEqual(
          order.map((n) => pieces[n]),
          pieces,
        );
        assert.deepEqual(order.map((n) => pieces[n]).sort(), [...pieces].sort());
        if (stage === 'sentence')
          assert.ok(rendered.includes('data-rec-key="basics-' + lang + '-' + i + '"'));
      }
    }
    assert.match(page(prefix + 'word/99'), /data-item="0"/);
  }
  saveDoc('basics', { 'en-draft-0': '</textarea><script>' });
  assert.match(page('start/en/sentence/0'), /&lt;\/textarea&gt;&lt;script&gt;/);
  assert.doesNotMatch(page('start/zh/sentence/0'), /&lt;script/);
});
test('Standalone and mixed Reading tasks display English sentences and hide codes until grading', () => {
  for (const route of ['keys/order/1', 'keys/read/1/2', 'keys/order/39']) {
    const html = page(route);
    assert.equal(html.match(/data-line="/g).length, 5);
    assert.match(html, /Câu mở đầu/);
    assert.doesNotMatch(html, /data-pick=|OMWVD|Luyện nhớ mã/);
  }
});
test('Aptis memory cards, local models and Mew tests use distinct paths and progress', async () => {
  const { keyData } = await import('../dist/client/key-data.mjs');
  assert.match(page('keys'), /href="#keys\/memo"/);
  saveDoc('aptis', { 'recall-long-0': true, 'recall-pairs-0': false, 'result-short-0': true });
  const home = page('keys/memo');
  assert.match(home, /1 \/ 408 mục đã nhớ/);
  assert.match(home, /Ôn lại 1 mục sai/);
  assert.match(home, /Mew-Aptis-408-key.txt/);
  for (const [g, rows] of Object.entries(keyData)) {
    for (const i of [1, rows.length]) {
      const html = page('keys/memo/' + g + '/' + i);
      assert.equal(html.match(/data-choice=/g).length, 3);
      assert.ok(html.includes('href="#keys/' + g + '/' + i + '"'));
      assert.doesNotMatch(html, /Chính xác|mem-explain/);
    }
  }
  assert.match(page('keys/memo/long/99'), /data-index="0"/);
  assert.match(page('keys/memo/constructor/1'), /Học thuộc key/);
  const { writingKey } = await import('../dist/client/writing-keys.mjs');
  const { clubs } = await import('../dist/client/aptis.js');
  assert.equal(clubs.length, 40);
  const examples = new Set();
  for (const [i, [name, proposal]] of clubs.entries()) {
    const html = page('studio/' + i),
      { hook, casual, formal } = writingKey(i, proposal);
    assert.ok(html.includes(hook) && html.includes(name));
    assert.doesNotMatch(html, /aixstores|target="_blank"/);
    assert.equal(html.match(/class="key-letter"/g).length, 2);
    assert.doesNotMatch(html, /data-voice|Nghe thư|<audio/);
    for (const [text, min, max] of [
      [casual, 40, 55],
      [formal, 120, 150],
    ]) {
      const words = text.split(/\s+/).length;
      assert.ok(words >= min && words <= max, name + ' ' + words);
      examples.add(text);
    }
  }
  assert.equal(examples.size, 80);
  for (let i = 1; i <= 4; i++) {
    const html = page('keys/speak/' + i);
    assert.ok(html.includes('Bài nói mẫu MEW · Part ' + i));
    assert.doesNotMatch(html, /aixstores|target="_blank"/);
  }
});
test('Aptis has four local skills and no band, external study link or grammar entrance', () => {
  assert.match(page('keys/memo'), /href="#keys\/tips"/);
  const home = page('keys/tips');
  for (const k of ['reading', 'listening', 'speaking', 'writing']) {
    assert.ok(home.includes('href="#keys/tips/' + k + '"'));
    assert.doesNotMatch(page('keys/tips/' + k), /undefined|NaN/);
  }
  assert.equal(page('keys/tips/listening').match(/href="#keys\/memo\/speakers\/\d+"/g).length, 18);
  assert.match(page('keys/tips/listening'), /W · B · M · B \(2010\)/);
  assert.match(page('keys/tips/reading'), /href="#keys\/memo\/headings\/11"/);
  assert.equal(page('keys/tips/writing').match(/class="ak-example"/g).length, 2);
  for (let n = 1; n <= 4; n++)
    assert.doesNotMatch(page('keys/speak/' + n), /Nghe mẫu|data-voice|<audio|data-rec-key/);
  const hub = page('keys');
  assert.equal(hub.match(/class="lane-/g).length, 4);
  for (const path of ['keys/solutions', 'keys/solutions/1', 'keys/tips/grammar', 'keys/grammar/1'])
    assert.equal(page(path), hub);
  for (const path of [
    'keys',
    'keys/reading',
    'keys/listening',
    'keys/speaking',
    'studio',
    'keys/tips',
    'keys/bank',
    'keys/short/1',
    'keys/order/1',
  ]) {
    assert.doesNotMatch(page(path), /aixstores|#plan\/aptis|Grammar|\b(A1|A2|B1|B2|C1)\b/);
  }
  for (const [skill, n] of [
    ['reading', 109],
    ['listening', 299],
  ])
    assert.equal(page('keys/' + skill).match(/title="[^"]*">\d+<\/a>/g).length, n);
});
test('HSK home, study, review and exercise links select Chinese and the requested level', () => {
  for (const l of ['1', '2', '3', '4', '5', '6', '7-9']) {
    const home = page('hsk/home/' + l);
    assert.equal(profile().track, 'hsk');
    assert.equal(profile().levels.hsk, l);
    assert.ok(home.includes('#hsk/study/' + l + '/new'));
    assert.doesNotMatch(home, /JLPT|TOEIC|Aptis/);
    for (const mode of [
      'vocab',
      'review',
      'grammar',
      'listen',
      'study',
      'quiz',
      'ear',
      'pinyin',
      'pattern',
      'sentence',
    ]) {
      const html = page('hsk/' + mode + '/' + l + '/0');
      assert.ok(html.includes('data-mode="' + mode + '" data-l="' + l + '"'));
    }
  }
});
test('HSK review renders both pinned and rated words with their original card positions', async (t) => {
  const { mountHsk } = await import('../dist/client/hsk.js');
  const words = read('hsk/v1');
  saveDoc('hsk', { pins: { [words[2][0]]: true }, cards: { [words[8][0]]: [1, 1700000000] } });
  const list = { innerHTML: '' },
    host = {
      dataset: { mode: 'review', l: '1', part: '0' },
      querySelector: (s) => (s === '#hz-list' ? list : null),
    };
  t.mock.method(document, 'querySelector', (s) => (s === '#hz-root' ? host : null));
  t.mock.method(globalThis, 'fetch', async (url) => ({
    ok: url === '/data/hsk/v1.json',
    json: async () => words,
  }));
  await mountHsk();
  assert.match(list.innerHTML, /2 mục từ/);
  assert.equal(list.innerHTML.match(/class="hz-word"/g)?.length, 2);
  for (const i of [2, 8]) assert.ok(list.innerHTML.includes('#hsk/study/1/w' + i + '"'));
});
test('HSK continuation uses actual vocabulary counts instead of completion of a single situation', () => {
  saveDoc('plan', choose(profile(), 'hsk', '1'));
  saveDoc('languages', { h1: { done: true, best: 7 } });
  saveDoc('hsk', { cards: { 147: [1, 9999999999], 146: [1, 9999999999] } });
  const home = dashboard(pathway, () => '');
  assert.match(home, /Đã nhớ 2\/300 từ/);
  assert.doesNotMatch(home, /Đã xong cấp độ này|100%/);
  for (const mode of ['write', 'roots', 'check']) {
    assert.ok(page('hsk/home/1').includes('#hsk/' + mode + '/1'));
    assert.ok(page('hsk/' + mode + '/1').includes('data-mode="' + mode + '"'));
  }
  saveDoc('hsklab', { pending: { 1: { position: 2 } } });
  assert.match(
    dashboard(pathway, () => ''),
    /Câu 3\/12/,
  );
  assert.ok(page('hsk/write/1/20320-0').includes('data-part="20320-0"'));
});
test('choosing an answer persists the return point while browsing a different room does not', async () => {
  const { chooseAnswer, journey, restore, storeAttempt } = await import(
    '../dist/client/journey.js'
  );
  const { newJourney, freshRun, move } = await import('../dist/client/journey.mjs');
  const { quickPage } = await import('../dist/client/quick.js');
  saveDoc('journey', newJourney());
  saveDoc('hsklab', {});
  saveDoc('hsk', {});
  saveDoc('plan', choose(profile(), 'toeic', 't0'));
  assert.doesNotMatch(
    dashboard(pathway, () => ''),
    /Học tiếp/,
  );
  chooseAnswer(['lesson', 'reading', '0'], 2);
  syncTrack(['plan', 'aptis']);
  syncTrack(['learn', 'ja']);
  assert.equal(profile().track, 'jlpt');
  assert.match(
    dashboard(pathway, () => ''),
    /Đọc · Bài 1/,
  );
  assert.deepEqual(restore(0), ['lesson', 'reading', '0']);
  assert.equal(profile().track, 'toeic');
  assert.equal(journey().recent[0].choice, 2);
  const run = move('pieces', move('pieces', freshRun('pieces'), 'answer', 'h2'), 'next');
  storeAttempt('pieces', run);
  syncTrack(['learn', 'zh']);
  assert.match(
    dashboard(pathway, () => ''),
    /Thế 2\/6/,
  );
  assert.deepEqual(restore(0), ['sprint', 'pieces']);
  assert.match(quickPage('sprint', 'pieces'), /Tượng c1/);
  assert.doesNotMatch(navigation('sprint', 'pieces').side, /TOEIC|JLPT|HSK|Aptis/);
  assert.deepEqual(restore(1), ['lesson', 'reading', '0']);
});

test('a completed N5 lesson is not labelled as a finished certificate level', () => {
  saveDoc('plan', choose(profile(), 'jlpt', 'n5'));
  saveDoc('languages', { j5: { done: true, best: 5 } });
  const partial = languageHome(pathway, () => '');
  assert.match(partial, /1\/9 bài/);
  assert.match(partial, /Mua trái cây/);
  saveDoc('languages', {
    j5: { done: true, best: 5 },
    j5b: { done: true, best: 5 },
    j5c: { done: true, best: 5 },
    j5d: { done: true, best: 5 },
  });
  const existing = languageHome(pathway, () => '');
  assert.match(existing, /4\/9 bài/);
  assert.match(existing, /Bữa sáng ở nhà/);
  const finished = Object.fromEntries(
    ['j5', 'j5b', 'j5c', 'j5d', 'j5e', 'j5f', 'j5g', 'j5h', 'j5i'].map((id) => [
      id,
      { done: true, best: 5 },
    ]),
  );
  saveDoc('languages', finished);
  const room = languageHome(pathway, () => '');
  assert.match(room, /Đã học xong các bài hiện có/);
  assert.match(room, /9\/9 bài/);
  assert.doesNotMatch(room, /Đã xong cấp độ này/);
});
test('Aptis starts with an eight-format recall circuit and prioritises missed keys', async () => {
  const { keyCircuit } = await import('../dist/client/aptis-recall.js');
  const circuit = keyCircuit({ 'recall-short-3': false, 'recall-order-0': true }, '2026-12-17');
  assert.equal(new Set(circuit.map(([k]) => k)).size, 8);
  assert.deepEqual(circuit[0], ['short', 3]);
  assert.equal(circuit.find(([k]) => k === 'order')[1], 1);
  const round = page('keys/round');
  assert.match(round, /1\/8/);
  assert.match(round, /data-circuit/);
  assert.match(round, /data-peek/);
  assert.ok(page('plan/aptis').includes('href="#keys/round"'));
  assert.ok(!page('plan/jlpt').includes('href="#keys/round"'));
});
test('Every Speaking and Writing position opens in MEW. Drafts stay on the topic without voice controls', async () => {
  const { topics, topicLink } = await import('../dist/client/features/aptis/catalog.mjs');
  assert.match(page('keys/speaking'), /144 MỤC/);
  assert.match(page('studio/39'), /href="#keys\/topics\/w4\/40"/);
  for (const t of topics) {
    const html = page(topicLink(t).slice(1));
    assert.ok(html.includes('Mã bài ' + t.id));
    assert.ok(html.includes(t.title));
    const referenceUrls = [...html.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
    const pageName =
      t.k < 4 ? 'speaking_question' + t.part[1] : 'writingkey' + String(t.index).padStart(3, '0');
    assert.deepEqual(referenceUrls, [
      'https://aptis.aixstores.com/' + pageName + '.html',
      'https://aptis.aixstores.com/' + (t.k < 4 ? 'speaking' : 'writing') + '_meo.html',
    ]);
    assert.equal(
      (html.match(/target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/g) || [])
        .length,
      2,
    );
    assert.doesNotMatch(html, /data-voice|data-rec-key|<audio|\.mp3|Giọng đọc|bản thu/);
    if (t.k >= 4) assert.equal((html.match(/data-at-draft=/g) || []).length, t.fields.length);
  }
  assert.match(page('keys/topics/s2/27'), /Mục mẹo 28/);
  assert.match(page('keys/topics/constructor/2'), /data-at-search/);
  assert.match(page('keys/topics/w3/40'), /href="#keys\/topics\/w4\/40"/);
  assert.doesNotMatch(page('keys/topics/s3/999'), /data-rec-key/);
});
test('Aptis lets learners choose a specific part directly, with one visible number grid', async () => {
  const { keyNavigation } = await import('../dist/client/aptis-lab.js');
  const hub = page('keys');
  for (const skill of ['reading', 'listening']) {
    for (let i = 1; i <= 4; i++) {
      const url = 'keys/' + skill + '/' + i;
      assert.ok(hub.includes('href="#' + url + '"'));
      const shelf = page(url);
      assert.equal((shelf.match(/class="panel key-part" hidden/g) || []).length, 3);
      assert.ok(shelf.includes('href="#' + url + '" aria-current="page"'));
      assert.match(shelf, /data-find-key/);
      assert.match(shelf, /data-filter-key="miss"/);
      assert.match(shelf, /data-filter-key="saved"/);
    }
  }
  for (const letter of ['s', 'w'])
    for (let i = 1; i <= 4; i++) {
      const url = 'keys/topics/' + letter + i;
      assert.ok(hub.includes('href="#' + url + '"'));
      assert.match(page(url), /data-at-tile/);
    }
  assert.match(keyNavigation(['keys', 'order', '1']), /href="#keys\/reading" aria-current="page"/);
  assert.match(
    keyNavigation(['keys', 'topics', 'w3']),
    /href="#keys\/writing" aria-current="page"/,
  );
});
test('Aptis uses in-place answer buttons, numbered forms, and same-club paging', () => {
  const hub = page('keys');
  assert.match(hub, /Học theo bộ đề/);
  assert.match(hub, /href="#keys\/writing"/);
  assert.equal(page('keys/writing').match(/data-at-tile/g).length, 40);
  assert.equal(page('keys/topics/s1').match(/data-answer=/g).length, 58);
  assert.equal(page('keys/topics/s4').match(/data-answer=/g).length, 53);
  for (const i of [2, 3]) {
    const html = page('keys/topics/s' + i + '/1');
    assert.equal(html.match(/class="ap-scene"/g).length, i - 1);
    assert.equal(html.match(/data-answer=/g).length, 3);
    assert.match(html, /data-ap-clock/);
  }
  assert.equal(page('keys/pairs/1').match(/<select data-pick/g).length, 4);
  for (let club = 1; club <= 40; club++)
    for (let k = 1; k <= 4; k++) {
      const html = page('keys/topics/w' + k + '/' + club);
      assert.equal(html.match(/data-answer=/g).length, [5, 1, 3, 2][k - 1]);
      if (k < 4) assert.ok(html.includes('href="#keys/topics/w' + (k + 1) + '/' + club + '">Next'));
    }
});

test('English always offers TOEIC after Aptis, preserving the existing score band and exam links', () => {
  saveDoc('plan', choose(profile(), 'toeic', 't600'));
  page('keys');
  assert.equal(profile().track, 'aptis');
  const home = dashboard(pathway, () => '');
  assert.match(home, /class="key-direct"[^]*#plan\/toeic[^]*#keys/);
  assert.match(page('keys'), /href="#plan\/toeic"/);
  syncTrack(['learn', 'en']);
  assert.equal(profile().track, 'toeic');
  assert.equal(profile().path, 't600');
  const room = languageHome(pathway, () => '');
  assert.match(room, /#plan\/toeic/);
  assert.match(room, /#keys/);
  assert.doesNotMatch(room, /Aptis · C1|C1 · Mở lộ trình|#plan\/aptis/);
  const view = page('plan/toeic');
  for (const route of ['skills', 'vocab', 'exams/toeic', 'keys'])
    assert.ok(view.includes('href="#' + route + '"'));
  page('keys');
  syncTrack(['exams', 'toeic']);
  assert.equal(profile().track, 'toeic');
  page('keys');
  syncTrack(['start', 'en']);
  assert.equal(profile().track, 'toeic');
});
