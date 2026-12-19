import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lessons,
  stages,
  position,
  lineFor,
  isCorrectTarget,
} from '../dist/client/features/chess/course.mjs';
import { legal, code, check, ending, side } from '../dist/client/chess-engine.mjs';
import { valid } from '../dist/client/progress-schema.mjs';
import { mergeDocs } from '../dist/client/features/account/transfer-model.mjs';

test('32 lessons advance from reading a board to a forced smothered mate', () => {
  assert.equal(stages.length, 7);
  assert.equal(lessons.length, 32);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 32);
  assert.deepEqual([...new Set(lessons.map((l) => l.stage))], [0, 1, 2, 3, 4, 5, 6]);
  for (const l of lessons) {
    const initial = position(l),
      line = lineFor(l);
    assert.equal(initial.board.filter((p) => p === 'K').length, 1, l.id);
    assert.equal(initial.board.filter((p) => p === 'k').length, 1, l.id);
    assert.ok(!check(initial, -initial.turn), l.id);
    assert.equal(l.tasks.length, l.targets?.length ?? Math.ceil(line.length / 2), l.id);
    assert.ok(l.tasks.every(Boolean) && l.why && l.rule, l.id);
    if (l.targets) {
      for (const token of l.targets)
        assert.ok(
          initial.board.some((_, j) => isCorrectTarget(initial, token, j)),
          l.id,
        );
      continue;
    }
    assert.equal(line.length % 2, 1, l.id);
    for (const [i, { move, before, after }] of line.entries()) {
      assert.equal(ending(before), '', l.id);
      assert.equal(code(move), l.moves[i], l.id);
      assert.ok(legal(before, move.from).map(code).includes(l.moves[i]));
      assert.equal(side(before.board[move.from]), i % 2 ? -initial.turn : initial.turn);
      assert.ok(!check(after, -after.turn), l.id);
    }
  }
});
test('Special moves, stalemate and forced defences use the same engine as live play', () => {
  const line = (id) => lineFor(lessons.find((l) => l.id === id));
  const end = (id) => ending(line(id).at(-1).after);
  for (const id of ['mate', 'back-rank', 'rook-mate', 'ladder', 'deflect', 'finish', 'smother'])
    assert.match(end(id), /chiếu hết/);
  for (const id of ['finish', 'smother']) assert.equal(legal(line(id)[0].after).length, 1);
  assert.match(end('stalemate'), /Hòa do hết nước đi/);
  const first = line('underpromotion')[0];
  assert.equal(first.move.promo, 'n');
  assert.equal(first.after.board[first.move.to], 'N');
  assert.ok(check(first.after));
  assert.equal(line('promote')[0].move.promo, 'q');
  assert.equal(
    line('en-passant')[0].after.board.filter((p) => p === 'p').length,
    line('en-passant')[0].before.board.filter((p) => p === 'p').length - 1,
  );
  const castle = line('castle')[0];
  assert.equal(castle.after.board[castle.move.to], 'K');
  assert.equal(castle.after.board[castle.move.to - 1], 'R');
});
test('School progress merges per lesson without touching a live game', () => {
  const record = Object.fromEntries(lessons.map((l, i) => [l.id, i + 1]));
  assert.ok(valid('chesspath', record));
  for (const r of [
    { bad: -1 },
    { '../game': 1 },
    { rook: 1.2 },
    { castle: 'yes' },
    { moves: ['e2e4'] },
  ])
    assert.ok(!valid('chesspath', r));
  assert.deepEqual(
    mergeDocs('chesspath', { rook: 140, castle: 90 }, { rook: 20, castle: 130, finish: 180 }),
    { rook: 140, castle: 130, finish: 180 },
  );
});
