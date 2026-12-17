import { hasStudyDay } from './features/study-progress/calendar.mjs';
import { courses } from './course.mjs';
import { options } from './features/mentor/mentor-model.mjs';

export const stages = (t) =>
  t === 'chess'
    ? ['Căn bản', 'Chiến thuật', 'Tàn cuộc'].map((name, i) => ({ id: 'ch' + i, name }))
    : courses[t].levels;
export const stageIndex = (t, id) => stages(t).findIndex((s) => s.id === id);
export const label = (t, id) => stages(t).find((s) => s.id === id)?.name;
export const goalLevel = (t, target) =>
  t === 'toeic' ? stages(t)[Math.floor((target - 1) / 200)]?.id : target;
export const validTrack = (t) => t === 'chess' || Object.hasOwn(courses, t);
const day = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  !isNaN(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);
const only = (v, names) =>
  v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every((k) => names.includes(k));
const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
export function validGoals(d) {
  return (
    only(d, [...Object.keys(courses), 'chess']) &&
    Object.entries(d).every(
      ([t, g]) =>
        only(g, [
          'start',
          'target',
          'minutes',
          'focus',
          'days',
          'by',
          'at',
          'reports',
          'method',
          'round',
        ]) &&
        stageIndex(t, g.start) >= 0 &&
        (t === 'toeic' ? int(g.target, 10, 990) : stageIndex(t, g.target) >= 0) &&
        stageIndex(t, g.start) <= stageIndex(t, goalLevel(t, g.target)) &&
        [15, 30, 45].includes(g.minutes) &&
        options(t).includes(g.focus) &&
        ['mixed', 'listen', 'read', 'apply'].includes(g.method) &&
        (g.by === '' || day(g.by)) &&
        Array.isArray(g.days) &&
        g.days.length > 0 &&
        new Set(g.days).size === g.days.length &&
        g.days.every((n) => int(n, 0, 6)) &&
        int(g.at, 0, Number.MAX_SAFE_INTEGER) &&
        int(g.round, 0, 1000000) &&
        Array.isArray(g.reports) &&
        g.reports.length <= 24 &&
        g.reports.every(
          (r) =>
            only(r, ['day', 'score', 'count', 'stage', 'kind', 'weak']) &&
            day(r.day) &&
            int(r.count, 1, 60) &&
            int(r.score, 0, r.count) &&
            stageIndex(t, r.stage) >= 0 &&
            ['weekly', 'check'].includes(r.kind) &&
            ['', 'vocab', 'listen', 'context', 'chess'].includes(r.weak),
        ),
    )
  );
}
export function schedule(g, today) {
  let sessions = 0;
  const week = [],
    start = Date.parse(today),
    end = g.by ? Date.parse(g.by) : start + 27 * 86400000;
  const days = Math.max(0, Math.floor((end - start) / 86400000) + 1);
  sessions = Math.floor(days / 7) * g.days.length;
  for (let i = 0; i < 7; i++) {
    const date = new Date(start + i * 86400000),
      wd = date.getUTCDay(),
      on = g.days.includes(wd) && i < days;
    if (on && i < days % 7) sessions++;
    week.push({ day: date.toISOString().slice(0, 10), wd, on });
  }
  return { week, sessions, days };
}
export function diagnosticAdvice(t, questions, votes) {
  const levels = stages(t);
  const batches = levels.map((s) =>
    questions.flatMap((q, i) => (q.level === s.id ? [{ q, i, v: votes[i] }] : [])),
  );
  const clear = (batch) => batch.length && batch.every(({ q, v }) => v === q.right);
  const first = batches.findIndex((b) => !clear(b));
  if (first < 0) return { id: levels.at(-1).id };
  const misses = batches.flat().filter(({ q, v }) => v !== q.right);
  const slip = misses[0];
  // One recorded gap followed by two clean levels merits a provisional trial.
  // A wrong choice and an explicit skip have equal weight; missing data does not.
  if (
    t !== 'chess' &&
    misses.length === 1 &&
    slip &&
    Number.isInteger(slip.v) &&
    slip.v >= -1 &&
    slip.v < slip.q.answers.length &&
    first + 2 < levels.length &&
    batches.every((b) => b.length >= 2)
  ) {
    return {
      id: levels.at(-2).id,
      verify: levels[first].id,
      index: slip.i,
      skipped: slip.v === -1,
    };
  }
  return { id: levels[first].id };
}
export const suggest = (t, questions, votes) => diagnosticAdvice(t, questions, votes).id;
export function scoreSet(questions, votes) {
  let score = 0;
  const wrong = {};
  questions.forEach(({ right, tag }, i) => {
    if (votes[i] === right) score++;
    else wrong[tag] = (wrong[tag] || 0) + 1;
  });
  return {
    count: questions.length,
    score,
    weak: Object.keys(wrong).sort((a, b) => wrong[b] - wrong[a])[0] || '',
  };
}
export function growth(days = {}, today) {
  const rows = Object.entries(days).filter(([k, d]) => day(k) && k <= today && hasStudyDay(d));
  const xp = rows.reduce(
    (n, [, d]) => n + Math.min(5, Object.values(d).filter((value) => value === true).length) * 10,
    0,
  );
  const active = new Set(rows.map(([k]) => k));
  let streak = 0,
    i = active.has(today) ? 0 : 1;
  while (active.has(new Date(Date.parse(today) - i * 86400000).toISOString().slice(0, 10))) {
    streak++;
    i++;
  }
  return { xp, streak, total: rows.length, level: 1 + Math.floor(xp / 100) };
}
export function validDiagnostics(d) {
  return (
    only(d, [...Object.keys(courses), 'chess']) &&
    Object.entries(d).every(
      ([t, r]) =>
        only(r, ['at', 'day', 'level', 'seed', 'votes', 'version']) &&
        r.version === 1 &&
        int(r.at, 0, Number.MAX_SAFE_INTEGER) &&
        day(r.day) &&
        stageIndex(t, r.level) >= 0 &&
        int(r.seed, 0, 2) &&
        Array.isArray(r.votes) &&
        r.votes.length === 2 * stages(t).length &&
        r.votes.every((v) => int(v, -1, 2)),
    )
  );
}
