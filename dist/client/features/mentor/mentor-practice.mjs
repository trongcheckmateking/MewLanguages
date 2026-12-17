import { dailyPlan } from './mentor-model.mjs';
import {
  stages,
  stageIndex,
  goalLevel,
  schedule,
  scoreSet,
  label,
  validDiagnostics,
} from '../../goals-model.mjs';
import { placement } from '../../placement.mjs';
import { chapters } from '../../phrases.mjs';
import { packs } from '../../packs.mjs';
import { forLevel } from '../../targets.mjs';
import { levelOf } from '../../course.mjs';
import { optionOrder } from '../exams/exam-engine.mjs';

function placementFor(t, entry, band) {
  if (!entry || !validDiagnostics({ [t]: entry })) return null;
  const questions = placement(t, entry.seed),
    subset = [],
    votes = [];
  questions.forEach((q, i) => {
    if (q.level === band) {
      subset.push(q);
      votes.push(entry.votes[i]);
    }
  });
  return {
    ...scoreSet(questions, entry.votes),
    level: entry.level,
    atBand: scoreSet(subset, votes),
    retry: subset.find((q, i) => q.right !== votes[i]),
  };
}

export function personalPlan(t, p, docs, day, now = Date.now()) {
  const goal = docs.goals?.[t],
    entry = docs.diagnostics?.[t];
  const band = t === 'chess' ? goal?.start || entry?.level || 'ch0' : levelOf(p, t);
  const diagnostic = placementFor(t, entry, band);
  const target = goal && (t === 'toeic' ? goal.target + ' điểm' : label(t, goal.target));
  const goalStage = goal && goalLevel(t, goal.target);
  const next = stages(t)[stageIndex(t, band) + 1];
  const milestone =
    goalStage && goal.start === band
      ? {
          target,
          next: next && stageIndex(t, next.id) <= stageIndex(t, goalStage) ? next.name : '',
        }
      : null;
  const plan = dailyPlan(t, p, { ...docs, placement: diagnostic, milestone }, day, now);
  const result = docs.curriculum?.[plan.band];
  const calendar = goal?.by && goal?.days?.length ? schedule(goal, day) : null;
  const facts = [
    target && ['Mục tiêu', target],
    calendar && [
      'Số buổi còn lại đến ' + goal.by.split('-').reverse().join('/'),
      calendar.sessions,
    ],
    diagnostic && [
      'Xếp lớp · ' + label(t, diagnostic.level),
      diagnostic.score + '/' + diagnostic.count,
    ],
    plan.week && ['Bài tuần · ' + plan.week.day, plan.week.score + '/' + plan.week.count],
    result?.attempts && ['Lượt học gần nhất', result.last + '/6'],
    result?.attempts && ['Tốt nhất sau ' + result.attempts + ' lượt', result.best + '/6'],
    plan.sentenceInfo?.due.length && ['Câu đến lịch ôn', plan.sentenceInfo.due.length],
    plan.mistakes && ['Key cần ôn', plan.mistakes],
  ].filter(Boolean);
  const normalized = { ...plan, target, facts, hasPlacement: !!diagnostic };
  const cards = practiceFor(normalized, docs, diagnostic);
  return { ...normalized, cards };
}

function sprint(id, idx, source) {
  const pack = packs[id],
    q = pack.questions[idx];
  if (!q.piece) return { ...q, source, locale: pack.voice, sound: q.text };
  return {
    source,
    ask:
      'Quân ' +
      q.text.toLowerCase() +
      ' trắng ở ' +
      q.from +
      (q.block ? ', có quân mình chắn ở ' + q.block : '') +
      '. Có thể bắt quân đen ở ô nào?',
    why: q.why,
    answers: q.targets,
    right: q.targets.indexOf(q.right),
  };
}

