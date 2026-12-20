import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  entries,
  topics,
  topicLink,
  tipIndexes,
  topicFor,
  clubs,
} from '../dist/client/features/aptis/catalog.mjs';
import { prepareFiles, fileSlot } from '../dist/client/features/aptis/materials.mjs';
test('Topic IDs follow the numbered catalog including repeated prompts and the general pattern', () => {
  assert.deepEqual(
    Object.values(entries).map((set) => set.length),
    [29, 37, 25, 53, 40, 40, 40, 40],
  );
  assert.equal(new Set(topics.map((t) => t.id)).size, 304);
  const fields = (items) => items.reduce((s, t) => s + t.fields.length, 0);
  assert.equal(fields(topics.filter((t) => t.k < 4)), 297);
  assert.equal(fields(topics.filter((t) => t.k >= 4)), 440);
  assert.deepEqual(
    entries.s2.flatMap(tipIndexes),
    Array.from({ length: 38 }, (_, i) => i + 1),
  );
  assert.deepEqual(tipIndexes(topicFor('s2', 27)), [28]);
  assert.match(topicFor('s2', 27).title, /quà/);
  assert.match(entries.s4[0].title, /Khung/);
  assert.equal(entries.s4.at(-1).index, 53);
  for (const t of topics) {
    assert.equal(topicFor(t.part, t.index), t);
    assert.ok(t.title && t.tip);
    if (t.k < 4) assert.ok(t.phrase);
    else assert.equal(t.title, clubs[t.index - 1][0] + ' Club');
    assert.equal(topicLink(t), '#keys/topics/' + t.part + '/' + t.index);
    assert.ok(fileSlot(t.id + '-prompt.txt'));
    assert.ok(fileSlot(t.id + '-tip.txt'));
    t.fields.forEach((_, i) => assert.ok(fileSlot(t.id + '-' + (i + 1) + '.mp3')));
  }
  for (const [k, i] of [
    ['constructor', 1],
    ['s3', 26],
    ['s1', 0],
    ['s1', '01'],
    ['s2', -1],
    ['s4', '1e1'],
  ])
    assert.equal(topicFor(k, i), null);
});
test('Only files for real prompts can be opened. Invalid or conflicting selections leave the old pack intact', async () => {
  const make = (n, v = 'demo') => new File([v], n);
  const text = 'A line\n\nB line. <em>Private</em>';
  const batch = await prepareFiles(
    [
      make('S1-01-1.TXT', text),
      make('s1-01-1.mp3'),
      make('s2-10-img1.jpeg'),
      make('w4-40-tip.txt'),
    ],
    new Map(),
  );
  assert.equal(batch.size, 4);
  assert.equal(batch.get('s1-01/1/text'), text);
  assert.equal(batch.get('s1-01/1/audio').type, 'audio/mpeg');
  assert.equal(batch.get('s2-10/img1/image').type, 'image/jpeg');
  for (const name of [
    'w1-99-1.txt',
    's2-01-img2.jpg',
    's3-04-img1.svg',
    's1-01-3.mp3',
    'w1-40-0.txt',
    's3-11-2.js',
    '../s2-01-1.txt',
    'w2-01-tip.mp3',
    's1-01-1.txt.html',
    'w2-01-1.png',
  ]) {
    assert.equal(fileSlot(name), null, name);
  }
  await assert.rejects(prepareFiles([make('w3-01-2.txt'), make('s1-01-1.txt')], batch), /Đã có/);
  await assert.rejects(prepareFiles([make('w3-01-2.mp3'), make('w3-01-2.wav')], batch), /Trùng/);
  await assert.rejects(prepareFiles([make('w1-02-1.txt', '')], batch), /trống/);
  await assert.rejects(prepareFiles([make('s1-01-2.txt', 'x'.repeat(64001))], batch), /quá lớn/);
  await assert.rejects(prepareFiles([make('s1-01-tip.txt', 'a\0b')], batch), /UTF-8/);
  assert.equal(batch.size, 4);
});
test('A private answer replays the selected file bytes and never falls back to generated speech', async () => {
  const { slotFor, updateSlot } = await import('../dist/client/features/aptis/materials.mjs');
  const { privateAnswer } = await import('../dist/client/features/aptis/source-dialog.js');
  const first = topicFor('s1', 1),
    other = topicFor('w1', 1),
    file = new File([new Uint8Array([73, 68, 51, 4, 0])], 'My recording.MP3');
  const initial = new Map();
  const next = await updateSlot(initial, first, 0, {
    file,
    prompt: '<script>alert(1)</script>',
    answer: '<audio onplay=alert(1)>',
    tip: 'Listen once.',
  });
  const row = slotFor(next, first, 0);
  assert.equal(initial.size, 0);
  assert.equal(row.audio.type, 'audio/mpeg');
  assert.deepEqual(await row.audio.arrayBuffer(), await file.arrayBuffer());
  assert.equal(slotFor(next, first, 1).audio, undefined);
  assert.equal(slotFor(next, other, 0).active, false);
  const view = privateAnswer(row, first, 0);
  assert.match(view, /<audio controls/);
  assert.match(view, /Listen once/);
  assert.doesNotMatch(view, /data-voice|speechSynthesis|<script>|<audio onplay/);
  const cleared = await updateSlot(next, first, 0, { ...row, removeAudio: true });
  const textOnly = privateAnswer(slotFor(cleared, first, 0), first, 0);
  assert.match(textOnly, /Chưa có bản thu riêng/);
  assert.doesNotMatch(textOnly, /<audio controls|data-voice/);
  await assert.rejects(
    updateSlot(next, first, 0, { file: new File(['x'], 'demo.html') }),
    /Chọn MP3/,
  );
  await assert.rejects(updateSlot(next, first, 0, { file: new File([], 'empty.wav') }), /trống/);
  assert.equal(slotFor(next, first, 0).audio, row.audio);
});
test('A batch upload is available in the same Writing answer slot as one-at-a-time edits', async () => {
  const { slotFor } = await import('../dist/client/features/aptis/materials.mjs');
  const data = await prepareFiles(
    [
      new File(['a'], 'w4-40-2.txt'),
      new File(['b'], 'w4-40-2.m4a'),
      new File(['c'], 'w4-40-tip.txt'),
    ],
    new Map(),
  );
  const item = slotFor(data, topicFor('w4', 40), 1);
  assert.equal(item.answer, 'a');
  assert.equal(item.tip, 'c');
  assert.equal(await item.audio.text(), 'b');
  assert.equal(slotFor(data, topicFor('w4', 39), 1).active, false);
});
