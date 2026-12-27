import { mergeRecap } from '../daily/schedule.mjs';
import { mergeCurriculum } from '../curriculum/curriculum-model.mjs';
import { mergeWorkshop } from '../curriculum/workshop-model.mjs';
import { mergeRewards } from '../rewards/rewards-model.mjs';
import { examWireLimit, packHistory } from '../exams/exam-storage.mjs';
import { mergeSentences } from '../../sentence-model.mjs';
import { valid, limits } from '../../progress-schema.mjs';

export const labels = {
  recap: 'Buổi học, ghi chú và đối chiếu Aptis',
  curriculum: 'Bài theo mốc',
  workshop: 'Bài từ giáo viên',
  rewards: 'Mew, nhiệm vụ và tủ đồ',
  diagnostics: 'Kết quả đầu vào',
  goals: 'Mục tiêu và kiểm tra',
  plan: 'Lộ trình cá nhân',
  study: 'Bài học và sổ từ TOEIC',
  exams: 'Đề thi TOEIC',
  languages: 'Bài ngoại ngữ',
  practice: 'Luyện theo cấp độ',
  basics: 'Học từ đầu',
  aptis: 'Key và bài viết Aptis',
  hsk: 'Từ vựng và nghe HSK',
  hsklab: 'Viết chữ Hán và thi thử',
  dictation: 'Chép chính tả',
  feedback: 'Nhận xét',
  journey: 'Học nhanh và thế cờ',
  mentor: 'Gia sư Mew',
  chess: 'Ván cờ đang lưu',
  chesspath: 'Lộ trình cờ vua',
  sentences: 'Ghép câu và lịch ôn',
};
export const kinds = Object.keys(labels);
export const transferLimit = Object.values(limits).reduce(
  (a, b) => a + b,
  4096 + examWireLimit - limits.exams,
);
export const fileLimit = 16 * 1024 * 1024;
const record = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const only = (v, keys) => record(v) && Object.keys(v).every((k) => keys.includes(k));
const text = (v, n = 12000) => typeof v === 'string' && v.length <= n;
const flag = (v) => typeof v === 'boolean';
const count = (n, high = 8640000000000000) => Number.isSafeInteger(n) && n >= 0 && n <= high;
const mapOf = (v, test) => record(v) && Object.entries(v).every(([k, x]) => test(x, k));
const day = (s) => text(s, 10) && /^\d{4}-\d\d-\d\d$/.test(s);
const optional = (x, test) => x === undefined || test(x);
const encoder = new TextEncoder();
function safe(value, depth = 0) {
  if (depth > 15) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (!value || typeof value !== 'object') return true;
  return Object.keys(value).every(
    (k) =>
      k.length <= 500 &&
      !['__proto__', 'constructor', 'prototype', 'toString', 'valueOf'].includes(k) &&
      safe(value[k], depth + 1),
  );
}
export function parseExport(raw) {
  if (typeof raw !== 'string' || raw.length > fileLimit || encoder.encode(raw).length > fileLimit)
    throw Error('Tệp vượt quá 16 MB. Hãy dùng tệp JSON do MEW xuất.');
  let docs;
  try {
    docs = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch {
    throw Error('Tệp JSON bị lỗi. Hãy tải lại bản sao từ Hồ sơ.');
  }
  if (!only(docs, kinds) || !Object.keys(docs).length || !safe(docs))
    throw Error('Không tìm thấy dữ liệu học hợp lệ. Chọn tệp JSON được tải từ Hồ sơ MEW.');
  return docs;
}

export const examMetadata = ({ history, ...metadata }) => metadata;
export function validExamSize(data) {
  return (
    encoder.encode(JSON.stringify(data)).length <= examWireLimit &&
    encoder.encode(JSON.stringify(examMetadata(data))).length <= limits.exams
  );
}

function examValid(data, bank) {
  const choice = (v, k) => count(v, 10) && !!bank?.get(k)?.q.choices[v];
  const attempt = (a, submitted) => {
    if (
      !only(a, [
        'id',
        'ids',
        'title',
        'mode',
        'section',
        'answers',
        'flags',
        'pos',
        'start',
        'deadline',
        'end',
        'verified',
        'score',
        'order',
        'answerKey',
      ]) ||
      !optional(a.order, (v) => v === 1) ||
      !text(a.id, 80) ||
      !/^[-a-zA-Z0-9_]+$/.test(a.id) ||
      !text(a.title, 300) ||
      !text(a.mode, 60) ||
      !['mixed', 'listening', 'reading'].includes(a.section) ||
      !Array.isArray(a.ids) ||
      !a.ids.length ||
      a.ids.length > 500 ||
      !a.ids.every((k) => bank?.has(k)) ||
      !count(a.pos, a.ids.length - 1) ||
      !count(a.start) ||
      !count(a.deadline) ||
      !count(a.end)
    )
      return false;
    const ids = new Set(a.ids);
    return (
      ids.size === a.ids.length &&
      mapOf(a.answers, (v, k) => ids.has(k) && choice(v, k)) &&
      mapOf(a.flags, (v, k) => ids.has(k) && flag(v)) &&
      optional(a.verified, flag) &&
      (!submitted || a.end > 0) &&
      optional(a.score, (v) => count(v, ids.size)) &&
      optional(
        a.answerKey,
        (key) =>
          submitted &&
          Array.isArray(key) &&
          key.length === a.ids.length &&
          key.every((v, i) => choice(v, a.ids[i])),
      ) &&
      (a.section === 'mixed' ||
        a.ids.some((k) => bank.get(k).g.part < 5 === (a.section === 'listening'))) &&
      (a.mode !== 'full' || a.ids.some((k) => bank.get(k).g.part >= 5))
    );
  };
  const drafts = data.drafts ?? [];
  if (
    !Array.isArray(drafts) ||
    drafts.length > 50 ||
    drafts.some((d) => !attempt(d, false) || d.end !== 0)
  )
    return false;
  const all = [...data.history, ...drafts, ...(data.active ? [data.active] : [])];
  return (
    only(data, ['history', 'active', 'drafts', 'notes', 'mistakes', 'mini']) &&
    optional(data.mini, (n) => count(n, 10000000)) &&
    (data.active === null || attempt(data.active, false)) &&
    data.history.every((a) => attempt(a, true)) &&
    new Set(all.map((a) => a.id)).size === all.length &&
    mapOf(data.notes, (v, k) => bank?.has(k) && text(v)) &&
    mapOf(data.mistakes, (v, k) => record(v) && count(v.last) && choice(v.answer, k))
  );
}

// File data is untrusted even when the user is signed in. Check the old
// export format as well as the normal progress schema before rendering it.
export function storeContent(kind, v, bank) {
  const raw = JSON.stringify(v),
    size = encoder.encode(raw).length;
  if (size <= limits[kind]) return raw;
  if (kind !== 'exams' || size > examWireLimit || !examValid(v, bank)) return null;
  const packed = packHistory(v);
  return encoder.encode(packed).length <= limits.exams ? packed : null;
}
export function validDocument(kind, v, { hanzi, bank } = {}) {
  try {
    if (
      !Object.hasOwn(limits, kind) ||
      !safe(v) ||
      !valid(kind, v, hanzi) ||
      (kind === 'exams' ? !validExamSize(v) : storeContent(kind, v, bank) === null)
    )
      return false;
    if (kind === 'plan')
      return (
        only(v, ['name', 'path', 'track', 'english', 'levels', 'minutes']) &&
        text(v.path, 50) &&
        optional(v.track, (k) => text(k, 20))
      );
    if (kind === 'study')
      return (
        only(v, ['saved', 'words', 'lessons', 'drafts', 'days', 'reviews', 'first']) &&
        mapOf(v.saved, flag) &&
        mapOf(v.words, flag) &&
        mapOf(v.drafts, (s) => text(s)) &&
        mapOf(v.days, (items, k) => day(k) && mapOf(items, flag)) &&
        mapOf(v.reviews, (r) => record(r) && count(r.stage, 4) && day(r.due)) &&
        mapOf(
          v.lessons,
          (r) =>
            only(r, ['criteria', 'correct', 'choice']) &&
            optional(r.correct, flag) &&
            optional(r.choice, (n) => count(n, 9)) &&
            optional(r.criteria, (c) => mapOf(c, flag)),
        )
      );
    if (kind === 'exams') return examValid(v, bank);
    if (kind === 'dictation')
      return mapOf(v, (r, k) =>
        k === 'settings'
          ? only(r, ['mode', 'last', 'speed', 'loop', 'topic']) &&
            optional(r.mode, (x) => text(x, 20)) &&
            optional(r.last, (x) => text(x, 500)) &&
            optional(r.topic, (x) => text(x, 500)) &&
            optional(r.speed, Number.isFinite) &&
            optional(r.loop, flag)
          : /^(?:v|l):./.test(k) &&
            optional(r.draft, (s) => text(s, 3000)) &&
            optional(r.hints, (n) => count(n, 10000)) &&
            optional(r.tries, (n) => count(n)) &&
            optional(
              r.last,
              (l) =>
                record(l) &&
                text(l.answer, 3000) &&
                Number.isFinite(l.score) &&
                flag(l.exact) &&
                count(l.at),
            ),
      );
    if (kind === 'feedback')
      return mapOf(
        v,
        (r) =>
          optional(r.at, (n) => count(n)) &&
          ['criteria', 'edits', 'checks'].every((k) =>
            optional(r[k], (a) => Array.isArray(a) && a.every(record)),
          ),
      );
    return true;
  } catch {
    return false;
  }
}

const empty = (v) => v === undefined || v === null || v === '';
function union(a, b, match = (existing, from) => (empty(existing) ? from : existing)) {
  const merged = { ...a };
  for (const [k, v] of Object.entries(b || {}))
    merged[k] = Object.hasOwn(merged, k) ? match(merged[k], v, k) : v;
  return merged;
}
const both = (x, y) => x || y;
function timeline(a, b, key, stamp, max) {
  const list = [...(a || []), ...(b || [])].sort((x, y) => y[stamp] - x[stamp]);
  const seen = new Set();
  return list
    .filter((item) => {
      const k = key(item);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, max ?? list.length);
}
function best(row, other) {
  const score = Math.max(row.best ?? -1, other.best ?? -1);
  return score < 0 ? row : { ...row, best: score };
}
function mergeUnit(a, b) {
  const row = best(union(a, b), b);
  for (const [field, order] of [
    ['last', 'order'],
    ['pending', 'draftOrder'],
  ]) {
    if (a[field] && !a[order]) delete row[order];
  }
  if (a.sentences || b.sentences) row.sentences = union(a.sentences, b.sentences);
  // Completion belongs to the written response. Do not mark an unrelated
  // unfinished draft done just because the imported draft was completed.
  if (a.draft !== b.draft && a.draft) row.done = a.done ?? false;
  else if (!a.draft && b.draft) row.done = b.done ?? false;
  else if (a.done || b.done) row.done = true;
  if (a.pending && b.pending) row.pending = a.pending.map((v, i) => v ?? b.pending[i]);
  return row;
}
function mergeExam(a, b) {
  const history = timeline(a.history, b.history, (x) => x.id, 'end');
  const completed = new Set(history.map((x) => x.id));
  const drafts = new Map();
  for (const draft of [a.active, ...(a.drafts ?? []), b.active, ...(b.drafts ?? [])]) {
    if (!draft || completed.has(draft.id)) continue;
    const prior = drafts.get(draft.id);
    if (!prior) drafts.set(draft.id, draft);
    else if (
      prior.start === draft.start &&
      prior.mode === draft.mode &&
      prior.section === draft.section &&
      prior.deadline === draft.deadline &&
      prior.order === draft.order &&
      equal(prior.ids, draft.ids)
    ) {
      drafts.set(draft.id, {
        ...prior,
        answers: { ...draft.answers, ...prior.answers },
        flags: { ...draft.flags, ...prior.flags },
      });
    }
  }
  const [active = null, ...paused] = drafts.values();
  const row = {
    ...a,
    active,
    history,
    notes: union(a.notes, b.notes),
    mistakes: union(a.mistakes, b.mistakes, (x, y) => (x.last >= y.last ? x : y)),
  };
  if (paused.length) row.drafts = paused;
  else delete row.drafts;
  if (a.mini !== undefined || b.mini !== undefined) row.mini = Math.max(a.mini || 0, b.mini || 0);
  return row;
}
export function mergeDocs(kind, a, b) {
  if (!a) return b;
  switch (kind) {
    case 'recap':
      return mergeRecap(a, b);
    case 'curriculum':
      return mergeCurriculum(a, b);
    case 'workshop':
      return mergeWorkshop(a, b);
    case 'rewards':
      return mergeRewards(a, b);
    case 'diagnostics':
    case 'goals':
      return union(a, b, (x, y) => (x.at >= y.at ? x : y));
    case 'sentences':
      return mergeSentences(a, b);
    case 'chesspath':
      return union(a, b, (x, y) => Math.max(x, y));
    case 'chess':
      return a;
    case 'mentor':
      return union(a, b, (x, y) => {
        const days = union(x.days, y.days, (m, n) => [...new Set([...m, ...n])].slice(0, 12));
        return {
          ...x,
          note: x.note || y.note,
          days: Object.fromEntries(
            Object.entries(days)
              .sort(([i], [j]) => j.localeCompare(i))
              .slice(0, 31),
          ),
        };
      });
    case 'plan':
      return union(a, b, (x, y, k) => (k === 'levels' ? union(x, y) : empty(x) ? y : x));
    case 'study':
      return {
        ...a,
        first: a.first < b.first ? a.first : b.first,
        words: union(a.words, b.words, both),
        saved: union(a.saved, b.saved, both),
        days: union(a.days, b.days, (x, y) => union(x, y, both)),
        drafts: union(a.drafts, b.drafts),
        lessons: union(a.lessons, b.lessons, (x, y) => (!x.correct && y.correct ? y : x)),
        reviews: union(a.reviews, b.reviews),
      };
    case 'languages':
      return union(a, b, mergeUnit);
    case 'practice':
      return union(a, b, (x, y) =>
        'text' in x
          ? !x.text && y.text
            ? y
            : x.text === y.text
              ? { ...x, done: x.done || y.done }
              : x
          : best(x, y),
      );
    case 'aptis':
    case 'basics':
      return union(a, b, (x, y, k) =>
        typeof x === 'boolean' ? (k.startsWith('result-') ? x : x || y) : x || y,
      );
    case 'journey': {
      const recent = timeline(
        a.recent,
        b.recent,
        (s) => [s.route, s.level, s.track].join(':'),
        'time',
        16,
      );
      const time = (d, id) => d.recent.find((s) => s.route === 'sprint/' + id)?.time || 0;
      const stories = union(a.stories || {}, b.stories || {}, (x, y) => (x.at >= y.at ? x : y));
      return {
        ...(Object.keys(stories).length ? { stories } : {}),
        pins: [...new Set([...a.pins, ...b.pins])],
        recent,
        runs: union(a.runs, b.runs, (x, y, id) =>
          time(b, id) > time(a, id) ? best(y, x) : best(x, y),
        ),
      };
    }
    case 'hsk':
      return union(a, b, (x, y, k) => {
        if (k === 'goal') return x;
        if (k === 'daily')
          return y.date > x.date || (y.date === x.date && y.count > x.count) ? y : x;
        return union(x, y);
      });
    case 'hsklab':
      return union(a, b, (x, y, k) => {
        if (k === 'written')
          return union(x, y, (m, n) => [Math.max(m[0], n[0]), Math.min(m[1], n[1])]);
        if (k === 'history')
          return union(x, y, (m, n) => timeline(m, n, (p) => p.seed + '-' + p.date, 'date', 5));
        return union(x, y);
      });
    case 'dictation':
      return union(a, b, (x, y, k) => {
        if (k === 'settings') return union(x, y);
        const row = union(x, y);
        if (y.last && y.last.at > (x.last?.at ?? -1)) row.last = y.last;
        if (x.tries != null || y.tries != null) row.tries = Math.max(x.tries || 0, y.tries || 0);
        return row;
      });
    case 'feedback':
      return union(a, b, (x, y) => ((x.at ?? 0) >= (y.at ?? 0) ? x : y));
    case 'exams':
      return mergeExam(a, b);
    default:
      throw Error('Không nhận ra nhóm dữ liệu.');
  }
}

// The order of keys in exported JSON doesn't affect a learner's progress.
export function equal(a, b) {
  if (a === b) return true;
  if (
    !a ||
    !b ||
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    Array.isArray(a) !== Array.isArray(b)
  )
    return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
  );
}

export function previewChanges(current, incoming, context) {
  return kinds
    .filter((k) => Object.hasOwn(incoming, k))
    .map((kind) => {
      const before = current[kind],
        source = incoming[kind];
      if (!validDocument(kind, source, context)) return { kind, invalid: true, mode: 'keep' };
      const same = equal(before, source);
      const combined = same ? before : mergeDocs(kind, before, source);
      const tooLarge = !validDocument(kind, combined, context);
      const mode = same || tooLarge ? 'keep' : 'merge';
      return { kind, before, source, combined, same, tooLarge, mode };
    });
}
export const chosen = (r) =>
  r.mode === 'replace' ? r.source : r.mode === 'merge' ? r.combined : r.before;
export const toImport = (rows) => rows.filter((r) => !r.invalid && !equal(chosen(r), r.before));
