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
    t.fields.forEach((_, i) => assert.ok(fileSlot(t.id + '-' + (i + 1) + '.txt')));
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
      make('s1-01-2.txt', 'second'),
      make('s2-10-img1.jpeg'),
      make('w4-40-tip.txt'),
    ],
    new Map(),
  );
  assert.equal(batch.size, 4);
  assert.equal(batch.get('s1-01/1/text'), text);
  assert.equal(batch.get('s1-01/2/text'), 'second');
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
  await assert.rejects(prepareFiles([make('w3-01-2.txt'), make('W3-01-2.TXT')], batch), /Trùng/);
  await assert.rejects(prepareFiles([make('w1-02-1.txt', '')], batch), /trống/);
  await assert.rejects(prepareFiles([make('s1-02-2.txt', 'x'.repeat(64001))], batch), /quá lớn/);
  await assert.rejects(prepareFiles([make('s1-01-tip.txt', 'a\0b')], batch), /UTF-8/);
  assert.equal(batch.size, 4);
});
test('Private text keys remain isolated, escaped and free of audio controls', async () => {
  const { slotFor, updateSlot } = await import('../dist/client/features/aptis/materials.mjs');
  const { privateAnswer } = await import('../dist/client/features/aptis/source-dialog.js');
  const first = topicFor('s1', 1),
    initial = new Map();
  const next = await updateSlot(initial, first, 0, {
    prompt: '<script>alert(1)</script>',
    answer: '<audio onplay=alert(1)>',
    tip: 'Recall the key.',
  });
  const row = slotFor(next, first, 0),
    view = privateAnswer(row, first, 0);
  assert.equal(initial.size, 0);
  assert.equal(slotFor(next, first, 1).answer, undefined);
  assert.equal(slotFor(next, topicFor('w1', 1), 0).active, false);
  assert.match(view, /Recall the key/);
  assert.match(view, /&lt;audio/);
  assert.doesNotMatch(view, /data-voice|speechSynthesis|<script>|<audio|type="file"/);
  for (const ext of ['mp3', 'ogg', 'webm', 'wav', 'm4a']) {
    const name = 's1-01-1.' + ext;
    assert.equal(fileSlot(name), null);
    await assert.rejects(prepareFiles([new File(['x'], name)], next), /chưa hợp lệ/);
  }
  await assert.rejects(updateSlot(next, first, 0, { answer: 'x'.repeat(64001) }), /64 KB/);
  assert.equal(slotFor(await updateSlot(next, first, 0, {}), first, 0).active, false);
});
test('A batch upload is available in the same Writing answer slot as one-at-a-time edits', async () => {
  const { slotFor } = await import('../dist/client/features/aptis/materials.mjs');
  const data = await prepareFiles(
    [new File(['a'], 'w4-40-2.txt'), new File(['c'], 'w4-40-tip.txt')],
    new Map(),
  );
  const item = slotFor(data, topicFor('w4', 40), 1);
  assert.equal(item.answer, 'a');
  assert.equal(item.tip, 'c');
  assert.equal(item.active, true);
  assert.equal(slotFor(data, topicFor('w4', 39), 1).active, false);
});

test('Each of the 737 answer positions has a recall cue and a tip', async () => {
  const { keyHint } = await import('../dist/client/features/aptis/source-dialog.js');
  for (const t of topics)
    for (const [i] of t.fields.entries()) {
      const key = keyHint(t, i);
      assert.ok(key?.trim() && t.tip, t.id);
      assert.doesNotMatch(key, /undefined|NaN/);
    }
});
