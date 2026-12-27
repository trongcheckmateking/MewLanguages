import { readDoc, saveDoc, profile, onLearningChange } from './features/account/account.js';
import { choose, courses, levelOf, paths } from './course.mjs';
import { newJourney, checkpoint, resumeLabel, validJourney } from './journey.mjs';
import { byId } from './modules.mjs';
import { packs } from './packs.mjs';

export function journey() {
  const value = readDoc('journey');
  return value && validJourney(value) ? value : newJourney();
}
function currentStep(route) {
  const p = profile();
  return { route: route.join('/'), track: p.track, level: levelOf(p, p.track), time: Date.now() };
}
function touch(step) {
  const data = journey();
  const prev = data.recent[0];
  if (
    step.route === prev?.route &&
    step.track === prev.track &&
    step.level === prev.level &&
    step.choice === prev.choice &&
    step.checked === prev.checked &&
    step.time - prev.time < 8000
  )
    return;
  const next = checkpoint(data, step);
  if (data !== next) saveDoc('journey', next);
}

// Course navigation changes the active menu, never the return point.
// Only writes made by a lesson (not settings, backups or opening a room) count.
export function trackLearning(getRoute) {
  onLearningChange((kind) => {
    const route = getRoute(),
      [page] = route;
    if (
      !page ||
      [
        'today',
        'compare',
        'dictionary',
        'sprint',
        'stories',
        'curriculum',
        'workshop',
        'community',
        'pet',
        'admin',
      ].includes(page) ||
      ['feedback', 'rewards'].includes(kind)
    )
      return;
    if (kind === 'study' && page === 'lesson' && ['listening', 'reading'].includes(route[1]))
      return;
    if (kind === 'exams') {
      const active = readDoc('exams')?.active;
      if (active && page === 'exams') touch(currentStep(['exams', 'run']));
      else if (!active && page === 'exams' && route[1] === 'run')
        touch(currentStep(['exams', 'history']));
      return;
    }
    if (page === 'quiz' && kind === 'study' && readDoc('languages')?.[route[1]]?.last) {
      touch(currentStep(route.slice(0, 2).concat('result')));
      return;
    }
    if (page === 'drill' && kind === 'study') {
      touch(currentStep(route.slice(0, 3).concat('result')));
      return;
    }
    if (page === 'exams' || (page === 'hsk' && ['home', 'vocab'].includes(route[1]))) return;
    touch(currentStep(route));
  });
}
export function chooseAnswer(route, choice, checked = false) {
  const step = currentStep(route);
  if (choice != null) {
    step.choice = choice;
    step.checked = checked;
  }
  touch(step);
}
export function recentInfo(s, data = journey()) {
  if (s.route === 'board')
    return {
      title: 'Bàn cờ tập luyện',
      detail: 'Cờ vua · ' + (readDoc('chess')?.moves?.length || 0) + ' lượt đi',
    };
  const info = resumeLabel(s, data.runs);
  if (s.route.startsWith('sprint/')) return info;
  const [page, id] = s.route.split('/');
  const course = courses[s.track],
    name = course.levels.find((row) => row.id === s.level)?.name;
  const stage = page === 'lesson' ? Number(s.route.split('/')[2]) : null;
  const range =
    stage === null
      ? null
      : Object.values(paths).find((path) => stage >= path.start && stage < path.end)?.range;
  const detail =
    s.track === 'aptis' ? 'Tiếng Anh · Ôn key' : course.title + ' · ' + (range || name);
  if (page === 'stories') {
    const row = data.stories?.[s.level],
      done = row?.step === 3;
    return {
      ...info,
      detail: detail + ' · ' + (done ? 'Đã giải cứu' : 'Chặng ' + ((row?.step || 0) + 1) + '/3'),
      done,
    };
  }
  if (page === 'sentences') {
    const g = readDoc('sentences')?.[id],
      test = s.route.endsWith('/test'),
      count = g?.exam?.orders.length || 0;
    if (test)
      return {
        ...info,
        detail: detail + ' · ' + (count === 4 ? 'Đã hoàn thành' : 'Câu ' + (count + 1) + '/4'),
        done: count === 4,
      };
    return { ...info, detail };
  }
  if (page === 'hsk' && id === 'check') {
    const pending = readDoc('hsklab')?.pending?.[s.level];
    if (pending)
      return {
        title: 'Kiểm tra nhanh',
        detail: detail + ' · Câu ' + (pending.position + 1) + '/12',
      };
  }
  const title = ['unit', 'quiz', 'drill', 'coach'].includes(page) ? byId.get(id)?.title : null;
  return { ...info, detail, title: title ? info.title + ' · ' + title : info.title };
}
export function restore(index) {
  const data = journey(),
    point = data.recent[index];
  if (!point) return ['home'];
  if (
    point.route !== 'board' &&
    !point.route.startsWith('sprint/') &&
    !point.route.startsWith('stories/')
  )
    saveDoc('plan', choose(profile(), point.track, point.level));
  return point.route.split('/');
}
export function storeAttempt(id, run) {
  const pack = packs[id],
    d = journey();
  const step = { route: 'sprint/' + id, track: pack.track, level: pack.level, time: Date.now() };
  saveDoc('journey', checkpoint({ ...d, runs: { ...d.runs, [id]: run } }, step));
}
export function togglePin(id) {
  if (!Object.hasOwn(packs, id)) return;
  const d = journey();
  const pins = d.pins.includes(id) ? d.pins.filter((p) => p !== id) : [...d.pins, id];
  saveDoc('journey', { ...d, pins });
  return pins.includes(id);
}
