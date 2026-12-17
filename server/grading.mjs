import { answerSnapshot } from '../dist/client/features/exams/scoring.mjs';
import { vocabChecks } from '../dist/client/vocab-check.mjs';
import { supplement } from '../dist/client/features/exams/paper-two.mjs';
import { paperThreeGroups } from '../dist/client/features/exams/paper-three/index.mjs';
import { checkDrill } from '../dist/client/drills.mjs';
import { gradeModule } from '../dist/client/modules.mjs';
import lessons from '../dist/client/data/lessons.json' with { type: 'json' };
import exam from '../dist/client/data/exam.json' with { type: 'json' };
import catalog from '../dist/client/data/pathways.json' with { type: 'json' };
import work from '../dist/client/data/work.json' with { type: 'json' };
import commerce from '../dist/client/data/commerce.json' with { type: 'json' };
import life from '../dist/client/data/life.json' with { type: 'json' };
import { indexBank, summarize } from '../dist/client/features/exams/exam-engine.mjs';
import { practiceBank } from '../dist/client/course.mjs';
import { compareTranscript } from '../dist/client/dictation-score.mjs';

const words = [...work, ...commerce, ...life];
export const bank = indexBank([
  ...exam,
  ...supplement,
  ...paperThreeGroups,
  ...practiceBank(catalog, words, {}).groups,
]);

