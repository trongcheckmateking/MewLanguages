// Squares run from a8 to h1. Save coordinate moves, never a trusted board.
const files = 'abcdefgh';
export const square = (i) => files[i % 8] + (8 - Math.floor(i / 8));
export const side = (p) => (p === '.' ? 0 : p === p.toUpperCase() ? 1 : -1);
export const names = { k: 'Vua', q: 'Hậu', r: 'Xe', b: 'Tượng', n: 'Mã', p: 'Tốt' };
export const initial = () => ({
  board: [...('rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR')],
  turn: 1,
  rights: 'KQkq',
  ep: -1,
  quiet: 0,
});
export const code = (m) => square(m.from) + square(m.to) + (m.promo || '');
const inBoard = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
const straight = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  diagonal = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
const directions = [...straight, ...diagonal];
const knights = [
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
  [1, 2],
  [1, -2],
  [-1, 2],
  [-1, -2],
];
export function attacked(s, idx, by) {
  const b = s.board,
    x = idx % 8,
    y = idx >> 3;
  const enemy = (p) => (by === 1 ? p.toUpperCase() : p);
  for (const dx of [-1, 1])
    if (inBoard(x + dx, y + by) && b[idx + 8 * by + dx] === enemy('p')) return true;
  for (const [dx, dy] of knights)
    if (inBoard(x + dx, y + dy) && b[idx + dy * 8 + dx] === enemy('n')) return true;
  for (const [dx, dy] of directions) {
    for (let i = 1; inBoard(x + dx * i, y + dy * i); i++) {
      const p = b[idx + (dy * 8 + dx) * i];
      if (p === '.') continue;
      if (p === enemy('q') || p === enemy(dx && dy ? 'b' : 'r') || (i === 1 && p === enemy('k')))
        return true;
      break;
    }
  }
  return false;
}
export function check(s, who = s.turn) {
  return attacked(s, s.board.indexOf(who === 1 ? 'K' : 'k'), -who);
}
const corners = { 0: 'q', 7: 'k', 56: 'Q', 63: 'K' };
export function play(s, m) {
  const b = s.board.slice(),
    { from, to, promo } = m,
    p = b[from],
    type = p.toLowerCase(),
    t = s.turn;
  let rights = s.rights;
  if (type === 'k') {
    rights = rights.replace(t === 1 ? /[KQ]/g : /[kq]/g, '');
    if (Math.abs(to - from) === 2) {
      const rook = from + (to > from ? 3 : -4);
      b[(to + from) / 2] = b[rook];
      b[rook] = '.';
    }
  }
  for (const sq of [from, to]) if (corners[sq]) rights = rights.replace(corners[sq], '');
  if (type === 'p' && to === s.ep) b[to + 8 * t] = '.';
  b[from] = '.';
  b[to] = promo ? (t === 1 ? promo.toUpperCase() : promo) : p;
  return {
    board: b,
    turn: -t,
    rights,
    ep: type === 'p' && Math.abs(to - from) === 16 ? (from + to) / 2 : -1,
    quiet: type === 'p' || s.board[to] !== '.' ? 0 : s.quiet + 1,
  };
}
export function legal(s, onlyFrom = -1) {
  const b = s.board,
    t = s.turn,
    out = [];
  for (let from = 0; from < 64; from++) {
    if ((onlyFrom !== -1 && from !== onlyFrom) || side(b[from]) !== t) continue;
    const x = from % 8,
      y = from >> 3,
      type = b[from].toLowerCase();
    function add(to) {
      if (side(b[to]) === t || b[to].toLowerCase() === 'k') return;
      const m = { from, to };
      if (check(play(s, m), t)) return;
      if (type === 'p' && (to < 8 || to >= 56)) {
        for (const promo of 'qrbn') out.push({ ...m, promo });
      } else out.push(m);
    }
    if (type === 'p') {
      const one = from - 8 * t;
      if (b[one] === '.') {
        add(one);
        if (y === (t === 1 ? 6 : 1) && b[one - 8 * t] === '.') add(one - 8 * t);
      }
      for (const dx of [-1, 1]) {
        const to = one + dx;
        if (
          inBoard(x + dx, y - t) &&
          (side(b[to]) === -t || (to === s.ep && b[to + 8 * t] === (t === 1 ? 'p' : 'P')))
        )
          add(to);
      }
      continue;
    }
    const dirs =
      type === 'n' ? knights : type === 'b' ? diagonal : type === 'r' ? straight : directions;
    for (const [dx, dy] of dirs) {
      for (let i = 1; inBoard(x + i * dx, y + i * dy); i++) {
        const to = from + i * (dy * 8 + dx);
        add(to);
        if (b[to] !== '.' || type === 'k' || type === 'n') break;
      }
    }
    if (type === 'k' && from === (t === 1 ? 60 : 4) && !check(s)) {
      for (const direction of [1, -1]) {
        const rook = from + (direction === 1 ? 3 : -4);
        if (!s.rights.includes(corners[rook]) || b[rook] !== (t === 1 ? 'R' : 'r')) continue;
        if (
          b[from + direction] !== '.' ||
          b[from + 2 * direction] !== '.' ||
          (direction < 0 && b[from - 3] !== '.')
        )
          continue;
        if (!attacked(s, from + direction, -t)) add(from + 2 * direction);
      }
    }
  }
  return out;
}
export function positionKey(s) {
  const ep =
    s.ep >= 0 && legal(s).some((m) => m.to === s.ep && s.board[m.from].toLowerCase() === 'p')
      ? s.ep
      : '-';
  return s.board.join('') + ':' + s.turn + ':' + s.rights + ':' + ep;
}
export function replay(moves) {
  let s = initial();
  const counts = new Map([[positionKey(s), 1]]),
    history = [];
  for (const value of moves) {
    if (counts.get(positionKey(s)) >= 3 || s.quiet >= 100 || insufficient(s)) return null;
    const from = files.indexOf(value[0]) + 8 * (8 - Number(value[1]));
    const m = legal(s, from).find((m) => code(m) === value);
    if (!m) return null;
    history.push({ piece: s.board[from], ...m });
    s = play(s, m);
    const key = positionKey(s);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return { s, history, repeats: counts.get(positionKey(s)) };
}
export function ending(s, repeats = 1, moves = legal(s)) {
  if (!moves.length)
    return check(s)
      ? (s.turn === 1 ? 'Đen' : 'Trắng') + ' thắng do chiếu hết'
      : 'Hòa do hết nước đi';
  if (repeats >= 3) return 'Hòa do lặp thế ba lần';
  if (s.quiet >= 100) return 'Hòa theo quy tắc 50 nước';
  if (insufficient(s)) return 'Hòa do không đủ lực lượng chiếu hết';
  return '';
}
function insufficient(s) {
  const pieces = s.board
    .map((p, i) => ({ p: p.toLowerCase(), i }))
    .filter((x) => !['k', '.'].includes(x.p));
  return (
    !pieces.some((x) => 'prq'.includes(x.p)) &&
    (pieces.length <= 1 ||
      (pieces.every((x) => x.p === 'b') &&
        new Set(pieces.map((x) => ((x.i % 8) + (x.i >> 3)) % 2)).size === 1))
  );
}
const value = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 0 };
function evaluate(s, us) {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = s.board[i],
      who = side(p);
    if (!who) continue;
    const type = p.toLowerCase(),
      row = i >> 3,
      center = 7 - Math.abs(3.5 - (i % 8)) - Math.abs(3.5 - row);
    const positional =
      type === 'p'
        ? (who === 1 ? 6 - row : row - 1) * 6 + center * 2
        : type === 'k'
          ? -center * 2
          : center * ('nb'.includes(type) ? 6 : 1);
    score += (value[type] + positional) * us * who;
  }
  return score;
}
export function recommend(s, level = 'coach', random = Math.random) {
  const options = legal(s);
  if (!options.length) return null;
  const scored = options.map((move) => {
    const next = play(s, move),
      reply = legal(next);
    const mate = !reply.length && check(next);
    let score = mate ? 1e6 : !reply.length ? 0 : evaluate(next, s.turn) + (check(next) ? 15 : 0);
    if (reply.length && level !== 'easy') {
      let worst = Infinity;
      for (const counter of reply) worst = Math.min(worst, evaluate(play(next, counter), s.turn));
      score = (score + 4 * worst) / 5;
    }
    return { move, score: score + random() * (level === 'easy' ? 145 : 4) };
  });
  return scored.sort((a, b) => b.score - a.score)[0].move;
}
export const validGame = (d) =>
  !!d &&
  typeof d === 'object' &&
  Object.keys(d).every((k) => ['moves', 'mode', 'updated', 'seat'].includes(k)) &&
  (d.seat === undefined || ['black', 'white'].includes(d.seat)) &&
  ['easy', 'coach', 'duo'].includes(d.mode) &&
  Number.isSafeInteger(d.updated) &&
  d.updated >= 0 &&
  d.updated < 8640000000000000 &&
  Array.isArray(d.moves) &&
  d.moves.length <= 500 &&
  d.moves.every((v) => typeof v === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(v)) &&
  !!replay(d.moves);
