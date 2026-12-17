import { placement } from '../dist/client/placement.mjs';
import { validTrack } from '../dist/client/goals-model.mjs';
import { replay, ending } from '../dist/client/chess-engine.mjs';

const token = () => crypto.randomUUID().replaceAll('-', '');
const rating = async (db, id) =>
  (
    await db
      .prepare(
        `SELECT 1000 + coalesce(sum(CASE WHEN white_id=? THEN delta ELSE -delta END),0) AS points
  FROM chess_results WHERE white_id=? OR black_id=?`,
      )
      .bind(id, id, id)
      .first()
  ).points;
export function delta(a, b, score) {
  return Math.round(24 * (score - 1 / (1 + 10 ** ((b - a) / 400))));
}
const quiz = (t, s) => placement(t, s.seed).slice(s.start, s.start + 6);
async function view(db, r, id) {
  const s = JSON.parse(r.state),
    seat = Number(id !== r.host),
    other = 1 - seat;
  const info = {
    token: r.token,
    track: r.track,
    seat,
    paired: !!r.guest,
    revision: r.revision,
    expires: r.expires,
    end: s.end,
  };
  if (r.track === 'chess')
    return {
      ...info,
      moves: s.moves,
      points: await rating(db, id),
      change: seat ? -s.delta : s.delta,
    };
  const items = quiz(r.track, s),
    i = s.answers[seat].length,
    q = items[i];
  const scores = s.answers.map((v) => v.reduce((n, a, j) => n + Number(a === items[j].right), 0));
  return {
    ...info,
    count: items.length,
    i,
    theirCount: s.answers[other].length,
    question: r.guest && q ? { ask: q.ask, answers: q.answers } : null,
    ...(s.end
      ? {
          scores,
          review: items.map((q, j) => ({
            ask: q.ask,
            correct: q.answers[q.right],
            why: q.why,
            ok: q.right === s.answers[seat][j],
          })),
        }
      : {}),
  };
}
export async function rooms({ db, id, request, url, json, fail, parseBody }) {
  if (request.method !== 'POST') return fail('method', 405);
  if (
    request.headers.get('origin') !== url.origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return fail('origin', 403);
  const data = await parseBody(request, 1024);
  if (!data || typeof data.track !== 'string' || !validTrack(data.track))
    return fail('payload', 400);
  const { track, action } = data;
  const find = (key) =>
    db
      .prepare('SELECT * FROM study_rooms WHERE token=? AND track=? AND expires>unixepoch()')
      .bind(key, track)
      .first();
  if (action === 'list') {
    const { results } = await db
      .prepare(
        `SELECT token, guest IS NOT NULL AS paired, expires,finish_key IS NOT NULL AS done FROM study_rooms
    WHERE (host=? OR guest=?) AND track=? AND expires>unixepoch() ORDER BY expires DESC LIMIT 12`,
      )
      .bind(id, id, track)
      .all();
    return json({ recent: results, points: track === 'chess' ? await rating(db, id) : null });
  }
  if (action === 'create') {
    const key = token(),
      chess = track === 'chess';
    const state = chess
      ? { moves: [], end: '', delta: 0 }
      : {
          answers: [[], []],
          end: '',
          seed: Math.floor(Math.random() * 60),
          start: Math.floor(Math.random() * (placement(track).length - 5)),
        };
    await db
      .prepare(
        'DELETE FROM study_rooms WHERE token IN (SELECT token FROM study_rooms WHERE expires<=unixepoch() LIMIT 50)',
      )
      .bind()
      .run();
    const insert = await db
      .prepare(
        `INSERT INTO study_rooms(token,host,track,state,expires)
    SELECT ?,?,?,?,unixepoch()+86400 WHERE (SELECT count(*) FROM study_rooms WHERE host=? AND expires>unixepoch())<12`,
      )
      .bind(key, id, track, JSON.stringify(state), id)
      .run();
    if (!insert.meta.changes) return fail('limit', 429);
    return json(await view(db, await find(key), id), 201);
  }
  const key = data.token;
  if (typeof key !== 'string' || !/^[0-9a-f]{32}$/.test(key)) return fail('payload', 400);
  if (action === 'join') {
    await db
      .prepare(
        `UPDATE study_rooms SET guest=?, revision=revision+1 WHERE token=? AND track=? AND guest IS NULL AND host<>? AND expires>unixepoch()`,
      )
      .bind(id, key, track, id)
      .run();
  }
  const r = await find(key);
  if (!r || (id !== r.host && id !== r.guest)) return fail('room', 404);
  const show = async (row) => (row ? json(await view(db, row, id)) : fail('room', 404));
  if (action === 'join' || action === 'poll') return show(r);
  const s = JSON.parse(r.state),
    seat = Number(id !== r.host);
  if (!r.guest || s.end) return fail('closed', 409);
  const chess = track === 'chess';
  if (chess) {
    if (data.revision !== r.revision) return fail('changed', 409);
    let result;
    if (action === 'resign') {
      result = seat;
      s.end = (seat ? 'Trắng' : 'Đen') + ' thắng do đối phương xin thua';
    } else {
      if (
        action !== 'move' ||
        s.moves.length % 2 !== seat ||
        typeof data.move !== 'string' ||
        !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(data.move)
      )
        return fail('move', 400);
      s.moves.push(data.move);
      const board = replay(s.moves);
      if (!board) return fail('move', 400);
      s.end =
        ending(board.s, board.repeats) || (s.moves.length >= 300 ? 'Hòa sau 300 lượt đi' : '');
      result = s.end.startsWith('Hòa') ? 0.5 : s.moves.length % 2;
    }
    if (s.end) {
      const [a, b] = await Promise.all([rating(db, r.host), rating(db, r.guest)]);
      s.delta = delta(a, b, result);
    }
  } else {
    const qs = quiz(track, s),
      mine = s.answers[seat];
    if (
      action !== 'answer' ||
      mine.length !== data.index ||
      !qs[data.index] ||
      !Number.isInteger(data.answer) ||
      data.answer < 0 ||
      data.answer >= qs[data.index].answers.length
    )
      return fail('answer', 400);
    mine.push(data.answer);
    if (s.answers.every((arr) => arr.length === qs.length)) s.end = 'Đã hoàn thành';
  }
  const nonce = s.end ? token() : null;
  const writes = [
    db
      .prepare(
        `UPDATE study_rooms SET state=?, revision=revision+1,finish_key=? WHERE token=? AND revision=? AND finish_key IS NULL AND expires>unixepoch()`,
      )
      .bind(JSON.stringify(s), nonce, key, r.revision),
  ];
  // A losing concurrent writer cannot insert a second rating result.
  if (chess && s.end)
    writes.push(
      db
        .prepare(
          `INSERT INTO chess_results(result_id,white_id,black_id,delta)
   SELECT finish_key,host,guest,? FROM study_rooms WHERE token=? AND finish_key=?`,
        )
        .bind(s.delta, key, nonce),
    );
  const [first] = await db.batch(writes);
  if (first.meta.changes !== 1) return fail('changed', 409);
  return show(await find(key));
}
