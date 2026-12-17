// The small progress model is shared with the API. Question prompts stay lazy.
export const curricula = {
  toeic: ['t0', 't200', 't400', 't600', 't800'],
  aptis: ['a1', 'a2', 'b1', 'b2', 'c1'],
  hsk: ['1', '2', '3', '4', '5', '6', '7-9'],
  jlpt: ['n5', 'n4', 'n3', 'n2', 'n1'],
  chess: ['ch0', 'ch1', 'ch2'],
};
const keys = new Set(Object.values(curricula).flat());
const all = [0, 1, 2, 3, 4, 5];
export const passScore = 5;
export const scoreSize = all.length;
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const exact = (v, names) =>
  object(v) && Object.keys(v).length === names.length && names.every((k) => Object.hasOwn(v, k));
const count = (x, max) => Number.isSafeInteger(x) && x >= 0 && x <= max;
const permutation = (a) =>
  Array.isArray(a) && a.length === 4 && new Set(a).size === 4 && a.every((k) => count(k, 3));
const isOrder = (id, i) => !id.startsWith('ch') && i === 3;
const allowed = (id, i, a) => (isOrder(id, i) ? permutation(a) : count(a, 2));
export const isRight = (a) =>
  Array.isArray(a) ? permutation(a) && a.every((x, i) => x === i) : a === 0;
export const remainingSet = (row) => (row.run?.review ? row.wrong : all);
export function validCurriculum(data) {
  if (!object(data)) return false;
  return Object.entries(data).every(([id, row]) => {
    if (!keys.has(id) || !exact(row, ['attempts', 'last', 'best', 'wrong', 'run', 'at']))
      return false;
    const { attempts, last, best, wrong, run, at } = row;
    if (
      !count(at, 8640000000000000) ||
      !count(attempts, 1000000) ||
      !count(best, 6) ||
      !count(last, best) ||
      !Array.isArray(wrong) ||
      wrong.length > 6 - last ||
      !wrong.every((x, i) => count(x, 5) && (!i || wrong[i - 1] < x)) ||
      (!attempts && (last || best || wrong.length))
    )
      return false;
    if (run === null) return true;
    if (
      !exact(run, ['seed', 'review', 'answers', 'checked']) ||
      typeof run.review !== 'boolean' ||
      typeof run.checked !== 'boolean' ||
      !count(run.seed, 0xffffffff) ||
      !Array.isArray(run.answers)
    )
      return false;
    const order = remainingSet(row);
    return (
      (run.checked ? run.answers.length > 0 : run.answers.length < order.length) &&
      run.answers.length <= order.length &&
      run.answers.every((a, i) => allowed(id, order[i], a))
    );
  });
}
export function mergeCurriculum(a = {}, b = {}) {
  const out = { ...a };
  for (const [id, y] of Object.entries(b)) {
    const x = a[id];
    if (!x) {
      out[id] = y;
      continue;
    }
    const latest = x.at >= y.at ? x : y,
      prior = latest === x ? y : x;
    // A partial first try has no score of its own. Keep the previous result.
    const summary = latest.attempts ? latest : prior;
    out[id] = {
      ...latest,
      last: summary.last,
      wrong: summary.wrong,
      best: Math.max(x.best, y.best),
      attempts: Math.max(x.attempts, y.attempts),
    };
  }
  return out;
}
export function beginRound(
  row,
  review = false,
  at = Date.now(),
  seed = Math.floor(Math.random() * 0x100000000),
) {
  if (row?.run || (review && !row?.wrong.length)) return row;
  return {
    ...(row || { attempts: 0, last: 0, best: 0, wrong: [] }),
    run: { seed, review, answers: [], checked: false },
    at,
  };
}
export function submitAnswer(level, row, answer, at = Date.now()) {
  if (!row?.run || row.run.checked || !keys.has(level)) return row;
  const i = remainingSet(row)[row.run.answers.length];
  if (i === undefined || !allowed(level, i, answer)) return row;
  return { ...row, at, run: { ...row.run, answers: [...row.run.answers, answer], checked: true } };
}
export function nextQuestion(row, at = Date.now()) {
  const run = row?.run;
  if (!run?.checked) return row;
  const order = remainingSet(row);
  if (run.answers.length < order.length) return { ...row, at, run: { ...run, checked: false } };
  const wrong = order.filter((_, i) => !isRight(run.answers[i])),
    last = scoreSize - wrong.length;
  const result = run.review
    ? {}
    : { last, best: Math.max(row.best, last), attempts: Math.min(1000000, row.attempts + 1) };
  return { ...row, ...result, wrong, run: null, at };
}
export function levelStatus(row) {
  if (row?.run) return 'resume';
  if (!row?.attempts) return 'new';
  if (row.wrong.length) return 'review';
  return row.best >= passScore ? 'complete' : 'practice';
}
