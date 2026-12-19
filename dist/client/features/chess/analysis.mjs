import { check, ending, legal, names, play, positionKey, square } from '../../chess-engine.mjs';

export function moveNote({ before, move, after }) {
  const piece = before.board[move.from].toLowerCase(),
    who = before.turn === 1 ? 'Trắng' : 'Đen';
  const capture = before.board[move.to].toLowerCase();
  const castle = piece === 'k' && Math.abs(move.to - move.from) === 2;
  const action = castle
    ? move.to > move.from
      ? 'nhập thành gần'
      : 'nhập thành xa'
    : names[piece] + ' ' + square(move.from) + ' → ' + square(move.to);
  const take =
    capture !== '.'
      ? ', bắt ' + names[capture]
      : piece === 'p' && move.to === before.ep
        ? ', bắt qua đường'
        : '';
  const promotion = move.promo ? ', phong ' + names[move.promo] : '';
  const result = ending(after);
  return `${who} · ${action}${take}${promotion}${result ? ' · ' + result : check(after) ? ' · Chiếu' : ''}`;
}
export function feedback(before, move) {
  const after = play(before, move),
    note = moveNote({ before, move, after });
  if (ending(after)) return note + '. Hãy đối chiếu với mục tiêu bài tập.';
  const replies = legal(after),
    take = replies.find((m) => m.to === move.to);
  const detail = take
    ? `${names[after.board[take.from].toLowerCase()]} ở ${square(take.from)} có thể bắt lại trên ${square(move.to)}.`
    : `Đối phương có ${replies.length} nước đáp hợp lệ.`;
  return note + '. ' + detail + ' Đây là một biến khác. Thử lại theo yêu cầu hoặc mở bàn thử.';
}
// This line only exists during the lesson and never writes a move to the learner’s live game.
export function variation(initial) {
  const path = [],
    positions = [positionKey(initial)];
  const current = () => path.at(-1)?.after ?? initial;
  const result = () => ending(current(), positions.filter((p) => p === positions.at(-1)).length);
  return {
    current,
    result,
    get length() {
      return path.length;
    },
    get last() {
      return path.at(-1);
    },
    push(move) {
      if (
        result() ||
        !legal(current(), move.from).some((m) => m.to === move.to && m.promo === move.promo)
      )
        return false;
      const before = current(),
        after = play(before, move);
      path.push({ before, move, after });
      positions.push(positionKey(after));
      return true;
    },
    pop() {
      if (path.length) {
        path.pop();
        positions.pop();
      }
    },
  };
}
