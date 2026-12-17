import { dayKey } from './ui.js';
import { levelOf } from './course.mjs';
import { scenes, sceneIds } from './features/speaking/dialogue-model.mjs';
import {
  stages,
  scoreSet,
  suggest,
  validDiagnostics,
  label as stageLabel,
} from './goals-model.mjs';
import { placement } from './placement.mjs';
import { tracks } from './features/mentor/mentor-model.mjs';

// Only the current tab retains short exercise drafts. Never save AI replies or recordings here.
export function draftStore(storage, scope, day) {
  const key = (mode) => 'mew-tab-v1:' + scope + ':' + mode;
  function remove(mode) {
    try {
      storage.removeItem(key(mode));
    } catch {}
  }
  function get(mode) {
    try {
      const v = JSON.parse(storage.getItem(key(mode)));
      if (!v) return null;
      if (v.day !== (day ?? dayKey()) || !Number.isSafeInteger(v.at)) {
        remove(mode);
        return null;
      }
      return v;
    } catch {
      return null;
    }
  }
  function put(mode, v) {
    try {
      storage.setItem(key(mode), JSON.stringify({ ...v, day: day ?? dayKey(), at: Date.now() }));
      return true;
    } catch {
      return false;
    }
  }
  // Avoid reading every possible level/scene from storage on each visit home.
  function snapshot() {
    if (!storage) return { get: () => null };
    const prefix = key(''),
      modes = new Set();
    try {
      if (typeof storage.key !== 'function' || storage.length > 180) return { get };
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k?.startsWith(prefix)) modes.add(k.slice(prefix.length));
      }
    } catch {
      return { get };
    }
    return { get: (mode) => (modes.has(mode) ? get(mode) : null) };
  }
  return { get, put, remove, snapshot };
}
export const checkKey = (track, isWeek, level = '') =>
  track + (isWeek ? '-week' : '-entry') + (level ? '-' + level : '');
// Older drafts shared a slot across levels. Read them only for their original level.
export function checkSlot(store, t, week, level) {
  const key = checkKey(t, week, level),
    old = checkKey(t, week);
  const legacy = () => {
    const v = store.get(old);
    return v?.level === level ? v : null;
  };
  const clean = () => {
    if (legacy()) store.remove(old);
  };
  return {
    read: () => store.get(key) || legacy(),
    put: (value) => {
      const saved = store.put(key, value);
      if (saved) clean();
      return saved;
    },
    remove: () => {
      store.remove(key);
      clean();
    },
  };
}
export const talkKey = (t, l, scene) => 'talk-' + t + '-' + l + '-' + scene;
export function readyCheck(v, g, isWeek) {
  return (
    !!v &&
    v.level === g.start &&
    (!isWeek || (v.round === g.round && v.method === g.method)) &&
    Number.isInteger(v.seed) &&
    v.seed >= 0 &&
    v.seed <= 2 &&
    Array.isArray(v.votes) &&
    v.votes.length > 0 &&
    v.votes.length <= 14 &&
    v.votes.every((n) => Number.isInteger(n) && n >= -1 && n <= (isWeek ? 3 : 2))
  );
}
const text = (v) => typeof v === 'string' && v.length <= 380;
export function readyDialogue(v) {
  return (
    !!v &&
    text(v.current) &&
    text(v.first) &&
    Array.isArray(v.turns) &&
    v.turns.length < 4 &&
    v.turns.every((h) => h && text(h.text) && text(h.first))
  );
}
function talkDrafts(t, l, store) {
  return sceneIds
    .map((scene) => ({ scene, value: store.get(talkKey(t, l, scene)) }))
    .filter((x) => readyDialogue(x.value))
    .sort((a, b) => b.value.at - a.value.at);
}
export function newestTalk(t, l, store) {
  return talkDrafts(t, l, store)[0];
}
// List metadata only. A direct link identifies both the level and the exact conversation.
export function resultRow(t, v) {
  const qs = placement(t, v.seed),
    { score, count } = scoreSet(qs, v.votes);
  const target = stageLabel(t, suggest(t, qs, v.votes));
  return {
    t,
    level: v.level,
    at: v.at,
    selected: false,
    done: true,
    href: 'checkup/' + t,
    title: 'Xem lại kết quả đầu vào',
    detail: tracks[t] + ' · ' + score + '/' + count + ' đúng · Gợi ý ' + target,
  };
}
export function pendingDrafts(p, goals, source, diagnostics = {}) {
  const store = source.snapshot?.() || source,
    rows = [];
  for (const t of Object.keys(tracks)) {
    const completedTest = diagnostics?.[t];
    const entry = completedTest && validDiagnostics({ [t]: completedTest }) ? completedTest : null;
    const levels = stages(t),
      selected = t === 'chess' ? 'ch0' : levelOf(p, t);
    for (const { id: l, name } of levels) {
      const label = t === 'hsk' ? name : tracks[t] + ' ' + name;
      if (t !== 'chess')
        for (const { scene, value } of talkDrafts(t, l, store)) {
          const title = scenes(l).find((x) => x.id === scene).title;
          rows.push({
            t,
            level: l,
            at: value.at,
            selected: l === selected,
            href: 'talk/' + t + '/' + l + '/' + scene,
            title: scene === 'lesson' ? 'Viết theo chủ đề' : title,
            detail: label + ' · Lượt ' + (1 + value.turns.length) + '/4',
          });
        }
      if (goals[t] ? goals[t].start !== l : t === 'chess' && l !== selected) continue;
      for (const week of [true, false]) {
        const v = checkSlot(store, t, week, l).read();
        if (!readyCheck(v, goals[t] || { start: l, round: 0, method: 'mixed' }, week)) continue;
        const total = 2 * levels.length,
          completed = !week && v.votes.length === total;
        if ((!week && v.votes.length > total) || (week && t === 'chess' && v.votes.length >= total))
          continue;
        if (!week && entry && entry.at >= v.at) continue;
        if (completed) {
          rows.push(resultRow(t, v));
          continue;
        }
        const current = !!goals[t] || l === selected;
        const suffix = current ? (week ? '/weekly' : '') : (week ? '/weekly/' : '/entry/') + l;
        rows.push({
          t,
          level: l,
          at: v.at,
          selected: current,
          href: 'checkup/' + t + suffix,
          title: week ? 'Kiểm tra tuần' : t === 'toeic' ? 'Đọc và ngữ pháp' : 'Kiểm tra đầu vào',
          detail: label + ' · Câu ' + (v.votes.length + 1),
        });
      }
    }
    if (entry && !rows.some((row) => row.href === 'checkup/' + t)) rows.push(resultRow(t, entry));
  }
  return rows.sort((a, b) => b.at - a.at);
}
export function latestDraft(p, goals, store) {
  return pendingDrafts(p, goals, store).find((row) => row.selected);
}

