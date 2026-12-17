import { bonusSets } from './features/exams/bonus-exams.mjs';
import { skills } from './ui.js';
import { tracks } from './mew-content.mjs';
export const paths = {
  t0: { range: '0 – 200', start: 0, end: 2, title: 'Làm quen' },
  t200: { range: '200 – 400', start: 2, end: 4, title: 'Xây nền' },
  t400: { range: '400 – 600', start: 4, end: 7, title: 'Củng cố' },
  t600: { range: '600 – 800', start: 7, end: 10, title: 'Tăng tốc' },
  t800: { range: '800 – 990', start: 10, end: 12, title: 'Nâng cao' },
};
// Topic positions in work, commerce and life. A test keeps these in sync with pathways.json.
export const topicOrder = [
  0, 18, 20, 17, 10, 1, 16, 7, 3, 6, 2, 11, 13, 19, 21, 23, 22, 8, 9, 5, 4, 12, 14, 15,
];
export const wordAtStep = (i) => topicOrder[Math.floor(i / 25)] * 25 + (i % 25);
export const stepOfWord = (i) => Math.floor(topicOrder.indexOf(Math.floor(i / 25)) / 2);
export const courses = {
  toeic: {
    title: 'TOEIC',
    language: 'Tiếng Anh',
    levels: Object.entries(paths).map(([id, p]) => ({ id, name: p.range, goal: p.title })),
  },
  ...tracks,
};
export const levelOf = (p, t = p.track) => (t === 'toeic' ? p.path : p.levels[t]);
export const canChoose = (t, id) =>
  Object.hasOwn(courses, t) && courses[t].levels.some((x) => x.id === id);
export function choose(p, t, id = levelOf(p, t)) {
  if (!canChoose(t, id)) return p;
  return t === 'toeic'
    ? { ...p, track: t, english: 'toeic', path: id }
    : {
        ...p,
        track: t,
        english: t === 'aptis' ? 'aptis' : p.english,
        levels: { ...p.levels, [t]: id },
      };
}
export function planFor(raw = {}, study = {}, history = []) {
  const track = Object.hasOwn(courses, raw.track) ? raw.track : 'toeic',
    levels = {};
  for (const t of Object.keys(tracks))
    levels[t] = canChoose(t, raw.levels?.[t]) ? raw.levels[t] : tracks[t].levels[0].id;
  let path = raw.path;
  if (!Object.hasOwn(paths, path)) {
    let index = path === 'target' ? 4 : 0;
    for (let i = 0; i < 12; i++)
      if (
        Object.keys(skills).some((k) => study.lessons?.[k + '-' + i]) ||
        history.some((a) => a.mode === 's' + String(i + 1).padStart(2, '0'))
      )
        index = Math.max(index, i);
    path = Object.keys(paths).find((k) => paths[k].end > index);
  }
  const english =
    track === 'aptis' || (track !== 'toeic' && raw.english === 'aptis') ? 'aptis' : 'toeic';
  return {
    track,
    english,
    path,
    levels,
    name: typeof raw.name === 'string' ? raw.name : '',
    minutes: [15, 30, 45].includes(raw.minutes) ? raw.minutes : 30,
  };
}
export const quota = (minutes) => ({ 15: 3, 30: 5, 45: 8 })[minutes] || 5;
export function course(stages, key) {
  const { start, end } = paths[key];
  return stages.slice(start, end);
}
export function recommendation(listening, reading) {
  return Object.keys(paths)[Math.floor(4 * Math.min(listening / 4, reading / 6))];
}
export function practiceBank(catalog, words, clips) {
  const exams = new Map(),
    groups = [];
  function register(id, title, items, bonusPath) {
    const ids = [];
    items.forEach((g, i) => {
      const group = { ...g, id: id + '-' + i, title };
      if (g.part === 4 && !bonusPath) {
        group.stimulus = words[g.questions[0].clip].example;
        group.audio = clips[group.stimulus];
      }
      groups.push(group);
      g.questions.forEach((_, j) => ids.push(group.id + '_' + (j + 1)));
    });
    exams.set(id, { id, title, ids, bonusPath });
  }
  register('placement', 'Xếp trình độ Nghe và Đọc', catalog.placement);
  for (const stage of catalog.stages) register(stage.id, stage.title, stage.groups);
  for (const s of bonusSets) register(s.id, s.title, s.groups, s.path);
  return { exams, groups };
}

export function progressFor(stage, idx, words, state, history) {
  const indexes = stage.topics.flatMap((topic) =>
    Array.from({ length: 25 }, (_, i) => topic * 25 + i),
  );
  const remaining = indexes.filter((i) => !state.words[words[i].word.toLowerCase()]);
  const lessons = Object.keys(skills).filter((key) => state.lessons[key + '-' + idx]).length;
  const exam = history.find((item) => item.mode === stage.id);
  const passed = history.some((item) => item.mode === stage.id && item.score >= 8);
  return {
    stage,
    idx,
    remaining,
    lessons,
    exam,
    passed,
    done: 50 - remaining.length + lessons + Number(passed),
  };
}
