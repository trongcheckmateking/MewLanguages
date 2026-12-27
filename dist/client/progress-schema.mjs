import { validRecap } from './features/daily/schedule.mjs';
import { validCurriculum } from './features/curriculum/curriculum-model.mjs';
import { validWorkshop } from './features/curriculum/workshop-model.mjs';
import { validRewards } from './features/rewards/rewards-model.mjs';
import { validGoals, validDiagnostics } from './goals-model.mjs';
import { validSentences } from './sentence-model.mjs';
import { validGame } from './chess-engine.mjs';
import { validMemory } from './features/mentor/mentor-model.mjs';
import { validJourney } from './journey.mjs';
import { validLab } from './hsk-lab-model.mjs';
import { validHsk } from './hsk-model.mjs';
import { validBasics } from './intro-progress.mjs';
import { validPractice } from './drills.mjs';
import { byId } from './modules.mjs';
import { paths, courses, canChoose } from './course.mjs';
const record = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const aptisCounts = {
  short: 210,
  pairs: 13,
  speakers: 17,
  long: 59,
  gaps: 45,
  order: 39,
  people: 14,
  headings: 11,
  grammar: 28,
};
function validAptisKey(k) {
  const match = /^(?:(?:result|recall)-)?([a-z]+)-(0|[1-9][0-9]{0,2})$/.exec(k);
  return (
    !!match &&
    !k.startsWith('recall-grammar-') &&
    Object.hasOwn(aptisCounts, match[1]) &&
    Number(match[2]) < aptisCounts[match[1]]
  );
}
export const limits = {
  recap: 2100000,
  curriculum: 26000,
  workshop: 140000,
  rewards: 64000,
  diagnostics: 5000,
  goals: 24000,
  sentences: 48000,
  chess: 8000,
  chesspath: 12000,
  mentor: 110000,
  journey: 24000,
  hsklab: 120000,
  hsk: 1400000,
  basics: 100000,
  practice: 1200000,
  languages: 460000,
  aptis: 460000,
  study: 500000,
  exams: 1200000,
  plan: 12000,
  dictation: 1200000,
  feedback: 1400000,
};

export function valid(kind, data, hanzi) {
  if (!Object.hasOwn(limits, kind)) return false;
  if (!record(data)) return false;
  if (kind === 'recap') return validRecap(data);
  if (kind === 'curriculum') return validCurriculum(data);
  if (kind === 'workshop') return validWorkshop(data);
  if (kind === 'rewards') return validRewards(data);
  if (kind === 'diagnostics') return validDiagnostics(data);
  if (kind === 'goals') return validGoals(data);
  if (kind === 'sentences') return validSentences(data);
  if (kind === 'chesspath')
    return (
      Object.keys(data).length <= 120 &&
      Object.entries(data).every(
        ([k, v]) =>
          /^[a-z][a-z0-9-]{0,35}$/.test(k) && Number.isSafeInteger(v) && v > 0 && v < 9e12,
      )
    );
  if (kind === 'chess') return validGame(data);
  if (kind === 'mentor') return validMemory(data);
  if (kind === 'journey') return validJourney(data);
  if (kind === 'plan')
    return (
      (Object.hasOwn(paths, data.path) ||
        ['foundation', 'target', 'complete'].includes(data.path)) &&
      (data.english === undefined || ['toeic', 'aptis'].includes(data.english)) &&
      (data.track === undefined || Object.hasOwn(courses, data.track)) &&
      (data.levels === undefined ||
        (record(data.levels) &&
          Object.entries(data.levels).every(([k, v]) => k !== 'toeic' && canChoose(k, v)))) &&
      [15, 30, 45].includes(data.minutes) &&
      typeof data.name === 'string' &&
      data.name.length <= 40
    );
  if (kind === 'hsklab') return validLab(data, hanzi);
  if (kind === 'hsk') return validHsk(data);
  if (kind === 'basics') return validBasics(data);
  if (kind === 'practice') return validPractice(data);
  if (kind === 'aptis')
    return Object.entries(data).every(([k, v]) =>
      /^club-(?:[0-9]|[1-3][0-9])$/.test(k)
        ? typeof v === 'string' && v.length <= 2500
        : typeof v === 'boolean' && validAptisKey(k),
    );
  if (kind === 'languages')
    return Object.entries(data).every(
      ([id, r]) =>
        byId.has(id) &&
        record(r) &&
        Object.keys(r).every((k) =>
          ['draft', 'done', 'best', 'last', 'sentences', 'pending', 'order', 'draftOrder'].includes(
            k,
          ),
        ) &&
        [r.order, r.draftOrder].every(
          (v) => v === undefined || (typeof v === 'string' && /^[a-f0-9-]{0,36}$/.test(v)),
        ) &&
        (r.draft === undefined || (typeof r.draft === 'string' && r.draft.length <= 3000)) &&
        (r.done === undefined || typeof r.done === 'boolean') &&
        (r.best === undefined || (Number.isInteger(r.best) && r.best >= 0 && r.best <= 7)) &&
        (r.pending === undefined ||
          (Array.isArray(r.pending) &&
            r.pending.length === 7 &&
            r.pending.every((n) => n === null || (Number.isInteger(n) && n >= 0 && n < 3)))) &&
        (r.last === undefined ||
          (Array.isArray(r.last) &&
            r.last.length === 7 &&
            r.last.every((n) => Number.isInteger(n) && n >= 0 && n < 3))) &&
        (r.sentences === undefined ||
          (record(r.sentences) &&
            Object.entries(r.sentences).every(
              ([k, v]) => /^[0-4]$/.test(k) && typeof v === 'string' && v.length <= 350,
            ))),
    );
  if (kind === 'study')
    return (
      ['saved', 'words', 'reviews', 'lessons', 'drafts', 'days'].every((k) => record(data[k])) &&
      typeof data.first === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(data.first)
    );
  if (kind === 'feedback')
    return (
      Object.keys(data).length <= 650 &&
      Object.values(data).every(
        (row) => record(row) && Number.isFinite(row.score) && row.score >= 0 && row.score <= 100,
      )
    );
  if (kind === 'dictation')
    return Object.keys(data).length <= 620 && Object.values(data).every(record);
  return (
    Array.isArray(data.history) &&
    record(data.mistakes) &&
    record(data.notes) &&
    (data.active === null || record(data.active))
  );
}