export function timeLeft(ms) {
  const n = Math.max(0, Math.ceil(ms / 1000)),
    two = (x) => String(x).padStart(2, '0');
  return (
    (n >= 3600 ? Math.floor(n / 3600) + ':' : '') + two(Math.floor(n / 60) % 60) + ':' + two(n % 60)
  );
}
export function examSummary(a, now = Date.now()) {
  if (
    !a ||
    a.end ||
    !Array.isArray(a.ids) ||
    !a.ids.length ||
    !a.answers ||
    !Number.isFinite(a.deadline)
  )
    return null;
  const reading = a.section === 'listening' && a.mode === 'full' && a.deadline && a.deadline <= now;
  const until = reading ? a.deadline + 75 * 60000 : a.deadline;
  const expired = !!until && until <= now;
  const section = reading ? 'reading' : a.section;
  const progress = a.ids.filter((id) => Number.isInteger(a.answers[id])).length;
  const label = section === 'listening' ? 'Nghe' : section === 'reading' ? 'Đọc' : 'Luyện đề';
  return {
    until,
    expired,
    progress,
    count: a.ids.length,
    href: 'exams/run',
    t: 'toeic',
    title: a.title || 'Đề TOEIC',
    detail: 'TOEIC · ' + (expired ? 'Hết giờ' : label),
  };
}
export function goalSummary(goals, preferred, today) {
  const ids = Object.keys(goals).filter((t) => Object.hasOwn(tracks, t));
  const day = new Date(today + 'T00:00:00Z').getUTCDay();
  const on = (t) => (!goals[t].by || goals[t].by >= today) && goals[t].days.includes(day);
  ids.sort(
    (a, b) =>
      Number(on(b)) - Number(on(a)) ||
      Number(b === preferred) - Number(a === preferred) ||
      goals[b].at - goals[a].at,
  );
  const t = ids[0];
  if (!t) return null;
  const g = goals[t],
    name = t === 'toeic' ? g.target + ' điểm' : stages(t).find((s) => s.id === g.target)?.name;
  const schedule = g.by && g.by < today ? 'Cập nhật lịch' : on(t) ? 'Hôm nay' : 'Lịch học';
  return { t, schedule, title: t === 'hsk' ? name : tracks[t] + ' · ' + name, minutes: g.minutes };
}