// These checks report visible language features, not semantic or pronunciation scores.
const targets = {
  writing: [
    [/submit(?:ted|s|ting)?\b/, /deadline/, /friday/],
    [/passengers/, /while/, /\bare\b/],
    [/weekly updates/, /help|let me know|assist/, /folder|notes|find/],
    [/thank|appreciate/, /exam|class|unable|cannot|can't|schedule/, /monday/],
    [/kitchen/, /maintenance|repair/, /second floor|floor 2|2nd floor/],
    [/april (?:the )?(?:8|eighth)|8(?:th)? (?:of )?april/, /breakfast/, /shuttle|airport/],
    [/841/, /five|5/, /four|4/, /friday/],
    [/hall c/, /12:30|twelve thirty/, /vegetarian/, /tuesday/],
    [/printer a/, /wednesday/, /thursday/, /five|5/],
    [/practi|exercise/, /28|twenty[ -]eight/, /suggest|recommend|should/],
    [/intern/, /example|instance|such as/, /train|mentor/],
    [/home|remote/, /example|instance|such as/, /however|although|but|challenge/],
  ],
  speaking: [
    [/customer service/, /floor/],
    [/june/, /early/],
    [/bus|car|bike|walk|train|taxi|ride|motorcycle|scooter/, /because|since|so|can/],
    [/meeting/, /two|2/, /message|call/],
    [/nine|9/, /hall a/],
    [/lift|elevator/, /third|3/, /left/, /right/],
    [/training|overlap|reschedule|conflict/, /friday/, /confirm|let me know|choose/],
    [/vegetarian/, /twenty|20/, /refund/],
    [/learn|showed|taught/, /use|tried|practic|entered/, /could|able|help/],
    [/prefer|choose|rather/, /alone|partner|friend/, /example|instance|such as/],
    [/room b/, /screen|chart/, /room a|closer|free/],
    [/weekday|evening|saturday/, /example|instance/, /however|but|though/],
  ],
};
const textOf = (value) =>
  typeof value === 'string' && value.trim() && value.length <= 12000 ? value.trim() : '';
const checklist = (rows) => ({
  score: Math.round((100 * rows.filter((r) => r.pass).length) / rows.length),
  checks: rows,
  method: 'features',
});

function openResponse(kind, index, text, lesson) {
  if (kind === 'speaking' && index < 2) {
    const comparison = compareTranscript(lesson.stimulus, text);
    return {
      method: 'transcript',
      score: comparison.score,
      errors: comparison.errors,
      edits: comparison.edits.filter((e) => e.kind !== 'match').slice(0, 12),
    };
  }
  const lowered = text.toLowerCase().replaceAll('’', "'");
  const tokens = lowered.match(/[a-z]+(?:'[a-z]+)?/g) || [];
  const ranges =
    kind === 'writing'
      ? [
          [5, 45],
          [6, 50],
          [6, 70],
          [15, 170],
          [12, 120],
          [15, 160],
          [18, 170],
          [18, 170],
          [20, 120],
          [20, 120],
          [70, 100],
          [130, 180],
        ]
      : [
          null,
          null,
          [12, 85],
          [12, 85],
          [8, 75],
          [12, 95],
          [25, 100],
          [20, 100],
          [25, 120],
          [30, 130],
          [25, 130],
          [45, 170],
        ];
  const [min, max] = ranges[index];
  const patterns = targets[kind][index];
  const hits = patterns.filter((p) => p.test(lowered)).length;
  const checks = [
    {
      label: 'Độ dài gợi ý ' + min + '–' + max + ' từ, bài có ' + tokens.length + ' từ',
      pass: tokens.length >= min && tokens.length <= max,
    },
    {
      label: 'Dấu hiệu nội dung trong bài mẫu · ' + hits + '/' + patterns.length + ' nhóm từ khóa',
      pass: hits === patterns.length,
    },
    {
      label: 'Có ít nhất ' + Math.min(10, min) + ' từ khác nhau',
      pass: new Set(tokens).size >= Math.min(10, min),
    },
  ];
  if (kind === 'writing') {
    checks.push({
      label: 'Bắt đầu bằng chữ hoa, có dấu kết câu',
      pass: /^[A-Z]/.test(text) && /[.!?](\s|$)/.test(text),
    });
    if (index === 11) checks.push({ label: 'Chia thành nhiều đoạn', pass: /\n\s*\n/.test(text) });
  }
  return checklist(checks);
}

export function grade(input) {
  if (!input || typeof input !== 'object') return null;
  const { kind, index, choice } = input;
  if (kind === 'drill') return checkDrill(input.id, input.skill, input.answers);
  if (kind === 'unit') return gradeModule(input.id, input.answers);
  if (kind === 'exam') {
    const { ids, answers } = input;
    if (
      !Array.isArray(ids) ||
      ids.length < 1 ||
      ids.length > 200 ||
      new Set(ids).size !== ids.length ||
      !answers ||
      Array.isArray(answers) ||
      typeof answers !== 'object'
    )
      return null;
    for (const id of ids) {
      const item = bank.get(id);
      if (!item) return null;
      if (
        Object.hasOwn(answers, id) &&
        (!Number.isInteger(answers[id]) || !item.q.choices[answers[id]])
      )
        return null;
    }
    const result = summarize({ ids, answers }, bank);
    return {
      ...result,
      answerKey: answerSnapshot(ids, bank),
      method: 'answer-key',
      score: Math.round((100 * result.correct) / ids.length),
    };
  }
  if (!Number.isInteger(index) || index < 0) return null;
  const text = textOf(input.text);
  if (kind === 'dictation') {
    const ref =
      input.source === 'listening'
        ? lessons.listening[index]?.stimulus
        : input.source === 'vocab'
          ? words[index]?.example
          : null;
    return ref && text && text.length <= 3000
      ? { ...compareTranscript(ref, text), method: 'transcript' }
      : null;
  }
  if (kind === 'vocab' && words[index] && text) {
    const word = words[index].word.toLowerCase();
    return { ...checklist(vocabChecks(word, text)), method: 'vocab-checklist' };
  }
  if (!Object.hasOwn(lessons, kind)) return null;
  const lesson = lessons[kind][index];
  if (!lesson) return null;
  if (lesson.choices) {
    if (!Number.isInteger(choice) || !lesson.choices[choice]) return null;
    return {
      method: 'answer-key',
      score: lesson.answer === choice ? 100 : 0,
      answer: lesson.answer,
      explanation: lesson.explanation,
    };
  }
  return text ? openResponse(kind, index, text, lesson) : null;
}
