import { packs, mark } from './packs.mjs';
import { validStories } from './features/stories/story-model.mjs';
import { canChoose } from './course.mjs';

const record = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const only = (v, keys) => record(v) && Object.keys(v).every((k) => keys.includes(k));
const int = (x, limit) => Number.isInteger(x) && x >= 0 && x < limit;
export const newJourney = () => ({ recent: [], pins: [], runs: {} });
export const freshRun = (id) => ({ order: packs[id].questions.map((_, i) => i), at: 0, votes: [] });
const isChoice = (q, a) => (q.piece ? q.targets.includes(a) : int(a, q.answers.length));
const recentLimit = 16;

function validRun(id, run) {
  if (!Object.hasOwn(packs, id) || !only(run, ['order', 'at', 'votes', 'best'])) return false;
  const { order, at, votes, best } = run,
    qs = packs[id].questions;
  return (
    Array.isArray(order) &&
    order.length > 0 &&
    order.length <= qs.length &&
    new Set(order).size === order.length &&
    order.every((i, n) => int(i, qs.length) && (!n || i > order[n - 1])) &&
    int(at, order.length + 1) &&
    ((at < order.length && order.length === qs.length) || best !== undefined) &&
    Array.isArray(votes) &&
    votes.length <= order.length &&
    (votes.length === at || votes.length === at + 1) &&
    votes.every((v, i) => isChoice(qs[order[i]], v)) &&
    (best === undefined || int(best, qs.length + 1))
  );
}
export function wrongItems(id, run) {
  return run.order.filter((index, i) => packs[id].questions[index].right !== run.votes[i]);
}
export function move(id, run, action, value) {
  const { order, at, votes, best } = run;
  const patch = best === undefined ? {} : { best };
  if (action === 'again' && at === order.length) return { ...freshRun(id), ...patch };
  if (action === 'wrong' && at === order.length) {
    const missed = wrongItems(id, run);
    return missed.length ? { order: missed, at: 0, votes: [], ...patch } : run;
  }
  if (at >= order.length) return run;
  if (
    action === 'answer' &&
    votes.length === at &&
    isChoice(packs[id].questions[order[at]], value)
  ) {
    return { ...run, votes: [...votes, value] };
  }
  if (action === 'next' && votes.length > at) {
    const next = { ...run, at: at + 1 };
    if (next.at === order.length && order.length === packs[id].questions.length)
      next.best = Math.max(best || 0, mark(id, votes));
    return next;
  }
  return run;
}

const permitted =
  /^(?:stories|board|sentences|lesson|word|review|unit|quiz|drill|coach|dictation|start|exams|hsk|keys|studio|courses|sprint)(?:\/[a-z0-9_-]{1,52}){0,5}$/i;
export function validStep(s) {
  if (
    !only(s, ['track', 'level', 'route', 'time', 'choice', 'checked']) ||
    typeof s.route !== 'string' ||
    !permitted.test(s.route) ||
    typeof s.track !== 'string' ||
    typeof s.level !== 'string' ||
    !int(s.time, 8640000000000000) ||
    (s.checked !== undefined && (s.choice === undefined || typeof s.checked !== 'boolean')) ||
    (s.choice !== undefined &&
      (!/^lesson\/(reading|listening)\/[0-9]+$/.test(s.route) || !int(s.choice, 5)))
  )
    return false;
  const parts = s.route.split('/');
  if (parts.some((k) => ['__proto__', 'constructor', 'prototype'].includes(k))) return false;
  if (parts[0] === 'stories')
    return (
      parts.length === 3 &&
      s.track === parts[1] &&
      s.level === parts[2] &&
      canChoose(s.track, s.level)
    );
  if (parts[0] === 'sentences')
    return (
      canChoose(s.track, s.level) &&
      parts[1] === s.level &&
      parts.length === 3 &&
      /^(?:[0-3]|test)$/.test(parts[2])
    );
  if (parts[0] === 'board') return parts.length === 1 && s.track === 'chess' && s.level === 'basic';
  if (parts[0] === 'sprint') {
    const pack = Object.hasOwn(packs, parts[1]) && packs[parts[1]];
    return !!pack && parts.length === 2 && pack.track === s.track && pack.level === s.level;
  }
  if (
    parts[0] === 'lesson' &&
    !/^lesson\/(reading|listening|writing|speaking)\/(?:[0-9]|1[01])$/.test(s.route)
  )
    return false;
  return canChoose(s.track, s.level);
}
export function validJourney(d) {
  return (
    only(d, ['recent', 'pins', 'runs', 'stories']) &&
    (d.stories === undefined || validStories(d.stories)) &&
    Array.isArray(d.recent) &&
    d.recent.length <= recentLimit &&
    d.recent.every(validStep) &&
    Array.isArray(d.pins) &&
    d.pins.length <= Object.keys(packs).length &&
    new Set(d.pins).size === d.pins.length &&
    d.pins.every((id) => typeof id === 'string' && Object.hasOwn(packs, id)) &&
    record(d.runs) &&
    Object.entries(d.runs).every(([id, run]) => validRun(id, run)) &&
    d.recent.every(
      (s) => !s.route.startsWith('sprint/') || Object.hasOwn(d.runs, s.route.split('/')[1]),
    )
  );
}
export function checkpoint(d, step) {
  if (
    !validStep(step) ||
    (step.route.startsWith('sprint/') && !Object.hasOwn(d.runs, step.route.split('/')[1]))
  )
    return d;
  const keep = d.recent.filter(
    (r) => r.route !== step.route || r.track !== step.track || r.level !== step.level,
  );
  return { ...d, recent: [step, ...keep.slice(0, recentLimit - 1)] };
}
export function resumeLabel(step, runs) {
  const [page, id, idx] = step.route.split('/');
  if (page === 'sprint') {
    const pack = packs[id],
      run = runs[id],
      n = run.order.length;
    return {
      title: pack.title,
      detail:
        pack.label +
        ' · ' +
        (run.at === n
          ? 'Đã hoàn thành'
          : (pack.track === 'chess' ? 'Thế ' : 'Câu ') + (run.at + 1) + '/' + n),
      done: run.at === n,
    };
  }
  const label = { listening: 'Nghe', reading: 'Đọc', speaking: 'Nói', writing: 'Viết' };
  const title = {
    stories: 'Giải cứu Mew',
    sentences: idx === 'test' ? 'Kiểm tra ghép câu' : 'Nghe và ghép câu · Câu ' + (Number(idx) + 1),
    lesson: (label[id] || 'Kỹ năng') + ' · Bài ' + (parseInt(idx, 10) + 1),
    unit: 'Luyện theo tình huống',
    word: 'Đặt câu với từ mới',
    review: 'Ôn tập từ vựng',
    exams: 'Phòng luyện đề',
    start: 'Học từ đầu',
    keys: 'Key Aptis',
    studio: 'Luyện nói và viết',
    quiz: 'Kiểm tra bài học',
    dictation: 'Chép chính tả',
    coach: 'Luyện theo mục tiêu',
    drill: 'Luyện kỹ năng',
    courses: 'Bài bổ sung',
    hsk:
      {
        check: 'Kiểm tra nhanh',
        write: 'Luyện viết chữ Hán',
        listen: 'Nghe chép',
        study: 'Ôn thẻ từ',
        pattern: 'Xếp câu',
      }[id] || 'Luyện tiếng Trung',
  };
  return {
    title: title[page] || 'Bài đang học',
    detail: step.track.toUpperCase() + ' · ' + step.level.toUpperCase(),
  };
}