function firstCard(plan, docs, diagnostic, seed) {
  const { lastError, id, t, band, weakUnit } = plan;
  if (lastError) return sprint(lastError.id, lastError.idx, 'Thử lại câu sai');
  if (weakUnit) {
    const unit = forLevel(t, band).find((u) => u.id === weakUnit);
    const last = docs.languages[weakUnit]?.last;
    const q = last && unit.questions.find((q, i) => q.answer !== last[i]);
    if (q)
      return {
        source: 'Ôn lỗi kiểm tra',
        ask: q.label,
        answers: q.choices,
        right: q.answer,
        sound: q.sound || (unit.questions.indexOf(q) === 5 ? unit.source : ''),
        locale: unit.locale,
        why: q.why,
        listen: !!q.sound,
      };
  }
  if (diagnostic?.retry && !plan.week && !docs.curriculum?.[band]?.attempts)
    return { ...diagnostic.retry, source: 'Xếp lớp · Thử lại' };
  if (t === 'chess' && band !== 'ch0') {
    const questions = placement(t, seed % 3).filter((q) => q.level === band);
    return { ...questions[seed % questions.length], source: 'Đọc thế cờ' };
  }
  return sprint(
    id,
    seed % packs[id].questions.length,
    t === 'chess' ? 'Chọn ô đích' : 'Đọc tình huống',
  );
}

function practiceFor(plan, docs, diagnostic) {
  const { day, t, band, sentenceInfo } = plan;
  const seed = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  const first = firstCard(plan, docs, diagnostic, seed);
  if (t === 'chess') {
    const id = plan.id === 'capture' ? 'pieces' : 'capture';
    return [first, sprint(id, seed % packs[id].questions.length, 'Tính một nước')];
  }
  const { items, locale } = chapters[band],
    i = sentenceInfo.due[0] ?? seed % items.length,
    q = items[i];
  const answers = [0, 1, 2].map((n) => items[(i + n) % items.length].vi);
  const second = {
    source: sentenceInfo.due.length ? 'Nghe lại câu đến hạn' : 'Nghe và nhắc lại',
    locale,
    sound: q.text,
    reading: q.reading,
    listen: true,
    ask: 'Câu vừa nghe có nghĩa gì?',
    answers,
    right: 0,
    why: q.why,
  };
  return [first, second];
}

// A round has one scored first pass and optional retries of just the misses.
// State lives only on the open page. No original attempts are overwritten.
export const startPractice = (cards) => ({
  todo: cards.map((_, i) => i),
  picked: null,
  missed: [],
  initial: null,
  pass: 0,
});
export function choicesFor(plan, state) {
  const i = state.todo[0];
  return optionOrder([plan.band, plan.day, i, state.pass].join('/'), plan.cards[i].answers.length);
}
export function stepPractice(cards, state, action) {
  const [i, ...rest] = state.todo,
    q = cards[i];
  if (!q) {
    if (action !== 'retry' || !state.missed.length) return state;
    return { ...state, todo: state.missed, missed: [], pass: state.pass + 1 };
  }
  if (state.picked === null) {
    if (!Number.isInteger(action) || action < 0 || action >= q.answers.length) return state;
    const missed = action === q.right ? state.missed : [...state.missed, i];
    return { ...state, picked: action, missed };
  }
  if (action !== 'next') return state;
  return {
    ...state,
    todo: rest,
    picked: null,
    initial: state.initial ?? (rest.length ? null : cards.length - state.missed.length),
  };
}

export function planContext(plan) {
  const url = (plan.next || plan.tasks[0]).url,
    route = url.split('/')[0];
  const production = url.includes('/speaking')
    ? 'speak'
    : url.includes('/writing')
      ? 'write'
      : url.includes('/vocab')
        ? 'vocab'
        : '';
  const activity =
    production ||
    {
      board: 'play',
      endgame: 'play',
      talk: 'speak',
      sentences: 'listen',
      dictation: 'listen',
      'vocab-due': 'vocab',
      hsk: 'vocab',
      word: 'vocab',
      keys: 'keys',
      exams: 'exam',
      stories: 'context',
    }[route] ||
    'practice';
  return { activity, minutes: plan.minutes, band: plan.band };
}
