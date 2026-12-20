import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, sections } from '../dist/client/features/chess/chapters.mjs';
import { bookHome, pages, reader, readingState } from '../dist/client/features/chess/book.js';
import { lessons } from '../dist/client/features/chess/course.mjs';
import { ending } from '../dist/client/chess-engine.mjs';

test('Every chess chapter has an illustrated legal line, quiz and two real practice links', () => {
  const data = readingState(),
    toc = bookHome(data);
  assert.equal(chapters.length, 16);
  assert.equal(new Set(chapters.map((c) => c.id)).size, 16);
  assert.deepEqual(
    [...new Set(chapters.map((c) => c.section))],
    sections.map((_, i) => i),
  );
  for (const c of chapters) {
    const frames = pages(c),
      lesson = lessons.find((l) => l.id === c.id);
    assert.equal(frames.length, lesson.targets?.length || lesson.moves.length + 1, c.id);
    assert.ok(
      frames.every(
        (f) =>
          f.note.length > 30 &&
          f.label &&
          f.heading &&
          f.focus.every((x) => /^[a-h][1-8]$/.test(x)),
      ),
      c.id,
    );
    assert.equal(c.choices.length, 3);
    assert.ok(c.choices[c.correct] && c.reason && c.trap && c.body.length === 3);
    assert.ok(toc.includes('#chess/book/' + c.id));
    const html = reader(c, data, frames);
    assert.doesNotMatch(html, /undefined|NaN|javascript:/);
    for (const id of [c.id, c.related]) {
      assert.ok(lessons.some((l) => l.id === id));
      assert.ok(html.includes('href="#chess/' + id + '"'));
    }
    assert.equal(html.match(/data-position=/g).length, frames.length);
    assert.equal(html.match(/data-pick-book=/g).length, 3);
  }
});
test('The displayed algebraic moves agree with the examples in the book', () => {
  const line = (id) => pages(chapters.find((c) => c.id === id));
  const labels = (id) =>
    line(id)
      .slice(1)
      .map((f) => f.label)
      .join(' ');
  assert.equal(labels('opera'), 'Qb8+ Nxb8 Rd8#');
  assert.equal(labels('castle'), 'O-O');
  assert.equal(labels('underpromotion'), 'c8=N+ Kd7 Nxb6+');
  assert.equal(labels('en-passant'), 'exd6');
  assert.equal(labels('anastasia'), 'Ne7+ Kh8 Rxh7+ Kxh7 Rh1#');
  assert.match(ending(line('stalemate').at(-1).state), /Hòa/);
});
test('Only real chapter identifiers can be restored or linked from browser bookmarks', () => {
  const state = readingState({
    last: 'constructor',
    large: 'true',
    read: ['opera', 'opera', '<div>'],
    marked: ['italian', '<script>'],
    step: -1,
  });
  assert.deepEqual(state, {
    read: ['opera'],
    marked: ['italian'],
    large: false,
    last: '',
    step: 0,
  });
  const html = bookHome(state);
  assert.ok(html.includes('Chương đã đánh dấu'));
  assert.equal(html.match(/href="#chess\/book\/italian"/g).length, 2);
  assert.doesNotMatch(html, /<script>/);
});
